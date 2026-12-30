/* ---------- cloud backup ----------
   Uses the same private GitHub repo and key as the Apple Watch sync (macro-datos).
   Layout:  respaldo/AAAA-MM.json  one file per month with that month's days (meals, workouts, activity)
            respaldo/ajustes.json  goals, profile and weight log (never the Gemini or GitHub keys)
   Only months that changed are uploaded, a few seconds after the change. */
const CLOUD_DIR="respaldo";
let cloud={dirty:[],settingsDirty:false,shas:{},last:0,auto:true,error:""};
async function loadCloudState(){try{const c=await DB.get("cloud");if(c)cloud={...cloud,...c}}catch(e){}}
function saveCloudState(){return DB.set("cloud",cloud).catch(()=>{})}
const monthOf=k=>k.slice(2,9);
function markDirty(dayKey){const m=monthOf(dayKey);if(!cloud.dirty.includes(m))cloud.dirty.push(m);saveCloudState();scheduleBackup()}
function markSettingsDirty(){cloud.settingsDirty=true;saveCloudState();scheduleBackup()}
let backupTimer=null,backingUp=null;
function scheduleBackup(delay){if(!cloudReady()||cloud.auto===false)return;clearTimeout(backupTimer);backupTimer=setTimeout(()=>backupNow(false),delay??12000)}
async function ghSha(path){
  try{const j=await (await gh(`/repos/${S.gh.owner}/${S.gh.repo}/contents/${path}`)).json();return j.sha||null}
  catch(e){if(e.status===404)return null;throw e}
}
async function ghPut(path,text){
  let sha=cloud.shas[path];
  for(let i=0;i<2;i++){
    try{
      const r=await (await gh(`/repos/${S.gh.owner}/${S.gh.repo}/contents/${path}`,{method:"PUT",body:JSON.stringify({message:"respaldo "+path,content:b64(text),...(sha?{sha}:{})})})).json();
      cloud.shas[path]=r.content&&r.content.sha;return;
    }catch(e){if((e.status===409||e.status===422)&&i===0){sha=await ghSha(path);continue}throw e}
  }
}
function settingsPayload(){return{app:"macros",tipo:"ajustes",guardado:new Date().toISOString(),goals:S.goals,profile:S.profile,weights:S.weights||[],addBurn:S.addBurn,carry:!!S.carry,weight:S.weight}}
async function backupNow(full){
  if(ANDROID)return driveBackup();
  if(!ghReady())return{ok:false,reason:"nogh"};
  if(backingUp)return backingUp;
  clearTimeout(backupTimer);
  backingUp=(async()=>{
    try{
      const all=await DB.all();
      const dayKeys=Object.keys(all).filter(k=>/^d-\d{4}-\d{2}-\d{2}$/.test(k));
      const everything=full||!cloud.last;
      if(!cloud.last){
        // first backup from this phone: if the cloud already has a backup and this phone has no records,
        // do not overwrite it (the restore offer handles that case)
        const existing=await listCloud();existing.forEach(f=>{cloud.shas[`${CLOUD_DIR}/${f.name}`]=f.sha});
        if(existing.length&&!dayKeys.length)return{ok:false,reason:"restore-first"};
      }
      const months=everything?[...new Set(dayKeys.map(monthOf))].sort():[...cloud.dirty];
      for(const m of months){
        const days={};dayKeys.filter(k=>monthOf(k)===m).forEach(k=>{days[k]=all[k]});
        await ghPut(`${CLOUD_DIR}/${m}.json`,JSON.stringify({app:"macros",tipo:"mes",mes:m,days}));
        cloud.dirty=cloud.dirty.filter(x=>x!==m);
      }
      if(everything||cloud.settingsDirty){await ghPut(`${CLOUD_DIR}/ajustes.json`,JSON.stringify(settingsPayload()));cloud.settingsDirty=false}
      cloud.last=Date.now();cloud.error="";await saveCloudState();
      return{ok:true,months:months.length};
    }catch(e){
      cloud.error=e.status===401?"La clave de GitHub caducó o no es válida":e.status===403||e.status===404?"La clave no tiene acceso al repositorio de datos":"Sin conexión, se reintentará";
      await saveCloudState();return{ok:false,reason:"err"};
    }finally{backingUp=null;refreshCloudStatus()}
  })();
  return backingUp;
}
/* merge two versions of the same day: nothing is lost, local wins on conflicts */
function mergeDay(cur,v){
  cur=cur||{};v=v||{};
  const ids=new Set((cur.entries||[]).map(x=>x.id)),wids=new Set((cur.workouts||[]).map(x=>x.id));
  const out={...v,...cur,entries:[...(cur.entries||[]),...(v.entries||[]).filter(x=>!ids.has(x.id))],workouts:[...(cur.workouts||[]),...(v.workouts||[]).filter(x=>!wids.has(x.id))]};
  if(!cur.burn&&v.burn)out.burn=v.burn;
  return out;
}
async function listCloud(){
  try{const l=await (await gh(`/repos/${S.gh.owner}/${S.gh.repo}/contents/${CLOUD_DIR}`)).json();return (Array.isArray(l)?l:[]).filter(f=>f.type==="file"&&/\.json$/.test(f.name))}
  catch(e){if(e.status===404)return [];throw e}
}
async function restoreFromCloud(){
  const files=await listCloud();let days=0,settings=false;
  for(const f of files){
    const txt=await (await gh(`/repos/${S.gh.owner}/${S.gh.repo}/contents/${CLOUD_DIR}/${encodeURIComponent(f.name)}`,{accept:"application/vnd.github.raw+json"})).text();
    let data;try{data=JSON.parse(txt)}catch(e){continue}
    cloud.shas[`${CLOUD_DIR}/${f.name}`]=f.sha;
    if(!data||data.app!=="macros")continue;
    if(data.tipo==="mes"&&data.days){
      for(const [k,v] of Object.entries(data.days)){if(!/^d-\d{4}-\d{2}-\d{2}$/.test(k)||!v)continue;await DB.set(k,mergeDay(await DB.get(k),v));days++}
    }else if(data.tipo==="ajustes"){
      applySettingsData(data);settings=true;
    }
  }
  if(settings)await saveSettings();
  cloud.last=cloud.last||Date.now();await saveCloudState();
  S.week={};await loadDay();
  return{files:files.length,days,settings};
}
/* goals, profile, weights and options from a backup; weights are merged and this phone's own wins */
function applySettingsData(data){
  if(data.goals)S.goals={...DEFAULT_GOALS,...data.goals};
  if(data.profile&&(!S.profile||!S.profile.done))S.profile=data.profile;
  if(Array.isArray(data.weights)){const m={};[...(data.weights||[]),...(S.weights||[])].forEach(w=>{m[w.d]=w});S.weights=Object.values(m).sort((a,b)=>a.d.localeCompare(b.d))}
  if(typeof data.addBurn==="boolean")S.addBurn=data.addBurn;
  if(typeof data.carry==="boolean")S.carry=data.carry;
  if(data.weight&&!S.weight)S.weight=data.weight;
}
/* any MasterFit backup (full file, export or a month from GitHub): days are merged, nothing local is lost */
async function applyBackupData(data){
  if(!data||data.app!=="macros")throw new Error("formato");
  let n=0;
  if(data.days)for(const [k,v] of Object.entries(data.days)){
    if(!/^d-\d{4}-\d{2}-\d{2}$/.test(k)||!v)continue;
    await DB.set(k,mergeDay(await DB.get(k),v));markDirty(k);n++;
  }
  if(data.goals||data.profile||data.weights)applySettingsData(data);
  await saveSettings();markSettingsDirty();
  S.week={};await loadDay();
  return n;
}
/* On a new or wiped phone: if there are no local records but the cloud has some, offer to bring them back. */
async function checkRestoreOffer(force){
  if(ANDROID||!ghReady())return;
  try{
    const all=await DB.all();if(Object.keys(all).some(k=>k.startsWith("d-")))return;
    const files=await listCloud();if(!files.length)return;
    if(sheetOpen()&&!force)return;
    openSheet(`<div class="hero-big" style="color:var(--blue);background:color-mix(in srgb,var(--blue) 16%,transparent)">${ic("down")}</div>
    <h3 style="text-align:center">Encontré tus registros en la nube</h3>
    <div class="muted" style="text-align:center;margin-bottom:16px">Este iPhone no tiene registros, pero hay un respaldo con ${files.length} archivo${files.length>1?"s":""}. ¿Lo restauro?</div>
    <button class="btn blue" id="roYes">Restaurar mis registros</button><button class="btn gray" style="margin-top:10px" id="roNo">Empezar de cero</button>`);
    $("#roNo").onclick=closeSheet;
    $("#roYes").onclick=async()=>{const b=$("#roYes");b.disabled=true;b.innerHTML='<span class="spin"></span>Restaurando';
      try{const r=await restoreFromCloud();closeSheet();render();toast(`Restaurados ${r.days} días`)}catch(e){b.disabled=false;b.textContent="Reintentar";toast("No pude restaurar. Revisa tu conexión.")}};
  }catch(e){}
}
function cloudStatusText(){
  if(!cloudReady())return "Sin conectar";
  if(cloud.error)return cloud.error;
  if(backingUp)return "Respaldando…";
  if(cloud.dirty.length||cloud.settingsDirty)return cloud.auto===false?"Hay cambios sin respaldar":"Cambios pendientes, se respaldan en segundos";
  return cloud.last?"Último respaldo "+ago(cloud.last):"Aún sin respaldo";
}
function refreshCloudStatus(){["cloudT2","cloudRowT2"].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=cloudStatusText()})}
function openCloudSheet(){
  if(ANDROID)return openDriveSheet();
  if(!ghReady()){
    openSheet(`<div class="hero-big" style="color:var(--blue);background:color-mix(in srgb,var(--blue) 16%,transparent)">${ic("up")}</div>
    <h3 style="text-align:center">Respaldo en la nube</h3>
    <div class="muted" style="text-align:center;margin-bottom:16px">Guarda tus comidas, entrenamientos, metas y peso en tu repositorio privado de GitHub, el mismo que usa el Apple Watch. Si pierdes el teléfono o borras la app, los recuperas.</div>
    <button class="btn blue" id="cbGo">Conectar GitHub (pasos 1 y 2)</button><button class="btn gray" style="margin-top:10px" id="cbNo">Ahora no</button>`);
    $("#cbGo").onclick=openHealthSetup;$("#cbNo").onclick=closeSheet;return;
  }
  openSheet(`<div class="muted" style="margin:4px 2px 12px">Tus registros se guardan en <b style="color:var(--text)">${esc(S.gh.owner)}/${esc(S.gh.repo)}</b>, que es privado. Las claves de Gemini y GitHub nunca se suben.</div>
  <div class="list">
    <div class="row"><div class="main"><div class="t1">Estado</div><div class="t2 wrap" id="cloudT2">${esc(cloudStatusText())}</div></div></div>
    <label class="row"><div class="main"><div class="t1">Respaldo automático</div><div class="t2 wrap">Unos segundos después de cada cambio</div></div><span class="switch"><input type="checkbox" id="cbAuto" ${cloud.auto!==false?"checked":""}><i></i></span></label>
  </div>
  <div class="btns"><button class="btn gray" id="cbNow">${ic("up")}Respaldar ahora</button><button class="btn gray" id="cbRestore">${ic("down")}Restaurar</button></div>
  <div class="foot" style="padding:10px 4px 0">Restaurar no borra nada de este iPhone: combina lo que hay en la nube con lo que ya tienes.</div>`,{title:"Respaldo en la nube",left:"Cerrar",right:""});
  $("#cbAuto").onchange=e=>{cloud.auto=e.target.checked;saveCloudState();if(cloud.auto)scheduleBackup(1000);refreshCloudStatus()};
  $("#cbNow").onclick=async()=>{const b=$("#cbNow");b.disabled=true;b.innerHTML='<span class="spin"></span>Respaldando';const r=await backupNow(true);b.disabled=false;b.innerHTML=ic("up")+"Respaldar ahora";toast(r.ok?"Respaldo completo":"No se pudo respaldar")};
  $("#cbRestore").onclick=async()=>{const b=$("#cbRestore");b.disabled=true;b.innerHTML='<span class="spin"></span>Restaurando';
    try{const r=await restoreFromCloud();toast(r.files?`Restaurados ${r.days} días`:"Todavía no hay respaldo en la nube");render()}catch(e){toast("No pude restaurar. Revisa tu conexión.")}
    b.disabled=false;b.innerHTML=ic("down")+"Restaurar"};
}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&(cloud.dirty.length||cloud.settingsDirty)&&cloud.auto!==false)backupNow(false)});
