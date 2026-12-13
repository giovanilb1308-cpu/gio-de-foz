import assert from 'node:assert/strict';
import {sandbox} from './qa.mjs';
const {db,ask,receive}=sandbox();
let now=1_800_000_000_000;Date.now=()=>now;
const one='a'.repeat(64),two='b'.repeat(64);
const expect=async(action,state,device=one)=>{const v=await ask(action,device);assert.equal(v.state,state);if(state!=='active')assert.equal(v.guide,undefined);return v};
await expect('status','ready');
await expect('confirm','ready');
await expect('start','invalid','phone');
assert.equal((await expect('start','active')).remaining,300000);
for(const l of ['pt','en','es','de','fr','zh','it','ja','ko','gn']){
 const s=await ask('status',one,l);assert.equal(s.guide.places.length,3);assert.equal(s.remaining,300000)
}
now+=299999;assert.equal((await expect('start','active')).remaining,1);
await expect('request','active');now++;await expect('start','offer');
const m=(await expect('request','pending')).message;assert.equal((await expect('request','pending')).message,m);
receive(m,'15555550123','sent');receive('wrong');receive(m,'15555550123','received',now-60000);
await expect('confirm','pending');now+=3500;receive(m);
const results=await Promise.all([ask('confirm'),ask('confirm')]);assert.ok(results.some(x=>x.phase===10&&x.remaining===600000));
now+=50000;assert.equal((await expect('start','active')).remaining,550000);
await expect('start','active',two);now+=300000;
const other=(await expect('request','pending',two)).message;receive(other);
await expect('confirm','duplicate',two);
now+=249999;assert.equal((await expect('confirm','active')).remaining,1);
now++;for(const action of ['start','request','confirm','status'])await expect(action,'spent');
now+=1800001;await expect('confirm','offer',two);const newMessage=(await expect('request','pending',two)).message;assert.notEqual(newMessage,other);
receive(newMessage,'15555550124');await expect('confirm','active',two);
assert.equal(db.prepare('select count(*) n from guia_trial where verified_key is not null').get().n,2);
assert.ok(!JSON.stringify(db.prepare('select * from guia_trial').all()).includes('1555555012'));
console.log('OK: relógio, 10 idiomas, emissão, confirmação, concorrência, mensagem antiga, duplicidade, expiração, isolamento');
