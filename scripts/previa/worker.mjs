// Private, trial-only binding. No contact details, payments or paid accounts.
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const answer=(state,data={},status=200)=>Response.json({state,...data},{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const FIVE_MINUTES=300000, YEAR=365*86400000;
async function run(req,env,ctx){
  if(req.method!=='POST'||new URL(req.url).hostname!=='guia.internal')return answer('invalid',{},403);
  const {action,device,lang}=await req.json();
  if(!['status','start'].includes(action)||typeof device!=='string'||!/^[a-f0-9]{64}$/.test(device)||!/^(pt|es|en|it|fr|gn|de|ja|ko|zh)$/.test(lang))return answer('invalid',{},400);
  const db=env.TRIAL;
  const key=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('guia-v1:'+device)));
  const read=()=>db.prepare('SELECT start_ms FROM guia_browser WHERE browser=?').bind(key).first();
  let row=await read();
  if(!row && action!=='start')return answer('ready');
  if(row && Date.now()>=row.start_ms+FIVE_MINUTES)return answer('spent');
  const pack=await db.prepare('SELECT data FROM guia_material WHERE lang=?').bind(lang).first();
  if(!pack)return answer('unavailable',{},503);
  const guide=JSON.parse(pack.data);
  if(!row){
    // A second click or tab always reuses the first clock.
    await db.prepare('INSERT OR IGNORE INTO guia_browser(browser,start_ms) VALUES(?,?)').bind(key,Date.now()).run();
    row=await read();
    ctx.waitUntil(db.prepare('DELETE FROM guia_browser WHERE start_ms<?').bind(Date.now()-YEAR).run().catch(()=>{}));
  }
  if(!row)return answer('unavailable',{},503);
  const remaining=row.start_ms+FIVE_MINUTES-Date.now();
  if(remaining<=0||remaining>FIVE_MINUTES)return answer('spent');
  return answer('active',{remaining,guide});
}
export default {async fetch(req,env,ctx){try{return await run(req,env,ctx)}catch{return answer('unavailable',{},503)}}};
