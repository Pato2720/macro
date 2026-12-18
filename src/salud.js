/* ---------- Apple Salud: Shortcut -> private GitHub repo -> app ---------- */
const SHORTCUT="Macros Salud";
const GH_API="https://api.github.com";
function parseNum(v){
  let s=String(v||"").replace(/[^\d.,-]/g,"");
  if(s.includes(",")&&s.includes("."))s=s.replace(/,/g,"");
  else if(/^\d{1,3}(,\d{3})+$/.test(s))s=s.replace(/,/g,"");
  else s=s.replace(",",".");
  const n=parseFloat(s);return isFinite(n)?n:0;
}
function parseDuration(v){
  const s=String(v||"").trim().toLowerCase();
  const hms=s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if(hms)return hms[3]!==undefined?(+hms[1])*60+(+hms[2])+(+hms[3])/60:(+hms[1])+(+hms[2])/60;
  let total=0,hit=false;
  const re=/([\d.,]+)\s*(h|hr|hora|horas|hours?|min|mins|minutos?|minutes?|s|seg|segundos?|sec|seconds?)\b/g;let m;
  while((m=re.exec(s))){hit=true;const n=parseNum(m[1]),u=m[2];total+=/^h/.test(u)?n*60:/^m/.test(u)?n:n/60}
  if(hit)return total;
  const n=parseNum(s);return n>600?n/60:n;
}
function dayKeyFrom(txt){
  const s=String(txt||"");
  let m=s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m)return "d-"+m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");
  m=s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); // dd/mm/yyyy (México)
  if(m)return "d-"+m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");
  return null;
}
function looksDate(s){return !!dayKeyFrom(s)}
/* Text format sent by the shortcut:
   MACROS-SALUD
   activa=2026-12-14|512.3 kcal        (one or many lines per day; summed)
   entreno=2026-12-14|Carrera|0:42:10|380 kcal
   Older format without date (activa=512) is read as today. */
function parseSalud(txt,fallbackKey){
  if(!/MACROS-SALUD/i.test(txt||""))return null;
  const today=fallbackKey||keyOf(new Date());
  const days={};const D=k=>days[k]=days[k]||{active:0,hasActive:false,workouts:[]};
  String(txt).split(/\r?\n/).forEach(line=>{
    const l=line.trim();
    const a=l.match(/^activ[ao]s?\s*[=:]\s*(.+)$/i);
    if(a){const p=a[1].split("|").map(x=>x.trim());let k=today,v=p[0];
      if(p.length>1&&looksDate(p[0])){k=dayKeyFrom(p[0]);v=p[1]}
      const d=D(k);d.active+=parseNum(v);d.hasActive=true;return}
    const w=l.match(/^entreno\s*[=:]\s*(.+)$/i);
    if(w){let p=w[1].split("|").map(x=>x.trim());let k=today;
      if(p.length>=4&&looksDate(p[0])){k=dayKeyFrom(p[0]);p=p.slice(1)}
      const [name,dur,kcal]=p;const min=parseDuration(dur),kc=parseNum(kcal);
      if(name||min||kc)D(k).workouts.push({name:name||"Entrenamiento",min:Math.round(min),kcal:Math.round(kc)})}
  });
  return days;
}
async function mergeSalud(days){
  let changed=0;
  for(const [k,d] of Object.entries(days)){
    const isCur=k===keyOf(S.date);
    const day=isCur?S.day:(await DB.get(k))||{entries:[]};if(!Array.isArray(day.entries))day.entries=[];
    let mod=false;
    // A locked iPhone can make Health report 0: never let a zero overwrite real data.
    if(d.hasActive&&(d.active>0||!(day.burn&&num(day.burn.active)>0))){
      day.burn={active:Math.round(d.active),source:"salud",at:Date.now()};mod=true}
    const old=(day.workouts||[]).filter(w=>w.source==="salud");
    if(d.workouts.length||!old.length){
      const keep=(day.workouts||[]).filter(w=>w.source!=="salud");
      day.workouts=keep.concat(d.workouts.map((w,i)=>({id:"s"+i+"-"+uid(),ts:i,type:guessType(w.name),name:w.name,min:w.min,kcal:w.kcal,source:"salud"})));mod=true}
    if(mod){day.date=k.slice(2);await DB.set(k,day);markDirty(k);S.week[k]=day;if(isCur)S.day=day;changed++}
  }
  return changed;
}

/* --- GitHub relay --- */
function ghReady(){return !!(S.gh&&S.gh.token&&S.gh.owner&&S.gh.repo)}
async function gh(path,opts={},tok){
  const r=await fetch(GH_API+path,{...opts,cache:"no-store",headers:{Authorization:"Bearer "+(tok||S.gh.token),Accept:opts.accept||"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(opts.body?{"Content-Type":"application/json"}:{})}});
  if(!r.ok){const e=new Error("gh "+r.status);e.status=r.status;throw e}
  return r;
}
function b64(str){return btoa(unescape(encodeURIComponent(str)))}
let syncing=null,lastSyncTry=0;
/* Downloads whatever the shortcut uploaded. Returns {files, changed} so the button can explain the result.
   A sync already in progress is shared instead of skipped. */
function syncHealth(force){
  if(ANDROID)return syncHC(force);
  if(!ghReady()||!navigator.onLine)return Promise.resolve({files:0,changed:0,skipped:true});
  if(syncing)return syncing;
  if(!force&&Date.now()-lastSyncTry<20000)return Promise.resolve({files:0,changed:0,skipped:true});
  lastSyncTry=Date.now();
  syncing=(async()=>{
    const {owner,repo}=S.gh;let files=[],changed=0;
    try{
      let list=[];
      try{list=await (await gh(`/repos/${owner}/${repo}/contents/salud`)).json()}
      catch(e){if(e.status!==404)throw e}
      files=(Array.isArray(list)?list:[]).filter(f=>f.type==="file").sort((a,b)=>a.name.localeCompare(b.name)).slice(-60);
      for(const f of files){
        try{
          const txt=await (await gh(`/repos/${owner}/${repo}/contents/salud/${encodeURIComponent(f.name)}`,{accept:"application/vnd.github.raw+json"})).text();
          const days=parseSalud(txt);
          if(days)changed+=await mergeSalud(days);
        }catch(e){if(e.status===401||e.status===403)throw e}
      }
      const hadError=!!S.gh.error;
      S.gh.lastSync=Date.now();if(files.length)S.gh.lastData=Date.now();S.gh.error="";
      if(files.length||hadError||Date.now()-(S.gh.savedAt||0)>300000){S.gh.savedAt=Date.now();await saveSettings()}
      // Redraw only when something changed; otherwise just refresh the status text so taps are never interrupted.
      if(changed||hadError)render();else refreshStatus();
      if(files.length&&changed)toast("Apple Salud actualizado");
      // tidy up: processed files are deleted one by one (GitHub rejects parallel commits)
      for(const f of files){try{await gh(`/repos/${owner}/${repo}/contents/salud/${encodeURIComponent(f.name)}`,{method:"DELETE",body:JSON.stringify({message:"procesado",sha:f.sha})})}catch(e){}}
    }catch(e){
      const msg=e.status===401?"La clave de GitHub caducó o no es válida.":e.status===403||e.status===404?"La clave no tiene acceso al repositorio de datos.":"No pude conectar con GitHub.";
      if(msg!==S.gh.error){S.gh.error=msg;render()}
    }
    return {files:files.length,changed};
  })().finally(()=>{syncing=null});
  return syncing;
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)return;
  syncHealth(true);
  // coming back right after running the shortcut: the upload may land a few seconds later
  if(Date.now()-(S.ranShortcutAt||0)<180000){setTimeout(()=>syncHealth(true),5000);setTimeout(()=>syncHealth(true),12000);setTimeout(()=>syncHealth(true),25000)}
});
window.addEventListener("online",()=>syncHealth(true));
// While MasterFit is on screen, check every 20 s. Running the shortcut with Back Tap, Control Center or the
// Action button keeps you in the app, so there is no "came back" moment to react to.
let lastTouch=0;document.addEventListener("touchstart",()=>{lastTouch=Date.now()},{passive:true,capture:true});
setInterval(()=>{if(!document.hidden&&!sheetOpen()&&Date.now()-lastTouch>1500)syncHealth(true)},20000);
function ago(t){if(!t)return "";const m=Math.round((Date.now()-t)/60000);return m<1?"hace un momento":m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:`hace ${Math.round(m/1440)} d`}
function runShortcut(){S.ranShortcutAt=Date.now();location.href="shortcuts://run-shortcut?name="+encodeURIComponent(SHORTCUT)}
