import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const read = path => readFileSync(path,'utf8');
const items = JSON.parse(read('site/catalog.js').trim().replace(/^const catalog = /,'').replace(/;$/,''));
assert.equal(items.length,20);
for(const [index,item] of items.entries()){
  const id = String(index+1).padStart(2,'0');
  const dir = 'site/variants/'+id+'/';
  const source = JSON.parse(read(dir+'manifest.json'));
  assert.equal(item.id,id);
  assert.equal(source.id,id);
  assert.equal(source.title,item.title);
  for(const key of ['style','audience','goal','strengths','tradeoffs','rationale']) assert.ok(item[key],id+' '+key);
  for(const file of [item.desktop,'mobile.png']) assert.equal(readFileSync(dir+file).toString('ascii',1,4),'PNG');
  const html=read(dir+'index.html');
  for(const [,path] of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)){
    if(path.startsWith('#')||path.startsWith('data:'))continue;
    assert.ok(!path.includes('..')&&existsSync(dir+path),id+' '+path);
  }
}
console.log('Verified 20 designs, metadata and local assets.');
