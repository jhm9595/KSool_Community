import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../server/sqlite.mjs';
import { createSnapshotStore } from '../server/persist.mjs';

const insertUpdate = (db, id, title) => db.prepare('INSERT INTO updates(id,version,date,title,body,created_at) VALUES(?,?,?,?,?,?)').bind(id, 'v1', '2026-12-22', title, 'body', Date.now()).run();

test('snapshot survives a wiped container disk', async () => {
  const store = mkdtempSync(join(tmpdir(), 'ksool-snap-'));
  const disk1 = join(mkdtempSync(join(tmpdir(), 'ksool-disk1-')), 'db.sqlite');
  const s1 = createSnapshotStore({ dir: store, debounceMs: 10, log: () => {} });
  assert.deepEqual(await s1.restore(disk1), { restored: false });
  const db1 = openDatabase(disk1, { onWrite: () => s1.schedule() });
  s1.attach(db1);
  await insertUpdate(db1, 'u1', 'kept after redeploy');
  await s1.flush();
  assert.ok(existsSync(join(store, 'community.sqlite')));
  db1.close();

  // 새 컨테이너: 빈 디스크에서 시작
  const disk2 = join(mkdtempSync(join(tmpdir(), 'ksool-disk2-')), 'db.sqlite');
  const s2 = createSnapshotStore({ dir: store, debounceMs: 10, log: () => {} });
  const r = await s2.restore(disk2);
  assert.equal(r.restored, true);
  const db2 = openDatabase(disk2, { onWrite: () => s2.schedule() });
  s2.attach(db2);
  const row = await db2.prepare('SELECT title FROM updates WHERE id=?').bind('u1').first();
  assert.equal(row?.title, 'kept after redeploy');
  db2.close();
});

test('rate limit writes do not trigger a snapshot, real writes do', async () => {
  let calls = 0;
  const db = openDatabase(':memory:', { onWrite: () => { calls += 1; } });
  const cols = (await db.prepare("SELECT name FROM pragma_table_info('rate_limits')").all()).results.map(c => c.name);
  await db.prepare(`INSERT INTO rate_limits(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`).bind(...cols.map((c, i) => /window|count|at$/.test(c) ? i + 1 : `k${i}`)).run();
  assert.equal(calls, 0);
  await insertUpdate(db, 'u2', 't');
  assert.equal(calls, 1);
  db.close();
});
