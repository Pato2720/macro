/* ---------- platform: iPhone / web vs the Android app ----------
   The same code runs in Safari (iPhone) and inside the Android app. Everything Android-only is behind ANDROID.
   Android reads Health Connect natively (no Shortcuts, no GitHub token) and keeps its cloud backup in one
   file the person picks once in Google Drive (or any cloud app) through Android's own file picker. */
const CAPX=window.Capacitor;
const ANDROID=!!(CAPX&&typeof CAPX.getPlatform==="function"&&CAPX.getPlatform()==="android");
const plug=n=>ANDROID&&window.capacitorExports?capacitorExports.registerPlugin(n):null;
const HC=plug("Salud"),FILES=plug("Respaldo"),APPN=plug("App"),HAPT=plug("Haptics");
const APP_VERSION=window.MF_VERSION||"dev";
if(!ANDROID)document.documentElement.classList.add("web");   // web/iPhone only: rounded screen corners (see style.css)
const TXT=ANDROID?{dev:"teléfono",watch:"reloj",watchCap:"Reloj",source:"Health Connect",pill:"Reloj"}
                 :{dev:"iPhone",watch:"Apple Watch",watchCap:"Apple Watch",source:"Apple Watch",pill:"Watch"};
function hap(kind){if(!HAPT)return;try{(kind==="ok"?HAPT.notification({type:"SUCCESS"}):HAPT.impact({style:"LIGHT"})).catch(()=>{})}catch(e){}}
function healthReady(){return ANDROID?!!(S.hc&&S.hc.on):ghReady()}
function healthError(){return ANDROID?((S.hc&&S.hc.error)||""):((S.gh&&S.gh.error)||"")}
function healthChecked(){return ANDROID?(S.hc&&S.hc.lastSync):(S.gh&&S.gh.lastSync)}
function cloudReady(){return ANDROID?!!(S.drive&&S.drive.uri):ghReady()}

/* --- Health Connect --- */
function bmrNow(){const pr=S.profile;if(!pr||!pr.done)return 0;const w=num(pr.weight)||num(S.weight),h=num(pr.height),a=num(pr.age);
  if(!w||!h||!a)return 0;return Math.max(0,10*w+6.25*h-5*a+(pr.sex==="h"?5:-161))}
let hcSyncing=null,hcLast=0;
function syncHC(force){
  if(!HC||!healthReady())return Promise.resolve({files:0,changed:0,skipped:true});
  if(hcSyncing)return hcSyncing;
  if(!force&&Date.now()-hcLast<15000)return Promise.resolve({files:0,changed:0,skipped:true});
  hcLast=Date.now();
  hcSyncing=(async()=>{
    let changed=0,n=0;const had=S.hc.error||"";
    try{
      // first read after connecting brings a month of history and a year of weights; after that, the last week
      const full=!!S.hc.full;
      const r=await HC.leer({dias:full?30:7,diasPeso:full?365:30,bmr:bmrNow()});
      const days={};
      for(const d of r.dias||[]){
        const ws=(d.entrenos||[]).map(w=>({name:w.nombre,min:num(w.min),kcal:num(w.kcal)}));
        const act=d.activa==null?null:num(d.activa);
        if(!(act>0)&&!ws.length)continue; // days with nothing recorded are left alone
        days["d-"+d.fecha]={active:act||0,hasActive:act!=null,workouts:ws};n++;
      }
      changed=await mergeSalud(days);
      changed+=mergeHCWeights(r.pesos||[]);
      const p=r.permisos||{};S.hc.perm=p;S.hc.full=false;
      S.hc.error=p.alguno===false?"MasterFit ya no tiene permiso en Health Connect":"";
      S.hc.lastSync=Date.now();if(n)S.hc.lastData=Date.now();
      if(full||changed||had!==S.hc.error||Date.now()-(S.hc.savedAt||0)>300000){S.hc.savedAt=Date.now();await saveSettings()}
      if(changed||had!==S.hc.error)render();else refreshStatus();
    }catch(e){
      const msg=e&&e.code==="PERM"?"Faltan permisos de Health Connect":e&&e.code==="NO_HC"?"Health Connect no está disponible":"No pude leer Health Connect";
      if(msg!==S.hc.error){S.hc.error=msg;await saveSettings();render()}
    }
    return {files:n,changed};
  })().finally(()=>{hcSyncing=null});
  return hcSyncing;
}
/* weights from a smart scale or another app: added for days you did not weigh yourself; your own entries win */
function mergeHCWeights(list){
  if(!list.length)return 0;
  const ws=(S.weights||[]).slice();let ch=0;
  for(const p of list){
    const kg=Math.round(num(p.kg)*10)/10;if(!(kg>=25&&kg<=400)||!p.fecha)continue;
    const i=ws.findIndex(w=>w.d===p.fecha);
    if(i<0){ws.push({d:p.fecha,kg,src:"hc"});ch++}
    else if(ws[i].src==="hc"&&ws[i].kg!==kg){ws[i]={...ws[i],kg};ch++}
  }
  if(!ch)return 0;
  ws.sort((a,b)=>a.d.localeCompare(b.d));S.weights=ws;
  const last=ws[ws.length-1];S.weight=last.kg;if(S.profile&&S.profile.done)S.profile.weight=last.kg;
  saveSettings();markSettingsDirty();
  return ch;
}
async function openHCSetup(){
  if(!HC){toast("Esta función necesita la versión más reciente de la app");return}
  let st="no";try{st=(await HC.disponible()).estado}catch(e){}
  const hero=`<div class="hero-big" style="color:var(--cyan);background:color-mix(in srgb,var(--cyan) 16%,transparent)">${ic("watch")}</div>`;
  if(st!=="ok"){
    openSheet(`${hero}<h3 style="text-align:center">${st==="instalar"?"Falta Health Connect":"Health Connect no está disponible"}</h3>
    <div class="muted" style="text-align:center;margin-bottom:16px">${st==="instalar"?"Tu teléfono necesita la app Health Connect de Google, que es gratis. Instálala o actualízala y regresa aquí.":"Este teléfono no es compatible con Health Connect. Puedes capturar tus calorías y entrenamientos a mano."}</div>
    ${st==="instalar"?`<button class="btn blue" id="hcInstall">Instalar Health Connect</button>`:""}
    <button class="btn gray" style="margin-top:10px" id="hcClose">Cerrar</button>`);
    const i=$("#hcInstall");if(i)i.onclick=()=>{HC.abrir().catch(()=>toast("No pude abrir Google Play"))};
    $("#hcClose").onclick=closeSheet;return;
  }
  if(!healthReady()){
    openSheet(`${hero}<h3 style="text-align:center">Conecta tu reloj</h3>
    <div class="muted" style="text-align:center;margin-bottom:16px">MasterFit lee de Health Connect tus calorías activas, entrenamientos, pasos y peso. Ahí los guardan Samsung Health (Galaxy Watch), Fitbit y Pixel Watch, Garmin Connect, Google Fit y las básculas inteligentes.</div>
    <button class="btn blue" id="hcGo">${ic("watch")}Conectar Health Connect</button>
    <div class="foot" style="padding:12px 4px 0">Se abre la pantalla de permisos de Android. Activa todo y regresa. MasterFit solo lee: nunca escribe ni borra nada.</div>
    <button class="btn gray" style="margin-top:12px" id="hcClose">Ahora no</button>`);
    $("#hcClose").onclick=closeSheet;
    $("#hcGo").onclick=async()=>{
      const b=$("#hcGo");b.disabled=true;
      try{
        const p=await HC.pedirPermisos();
        if(p.alguno){S.hc={on:true,full:true,perm:p};await saveSettings();closeSheet();hap("ok");toast("Reloj conectado");await syncHealth(true);render();
          if(!p.todos)setTimeout(()=>toast("Algunos datos quedaron sin permiso. Puedes darlos en Ajustes"),2800)}
        else{b.disabled=false;toast("No diste permisos. Puedes intentarlo de nuevo.")}
      }catch(e){b.disabled=false;toast("No se pudo abrir Health Connect")}
    };
    return;
  }
  const p=S.hc.perm||{},err=healthError();
  const prow=(t,ok)=>`<div class="row"><div class="main"><div class="t1">${t}</div></div><span class="${ok?"ok":"muted"}">${ok?"Permitido":"Sin permiso"}</span></div>`;
  const missing=!(p.activas&&p.entrenos&&p.peso&&p.pasos);
  openSheet(`<div class="list">
    <div class="row"><div class="main"><div class="t1">Estado</div><div class="t2 wrap">${err?`<span class="danger">${esc(err)}</span>`:"Conectado · revisado "+esc(ago(healthChecked())||"ahora")}</div></div></div>
    ${prow("Calorías activas",p.activas)}${prow("Entrenamientos",p.entrenos)}${prow("Peso",p.peso)}${prow("Pasos",p.pasos)}
  </div>
  <div class="btns"><button class="btn gray" id="hcSync">${ic("sync")}Sincronizar</button><button class="btn gray" id="hcPerm">${ic("gear")}${missing?"Dar permisos":"Permisos"}</button></div>
  <div class="note" style="margin-top:14px"><b>¿No aparecen tus datos?</b> Abre la app de tu reloj (Samsung Health, Fitbit, Garmin Connect…) y en sus ajustes activa compartir con Health Connect. Lo nuevo llega en cuanto tu reloj sincroniza con el teléfono.</div>
  <button class="btn gray danger" style="margin-top:14px;width:100%" id="hcOff">Desconectar</button>`,{title:"Reloj y Health Connect",left:"Cerrar",right:""});
  $("#hcSync").onclick=async()=>{const b=$("#hcSync");b.disabled=true;b.innerHTML='<span class="spin"></span>Revisando';const r=await syncHealth(true);openHCSetup();toast(healthError()||(r.changed?"Actualizado":"Ya estaba al día"))};
  $("#hcPerm").onclick=async()=>{
    try{if(missing){const np=await HC.pedirPermisos();S.hc.perm=np;await saveSettings();await syncHealth(true);openHCSetup()}else await HC.abrir()}
    catch(e){toast("No se pudo abrir Health Connect")}};
  const off=$("#hcOff");off.onclick=async()=>{if(off.dataset.sure){S.hc=null;await saveSettings();closeSheet();render();toast("Reloj desconectado")}
    else{off.dataset.sure="1";off.textContent="Toca otra vez para desconectar"}};
}

/* --- cloud backup in one file (Google Drive or wherever the person chooses) --- */
function fullPayload(all){
  const days={};Object.keys(all).forEach(k=>{if(/^d-\d{4}-\d{2}-\d{2}$/.test(k))days[k]=all[k]});
  return{...settingsPayload(),tipo:"completo",version:3,days};
}
async function driveBackup(){
  if(!cloudReady()||!FILES)return{ok:false,reason:"nodrive"};
  if(backingUp)return backingUp;
  clearTimeout(backupTimer);
  backingUp=(async()=>{
    try{
      const all=await DB.all();
      await FILES.escribir({uri:S.drive.uri,texto:JSON.stringify(fullPayload(all))});
      cloud.dirty=[];cloud.settingsDirty=false;cloud.last=Date.now();cloud.error="";await saveCloudState();
      return{ok:true};
    }catch(e){
      cloud.error=e&&e.code==="PERM"?"Se perdió el acceso al archivo. Elígelo de nuevo":"No se pudo guardar, se reintentará";
      await saveCloudState();return{ok:false,reason:"err"};
    }finally{backingUp=null;refreshCloudStatus()}
  })();
  return backingUp;
}
/* pick an existing backup (new phone): bring it in, then keep saving to that same file */
async function restoreFromPicker(){
  let f;try{f=await FILES.abrir()}catch(e){return null}
  const txt=(await FILES.leer({uri:f.uri})).texto;
  let data;try{data=JSON.parse(txt)}catch(e){throw new Error("formato")}
  const n=await applyBackupData(data);
  if(f.persistente){S.drive={uri:f.uri,nombre:f.nombre,lugar:f.lugar};await saveSettings();await driveBackup()}
  return{n,lugar:f.lugar,kept:!!f.persistente};
}
function afterRestore(r){
  // restored on first launch with a finished profile: skip the welcome questions
  if(document.documentElement.classList.contains("firstrun")&&S.profile&&S.profile.done){
    closeSheet();document.documentElement.classList.remove("firstrun");render();
    if(!S.apiKey)setTimeout(()=>openKeySheet(true),600);
  }else{closeSheet();render()}
  hap("ok");toast(`Restaurados ${r.n} días`+(r.kept?` · se seguirá respaldando en ${r.lugar}`:""));
}
function openDriveSheet(){
  const hero=`<div class="hero-big" style="color:var(--blue);background:color-mix(in srgb,var(--blue) 16%,transparent)">${ic("cloud")}</div>`;
  const pickNew=async()=>{
    try{
      const f=await FILES.crear({nombre:"MasterFit respaldo.json"});
      if(S.drive&&S.drive.uri&&S.drive.uri!==f.uri)FILES.soltar({uri:S.drive.uri}).catch(()=>{});
      S.drive={uri:f.uri,nombre:f.nombre,lugar:f.lugar};await saveSettings();cloud.last=0;
      const r=await driveBackup();closeSheet();render();
      if(r.ok){hap("ok");toast(`Respaldo guardado en ${f.lugar}`)}else toast("No se pudo guardar el respaldo");
    }catch(e){if(!(e&&e.code==="CANCEL"))toast("No se pudo crear el archivo")}
  };
  const pickOld=async()=>{
    try{const r=await restoreFromPicker();if(r)afterRestore(r)}
    catch(e){toast("Ese archivo no es un respaldo de MasterFit")}
  };
  if(!cloudReady()){
    openSheet(`${hero}<h3 style="text-align:center">Respaldo en la nube</h3>
    <div class="muted" style="text-align:center;margin-bottom:16px">Elige una sola vez dónde guardar tu respaldo: Google Drive, OneDrive o tu teléfono. Después se actualiza solo cada vez que registras algo. Sin claves ni cuentas extra.</div>
    <button class="btn blue" id="dvNew">${ic("cloud")}Elegir dónde guardar</button>
    <button class="btn gray" style="margin-top:10px" id="dvOld">${ic("down")}Ya tengo un respaldo</button>
    <div class="foot" style="padding:12px 4px 0">En la ventana que se abre, toca el menú de la izquierda y elige Drive. Ahí toca Guardar.</div>`);
    $("#dvNew").onclick=pickNew;$("#dvOld").onclick=pickOld;return;
  }
  openSheet(`<div class="muted" style="margin:4px 2px 12px">Tus registros se guardan en <b style="color:var(--text)">${esc(S.drive.nombre||"MasterFit respaldo.json")}</b>, en ${esc(S.drive.lugar||"la nube")}. Tu clave de Gemini nunca se guarda ahí.</div>
  <div class="list">
    <div class="row"><div class="main"><div class="t1">Estado</div><div class="t2 wrap" id="cloudT2">${esc(cloudStatusText())}</div></div></div>
    <label class="row"><div class="main"><div class="t1">Respaldo automático</div><div class="t2 wrap">Unos segundos después de cada cambio</div></div><span class="switch"><input type="checkbox" id="cbAuto" ${cloud.auto!==false?"checked":""}><i></i></span></label>
  </div>
  <div class="btns"><button class="btn gray" id="cbNow">${ic("up")}Respaldar ahora</button><button class="btn gray" id="cbRestore">${ic("down")}Restaurar</button></div>
  <button class="btn gray" style="margin-top:10px;width:100%" id="dvMove">${ic("cloud")}Cambiar ubicación</button>
  <div class="foot" style="padding:10px 4px 0">Restaurar no borra nada de este teléfono: combina lo que hay en el respaldo con lo que ya tienes.</div>`,{title:"Respaldo en la nube",left:"Cerrar",right:""});
  $("#cbAuto").onchange=e=>{cloud.auto=e.target.checked;saveCloudState();if(cloud.auto)scheduleBackup(1000);refreshCloudStatus()};
  $("#cbNow").onclick=async()=>{const b=$("#cbNow");b.disabled=true;b.innerHTML='<span class="spin"></span>Respaldando';const r=await driveBackup();b.disabled=false;b.innerHTML=ic("up")+"Respaldar ahora";if(r.ok)hap("ok");toast(r.ok?"Respaldo completo":"No se pudo respaldar")};
  $("#cbRestore").onclick=async()=>{const b=$("#cbRestore");b.disabled=true;b.innerHTML='<span class="spin"></span>Restaurando';
    try{const t=(await FILES.leer({uri:S.drive.uri})).texto;const n=await applyBackupData(JSON.parse(t));render();toast(`Restaurados ${n} días`)}
    catch(e){toast(e&&e.code==="PERM"?"Se perdió el acceso al archivo. Elígelo de nuevo":"No pude leer el respaldo")}
    b.disabled=false;b.innerHTML=ic("down")+"Restaurar"};
  $("#dvMove").onclick=pickNew;
}

/* --- Android app: back button, updates, start-up --- */
let updShown=false;
function vnum(v){return String(v).split(".").map(n=>parseInt(n,10)||0)}
function isNewer(v){if(APP_VERSION==="dev")return false;const a=vnum(v),b=vnum(APP_VERSION);for(let i=0;i<3;i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)}return false}
async function checkUpdate(force){
  if(!ANDROID)return false;
  if(!force&&S.upd&&Date.now()-(S.upd.checked||0)<6*3600e3){if(S.upd.v&&isNewer(S.upd.v))announceUpdate();return !!(S.upd.v&&isNewer(S.upd.v))}
  try{
    const r=await fetch("https://api.github.com/repos/Pato2720/macro/releases?per_page=50",{cache:"no-store"});
    if(!r.ok)return false;
    // GitHub does not list releases newest first, so take the highest version number
    const cmp=(a,b)=>{const x=vnum(a),y=vnum(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0)}return 0};
    const rel=(await r.json()).filter(x=>/^android-v/.test(x.tag_name)&&!x.draft&&!x.prerelease)
      .sort((a,b)=>cmp(b.tag_name.replace(/^android-v/,""),a.tag_name.replace(/^android-v/,"")))[0];
    if(!rel)return false;
    const a=(rel.assets||[]).find(x=>/\.apk$/i.test(x.name));
    S.upd={checked:Date.now(),v:rel.tag_name.replace(/^android-v/,""),url:a?a.browser_download_url:rel.html_url};saveSettings();
    if(isNewer(S.upd.v)){announceUpdate();return true}
  }catch(e){}
  return false;
}
function announceUpdate(){if(updShown)return;updShown=true;setTimeout(()=>toast("Hay una versión nueva de MasterFit. Actualízala en Ajustes"),2500);if(S.tab==="ajustes")render()}
function androidAboutRows(){
  const up=S.upd&&S.upd.v&&isNewer(S.upd.v);
  return `<div class="sec">App</div><div class="list icons">
    ${up?`<button class="row" id="bUpd"><div class="badgeic" style="background:var(--blue);color:#fff">${ic("down")}</div><div class="main"><div class="t1">Actualizar a la versión ${esc(S.upd.v)}</div><div class="t2">Se descarga e instalas encima, sin perder nada</div></div>${ic("chevR","chev")}</button>`:""}
    <button class="row" id="bVer"><div class="badgeic" style="background:color-mix(in srgb,var(--sec) 22%,transparent);color:var(--text)">${ic("info")}</div><div class="main"><div class="t1">MasterFit para Android</div><div class="t2">Versión ${esc(APP_VERSION)}${up?"":" · toca para buscar actualizaciones"}</div></div></button>
  </div>`;
}
function bindAndroidSettings(){
  const u=document.getElementById("bUpd");if(u)u.onclick=()=>{toast("Descargando… abre el archivo al terminar para instalar");setTimeout(()=>{location.href=S.upd.url},400)};
  const v=document.getElementById("bVer");if(v)v.onclick=async()=>{toast("Buscando actualizaciones…");const n=await checkUpdate(true);if(!n)toast("Tienes la versión más reciente");else render()};
}
function androidBoot(){
  if(APPN){
    APPN.addListener("backButton",()=>{
      if(sheetOpen()){if(!sheetLocked)closeSheet();return}
      if(S.tab!=="hoy"){go("hoy");return}
      APPN.minimizeApp();
    });
    APPN.addListener("resume",()=>{syncHealth(true);if(cloudReady()&&FILES)FILES.estado({uri:S.drive.uri}).then(checkDriveAccess).catch(()=>{})});
  }
  if(cloudReady()&&FILES){
    FILES.estado({uri:S.drive.uri}).then(checkDriveAccess).catch(()=>{});
    if(cloud.dirty.length||cloud.settingsDirty||!cloud.last||Date.now()-cloud.last>864e5)scheduleBackup(8000);
  }
  setTimeout(()=>checkUpdate(false),4000);
}
function checkDriveAccess(r){if(r&&r.ok===false&&!cloud.error){cloud.error="Se perdió el acceso al archivo. Elígelo de nuevo";saveCloudState();refreshCloudStatus()}}
