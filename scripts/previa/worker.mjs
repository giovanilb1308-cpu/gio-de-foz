// Private service binding only. Accept a browser identifier and a choice, never a phone number.
const enc = new TextEncoder();
const hex = a => Array.from(new Uint8Array(a), x => x.toString(16).padStart(2,'0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const answer=(state,data={},status=200)=>Response.json({state,...data},{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const FIVE=300000, TEN=600000, WINDOW=1800000, YEAR=365*86400000;
export const msg=code=>'Jaguaretê +10 min | '+code;
async function confirmedKey(env,row){
  // The GDF inbox only receives signed Meta events. Read a matching inbound confirmation only.
  const event=await env.INBOX.prepare(
    "SELECT wa_id FROM gdf_wa_live_messages WHERE direction='received' AND status='received' AND body=? AND created_at>=? AND created_at<? ORDER BY created_at ASC LIMIT 1"
  ).bind(msg(row.challenge),new Date(row.requested_ms-2000).toISOString(),new Date(row.requested_ms+WINDOW).toISOString()).first();
  if(!event || !/^[1-9][0-9]{7,19}$/.test(event.wa_id)) return null;
  const cfg=await env.TRIAL.prepare("SELECT v FROM guia_settings WHERE k='trial'").first();
  if(!cfg || !/^[a-f0-9]{64}$/.test(cfg.v))throw Error('configuration');
  const key=await crypto.subtle.importKey('raw',enc.encode(cfg.v),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,enc.encode('guia-whatsapp:'+event.wa_id)));
}
async function run(req,env,ctx){
  const url=new URL(req.url);
  if(req.method!=='POST'||url.hostname!=='guia.internal')return answer('invalid',{},403);
  const {action,device,lang}=await req.json();
  if(!['status','start','request','confirm'].includes(action) || !/^[a-f0-9]{64}$/.test(device)|| !/^(pt|es|en|it|fr|gn|de|ja|ko|zh)$/.test(lang))return answer('invalid',{},400);
  const key=await sha('guia-v1:'+device), now=Date.now(),db=env.TRIAL;
  const read=()=>db.prepare("SELECT * FROM guia_trial WHERE browser=?").bind(key).first();
  let row=await read();
  if(!row && action!=='start')return answer('ready');
  const payload=async()=>{
    const r=await db.prepare('SELECT data FROM guia_material WHERE lang=?').bind(lang).first();
    if(!r)throw Error('missing content');
    return JSON.parse(r.data);
  };
  let guide;
  if(!row){
    guide=await payload();
    await db.prepare('INSERT OR IGNORE INTO guia_trial(browser,start_ms) VALUES(?,?)').bind(key,Date.now()).run();
    row=await read();
    // Delete obsolete browser-only records. Retain only the minimum key to enforce one WhatsApp use.
    ctx.waitUntil(db.prepare('DELETE FROM guia_trial WHERE start_ms<? AND extra_ms IS NULL').bind(now-YEAR).run().catch(()=>{}));
  }
  if(!row)throw Error('db');
  const show=async r=>{
    const end=r.extra_ms!==null?r.extra_ms+TEN:r.start_ms+FIVE;
    if(end>Date.now()){
      const data=guide||await payload(),remaining=end-Date.now();
      if(remaining>0)return answer('active',{remaining,phase:r.extra_ms===null?5:10,guide:data});
    }
    if(r.extra_ms!==null)return answer('spent');
    if(r.challenge && r.requested_ms+WINDOW>Date.now())return answer('pending',{message:msg(r.challenge)});
    return answer('offer');
  };
  if(row.extra_ms!==null||now<row.start_ms+FIVE)return show(row);
  if(action==='request'){
    const code=hex(crypto.getRandomValues(new Uint8Array(12))).toUpperCase();
    await db.prepare('UPDATE guia_trial SET challenge=?,requested_ms=?,last_check_ms=NULL WHERE browser=? AND extra_ms IS NULL AND (challenge IS NULL OR requested_ms<=?)')
      .bind(code,now,key,now-WINDOW).run();
    return show(await read());
  }
  if(action!=='confirm'||!row.challenge||row.requested_ms+WINDOW<=now)return show(row);
  const change=await db.prepare('UPDATE guia_trial SET last_check_ms=? WHERE browser=? AND challenge=? AND extra_ms IS NULL AND (last_check_ms IS NULL OR last_check_ms<=?)')
    .bind(now,key,row.challenge,now-3000).run();
  if(!change.meta.changes)return show(await read());
  const who=await confirmedKey(env,row);
  if(!who)return show(await read());
  guide=await payload();
  // The UNIQUE constraint arbitrates concurrent claims from different browsers.
  await db.prepare('UPDATE OR IGNORE guia_trial SET verified_key=?,extra_ms=?,challenge=NULL,requested_ms=NULL,last_check_ms=NULL WHERE browser=? AND challenge=? AND extra_ms IS NULL AND requested_ms>?')
    .bind(who,Date.now(),key,row.challenge,Date.now()-WINDOW).run();
  const fresh=await read();
  if(fresh.extra_ms!==null)return show(fresh);
  if(fresh.challenge===row.challenge && fresh.requested_ms+WINDOW>Date.now())return answer('duplicate');
  return show(fresh);
}
export default {async fetch(req,env,ctx){try{return await run(req,env,ctx)}catch{return answer('unavailable',{},503)}}};
