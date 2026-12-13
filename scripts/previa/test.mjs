import assert from 'node:assert/strict';
import {sandbox} from './qa.mjs';
const {db,ask}=sandbox();
let now=1_800_000_000_000;Date.now=()=>now;
const one='a'.repeat(64),two='b'.repeat(64);
const expect=async(action,state,device=one)=>{const v=await ask(action,device);assert.equal(v.state,state);if(state!=='active')assert.equal(v.guide,undefined);return v};
await expect('status','ready');
await expect('confirm','invalid');
await expect('start','invalid','invalid');
assert.equal(db.prepare('select count(*) n from guia_browser').get().n,0);
for(const v of await Promise.all([ask('start'),ask('start')]))assert.equal(v.remaining,300000);
for(const l of ['pt','en','es','de','fr','zh','it','ja','ko','gn']){
 const s=await ask('status',one,l);assert.equal(s.guide.places.length,3);assert.equal(s.remaining,300000)
}
now+=299999;assert.equal((await expect('start','active')).remaining,1);
now++;await expect('start','spent');await expect('status','spent');
assert.equal((await expect('start','active',two)).remaining,300000);
now+=300000;await expect('status','spent',two);
assert.equal(db.prepare('select count(*) n from guia_browser').get().n,2);
assert.ok(!JSON.stringify(db.prepare('select * from guia_browser').all()).includes(one));
console.log('OK: 300s, 10 idiomas, concorrência, último milissegundo, expiração e isolamento');
