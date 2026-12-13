import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import svc from './worker.mjs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
export function sandbox(){
 const db=new DatabaseSync(':memory:');
 db.exec(read('schema.sql'));
 db.exec('CREATE TABLE gdf_wa_live_messages(id TEXT PRIMARY KEY,wa_id TEXT NOT NULL,direction TEXT NOT NULL,body TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL)');
 for(const [lang,data] of 'pt en es gn ja ko de fr it zh'.split(' ').map(k=>[k,{places:[1,2,3]}]))db.prepare('insert into guia_material values(?,?)').run(lang,JSON.stringify(data));
 const binding={prepare:sql=>({bind:(...args)=>({first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:db.prepare(sql).run(...args)})}),first:async()=>db.prepare(sql).get()})};
 const env={TRIAL:binding,INBOX:binding};
 const ctx={waitUntil:p=>p};
 const receive=(body,num='15555550123',direction='received',at=Date.now())=>db.prepare('INSERT INTO gdf_wa_live_messages VALUES (?,?,?,?,?,?)').run(crypto.randomUUID(),num,direction,body,'received',new Date(at).toISOString());
 const ask=async(action,device='a'.repeat(64),lang='pt')=>(await svc.fetch(new Request('https://guia.internal/',{method:'POST',body:JSON.stringify({action,device,lang})}),env,ctx)).json();
 return {db,receive,ask,service:{fetch:(u,opt)=>svc.fetch(new Request(u,opt),env,ctx)}};
}
