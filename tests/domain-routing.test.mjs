import test from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('community subpath, assets, API and legacy redirect work together',async()=>{
 assert.equal(spawnSync(process.execPath,['scripts/build.mjs']).status,0);
 const dir=await mkdtemp(join(tmpdir(),'ksool-domain-'));
 const port=18876;
 const child=spawn(process.execPath,['server/local.mjs'],{env:{...process.env,PORT:String(port),DB_PATH:join(dir,'test.sqlite'),ALLOW_ANY_HOST:'1'},stdio:'ignore'});
 try{
  let ready=false;for(let i=0;i<60;i++){try{if((await fetch(`http://127.0.0.1:${port}/api/health`)).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}
  assert.ok(ready,'server starts');
  const get=(path,host='community.minibig.pw')=>new Promise((resolve,reject)=>{const req=request({hostname:'127.0.0.1',port,path,headers:{host}},res=>{res.resume();resolve({status:res.statusCode,headers:{get:key=>res.headers[key]}})});req.on('error',reject);req.end()});
  for(const path of ['/ksool/','/ksool/app.js','/ksool/assets/game-data.js','/ksool/part2-notify','/ksool/api/health','/api/health','/ads.txt'])assert.equal((await get(path)).status,200,path);
  const html=await get('/ksool/');assert.match(html.headers.get('content-security-policy'),/frame-src[^;]*https:\/\/game\.minibig\.pw/);
  const canonical=await get('/ksool?x=1');assert.equal(canonical.headers.get('location'),'/ksool/?x=1');
  for(const path of ['/?x=1','/ksool/?x=1']){const r=await get(path,'ksool.minibig.pw');assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://community.minibig.pw/ksool/?x=1')}
 }finally{child.kill();await new Promise(r=>child.once('exit',r));await rm(dir,{recursive:true,force:true})}
});
