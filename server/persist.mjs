// 커뮤니티 SQLite 파일을 컨테이너 밖에 보관한다.
// Cloud Run 컨테이너의 디스크는 배포·재시작 때 비워지므로, 글이 바뀔 때마다 DB 사본을 올리고 서버가 뜰 때 되살린다.
//   SNAPSHOT_BUCKET : Google Cloud Storage 버킷 이름 (운영). 서비스 계정의 메타데이터 토큰으로 접근한다.
//   SNAPSHOT_DIR    : 로컬 폴더 (테스트용).
// 둘 다 없으면 아무 일도 하지 않는다 (로컬 개발은 .data/ 파일이 그대로 남는다).
import { readFile, writeFile, mkdir, rm, copyFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const OBJECT_NAME = 'community.sqlite';
const METADATA_TOKEN_URL = 'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token';

function gcsBackend(bucket) {
  let cached = null;
  async function token() {
    if (cached && cached.expires > Date.now() + 60000) return cached.value;
    const res = await fetch(METADATA_TOKEN_URL, { headers: { 'Metadata-Flavor': 'Google' } });
    if (!res.ok) throw new Error(`metadata token ${res.status}`);
    const data = await res.json();
    cached = { value: data.access_token, expires: Date.now() + (Number(data.expires_in) || 300) * 1000 };
    return cached.value;
  }
  const base = `https://storage.googleapis.com`;
  const obj = encodeURIComponent(OBJECT_NAME);
  return {
    label: `gs://${bucket}/${OBJECT_NAME}`,
    async download() {
      const res = await fetch(`${base}/storage/v1/b/${bucket}/o/${obj}?alt=media`, { headers: { Authorization: `Bearer ${await token()}` } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`snapshot download ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    },
    async upload(bytes) {
      const res = await fetch(`${base}/upload/storage/v1/b/${bucket}/o?uploadType=media&name=${obj}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/octet-stream' },
        body: bytes
      });
      if (!res.ok) throw new Error(`snapshot upload ${res.status}`);
    }
  };
}

function dirBackend(dir) {
  const file = join(dir, OBJECT_NAME);
  return {
    label: file,
    async download() {
      try { return await readFile(file); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    },
    async upload(bytes) {
      await mkdir(dir, { recursive: true });
      await writeFile(file + '.tmp', bytes);
      await copyFile(file + '.tmp', file);
      await rm(file + '.tmp', { force: true });
    }
  };
}

/**
 * @param {{ bucket?: string, dir?: string, debounceMs?: number, log?: (msg: string) => void }} options
 */
export function createSnapshotStore({ bucket = '', dir = '', debounceMs = 1500, log = console.log } = {}) {
  const backend = bucket ? gcsBackend(bucket) : (dir ? dirBackend(dir) : null);
  let db = null, dbPath = '', timer = null, running = null, dirty = false;

  async function uploadNow() {
    if (!backend || !db) return;
    dirty = false;
    const tmp = `${dbPath}.snapshot`;
    await rm(tmp, { force: true });
    db.snapshotTo(tmp);
    const bytes = await readFile(tmp);
    await rm(tmp, { force: true });
    await backend.upload(bytes);
  }
  async function drain() {
    // 올리는 동안 또 바뀌면 한 번 더 올린다
    while (dirty) {
      try { await uploadNow(); }
      catch (e) { log(`[persist] snapshot upload failed: ${e.message}`); dirty = true; await new Promise(r => setTimeout(r, 5000)); if (!timer && !db) break; }
    }
  }

  return {
    enabled: Boolean(backend),
    label: backend ? backend.label : 'off',
    /** 서버가 DB를 열기 전에 호출: 보관된 사본이 있으면 dbPath 에 되살린다. */
    async restore(path) {
      dbPath = path;
      if (!backend || path === ':memory:') return { restored: false };
      const bytes = await backend.download();
      if (!bytes || bytes.length < 100) return { restored: false };
      await mkdir(dirname(path), { recursive: true });
      for (const suffix of ['', '-wal', '-shm']) await rm(path + suffix, { force: true });
      await writeFile(path, bytes);
      return { restored: true, bytes: (await stat(path)).size };
    },
    attach(database) { db = database; },
    /** 글·댓글 등이 바뀌었을 때 호출: 잠깐 모았다가 사본을 올린다. */
    schedule() {
      if (!backend || !db) return;
      dirty = true;
      if (timer) return;
      timer = setTimeout(() => { timer = null; running = (running || Promise.resolve()).then(drain); }, debounceMs);
      timer.unref?.();
    },
    /** 종료 직전에 호출: 남은 변경을 바로 올린다. */
    async flush() {
      if (!backend || !db) return;
      if (timer) { clearTimeout(timer); timer = null; }
      if (running) await running.catch(() => {});
      if (dirty) { try { await uploadNow(); } catch (e) { log(`[persist] final snapshot failed: ${e.message}`); } }
    }
  };
}
