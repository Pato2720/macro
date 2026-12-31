/* ---------- load / save ---------- */
async function boot(){
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  if("serviceWorker" in navigator&&!ANDROID){
    const hadCtrl=!!navigator.serviceWorker.controller;let reloaded=false;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{if(hadCtrl&&!reloaded&&!R&&!sheetOpen()){reloaded=true;location.reload()}});
    navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{r.update().catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
  }
  paintIcons(document.getElementById("tabbar"));
  // Tabs react on touchend instead of click: iOS drops the click when the tap lands while a list is still
  // gliding or a sheet is still animating, which made the bar feel stuck. Mouse clicks still work.
  const tb=$("#tabbar");let tStart=null;
  const activate=b=>{if(b.id==="btnAdd")openAddSheet();else go(b.dataset.tab)};
  tb.addEventListener("touchstart",e=>{const b=e.target.closest(".tab");if(!b){tStart=null;return}const t=e.touches[0];tStart={b,x:t.clientX,y:t.clientY}},{passive:true});
  tb.addEventListener("touchend",e=>{const s=tStart;tStart=null;if(!s)return;const t=e.changedTouches[0];
    if(Math.hypot(t.clientX-s.x,t.clientY-s.y)>16)return;e.preventDefault();activate(s.b)},{passive:false});
  tb.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>activate(b)));
  const s=await DB.get("settings");
  if(s){if(s.goals)S.goals={...DEFAULT_GOALS,...s.goals};S.apiKey=s.apiKey||"";S.model=s.model||"";S.addBurn=s.addBurn===true;S.carry=s.carry===true;S.noThink=s.noThink||{};S.fast=s.fast||null;S.weight=num(s.weight);S.gh=s.gh||null;S.hc=s.hc||null;S.drive=s.drive||null;S.profile=s.profile||null;S.weights=s.weights||[]}
  await loadCloudState();
  await loadDay();
  syncHealth(true);
  if(!(S.profile&&S.profile.done)){document.documentElement.classList.add("firstrun");openOnboarding(false)}
  else if(!S.apiKey)setTimeout(()=>openKeySheet(true),500);
  document.body.classList.remove("booting");
  if(ANDROID)androidBoot();
  if(ghReady()&&!ANDROID){setTimeout(()=>checkRestoreOffer(false),1500);if(cloud.dirty.length||cloud.settingsDirty||!cloud.last||Date.now()-cloud.last>864e5)scheduleBackup(8000)}
}
function saveSettings(){return DB.set("settings",{goals:S.goals,apiKey:S.apiKey,model:S.model,addBurn:S.addBurn,carry:!!S.carry,weight:S.weight,gh:S.gh,profile:S.profile,weights:S.weights,noThink:S.noThink||{},fast:S.fast||null,hc:S.hc||null,drive:S.drive||null,upd:S.upd||null})}
function weekOf(d){const x=startOfDay(d);const dow=(x.getDay()+6)%7;const mon=addDays(x,-dow);return [...Array(7)].map((_,i)=>addDays(mon,i))}
async function loadDay(){
  const k=keyOf(S.date);
  const d=await DB.get(k);
  S.day=d?{...d,entries:Array.isArray(d.entries)?d.entries:[]}:{entries:[]};
  S.week[k]=S.day;
  // this week, the day before, and the weeks on either side (shown while you drag the day strip)
  for(const wd of [addDays(S.date,-1),...weekOf(S.date),...weekOf(addDays(S.date,-7)),...weekOf(addDays(S.date,7))]){const kk=keyOf(wd);if(!(kk in S.week)&&wd<=new Date()){const dd=await DB.get(kk);S.week[kk]=dd?{...dd,entries:dd.entries||[]}:{entries:[]}}}
  render();
}
async function saveDay(){
  const k=keyOf(S.date);
  S.day.date=k.slice(2);S.week[k]=S.day;render();
  try{await DB.set(k,S.day);markDirty(k)}catch(e){toast("No se pudo guardar")}
}
function go(tab){if(tab!==S.tab){S.anim="tab";hap()}S.tab=tab;try{localStorage.setItem("macros-tab",tab)}catch(e){}render();window.scrollTo(0,0)}
function setDate(d,quiet){d=startOfDay(d);if(keyOf(d)!==keyOf(S.date)&&!quiet)S.anim=d<S.date?"fromLeft":"fromRight";S.date=d;loadDay()}

/* ---------- views ---------- */
function burnedOf(day){
  const active=day&&day.burn?num(day.burn.active):0;
  const manual=((day&&day.workouts)||[]).filter(w=>w.source!=="salud").reduce((a,w)=>a+num(w.kcal),0);
  return active+manual;
}
/* day goal: base goal, plus active calories if that option is on, minus yesterday's surplus if "pasar excedente" is on.
   Only one day carries (no snowball) and the goal never drops below the safe floor (1,200 kcal, 1,500 for men). */
function baseTargetOf(day){return S.goals.kcal+(S.addBurn?burnedOf(day):0)}
function kcalFloor(){return S.profile&&S.profile.sex==="h"?1500:1200}
function carryOf(k){
  if(!S.carry||!k)return 0;
  const prev=S.week[keyOf(addDays(dateOfKey(k),-1))];if(!prev||!(prev.entries||[]).length)return 0;
  return Math.max(0,Math.round(dayTotals(prev).kcal-baseTargetOf(prev)));
}
function targetOf(day,k){const base=baseTargetOf(day),c=carryOf(k);return c?Math.max(Math.min(base,kcalFloor()),base-c):base}
function render(){
  document.querySelectorAll(".tab[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===S.tab));
  const v=$("#view");
  if(S.tab==="actividad")v.innerHTML=viewActividad();
  else if(S.tab==="tendencias")v.innerHTML=viewTendencias();
  else if(S.tab==="ajustes")v.innerHTML=viewAjustes();
  else v.innerHTML=viewHoy();
  const anim=S.anim;S.anim=null;
  if(anim&&!REDUCE){
    const target=anim==="tab"?v:(v.querySelector(".dz")||v);
    target.classList.remove("a-tab","a-fromLeft","a-fromRight");void target.offsetWidth;target.classList.add("a-"+anim);
  }
  animateIn(v);
  bindView();
  if(S.tab==="tendencias")loadTrends();
}
const renderActivity=()=>render();
function refreshStatus(){
  const st=document.getElementById("statusLine");
  if(st&&healthReady()&&!healthError())st.innerHTML=`<span class="dot on"></span>${TXT.source} · revisado ${ago(healthChecked())||"ahora"}`;
  const w=document.querySelector("#sWatch .t2");
  if(w&&healthReady()&&!healthError())w.textContent="Conectado · revisado "+ago(healthChecked());
}

function weekRow(ref){
  const today=startOfDay(new Date()),selDow=(S.date.getDay()+6)%7;
  return `<div class="wdays">${weekOf(ref).map((d,i)=>{const k=keyOf(d),day=S.week[k],fut=d>today;const t=day?dayTotals(day):{kcal:0,p:0};const b=day?burnedOf(day):0;
    const L=d.toLocaleDateString("es-MX",{weekday:"narrow"}).toUpperCase();
    const rings=fut||!day?[0,0,0]:[t.kcal/(targetOf(day,k)||1),t.p/(S.goals.p||1),b/(S.goals.move||1)];
    return `<button class="wd ${i===selDow?"sel":""} ${isToday(d)?"today":""} ${fut?"future":""}" data-t="${d.getTime()}"><span class="dl">${L}</span><span class="l">${d.getDate()}</span>${ringsSVG(34,[{frac:rings[0],color:css("--red")},{frac:rings[1],color:css("--green")},{frac:rings[2],color:css("--cyan")}],"w"+k)}</button>`}).join("")}</div>`;
}
function weekStrip(){
  const days=weekOf(S.date),today=startOfDay(new Date());
  const canNext=days[6]<today,thisWeek=keyOf(weekOf(today)[0])===keyOf(days[0]);
  const fd=d=>d.toLocaleDateString("es-MX",{day:"numeric",month:"short"}).replace(".","");
  const range=days[0].getMonth()===days[6].getMonth()?`${days[0].getDate()} – ${fd(days[6])}`:`${fd(days[0])} – ${fd(days[6])}`;
  // three weeks side by side: while you drag, the one coming in is already there
  return `<div class="weekhead"><span class="wr">${thisWeek?"Esta semana":esc(range)}</span>${thisWeek?"":`<button class="wtoday" id="wToday">Hoy</button>`}</div>
  <div class="week" id="weekStrip"><button class="nav" id="wPrev" aria-label="Semana anterior">${ic("chevL")}</button>
  <div class="wview"><div class="wtrack" id="wTrack">${weekRow(addDays(S.date,-7))}${weekRow(S.date)}${weekRow(addDays(S.date,7))}</div></div>
  <button class="nav" id="wNext" aria-label="Semana siguiente" ${canNext?"":"disabled"}>${ic("chevR")}</button></div>`;
}
function headDate(title,extra,greet){
  const d=S.date.toLocaleDateString("es-MX",{weekday:"long",day:"numeric",month:"long"});
  const n=greet&&isToday(S.date)?firstName():"";
  return `<div class="head"><div><div class="eyebrow">${n?`Hola, ${esc(n)} · `:""}${esc(isToday(S.date)?d:dayLabel(S.date,true))}</div><div class="lt">${title}</div></div>${extra||""}</div>`;
}
function installBanner(){
  const standalone=window.navigator.standalone||matchMedia("(display-mode: standalone)").matches;
  let seen=false;try{seen=localStorage.getItem("macros-hint")==="1"}catch(e){}
  if(standalone||seen||!/iPhone|iPad/.test(navigator.userAgent))return "";
  return `<div class="banner">${ic("info")}<div>Para usarla como app: en Safari toca <b>Compartir</b> y luego <b>Agregar a pantalla de inicio</b>.</div><button class="x" id="hintX" aria-label="Cerrar">${ic("x")}</button></div>`;
}
function viewHoy(){
  const t=dayTotals(S.day),g=S.goals,burned=burnedOf(S.day),target=targetOf(S.day,keyOf(S.date)),left=target-t.kcal;
  const red=css("--red"),green=css("--green"),cyan=css("--cyan");
  const rings=ringsSVG(148,[{frac:t.kcal/(target||1),color:red},{frac:t.p/(g.p||1),color:green},{frac:burned/(g.move||1),color:cyan}],"main");
  const macro=(k,n,c)=>`<div class="row3"><div class="t"><b style="font-weight:600">${n}</b><span>${cnt("m"+k,t[k])} / ${fmt(g[k])} g</span></div><div class="bar" style="background:color-mix(in srgb,var(${c}) 22%,transparent)"><i data-bar="${k}" data-to="${Math.min(100,t[k]/(g[k]||1)*100)}" style="width:${prevBar[k]??0}%;background:var(${c})"></i></div></div>`;
  // meals in the order you ate them: consecutive entries of the same meal form one block, each with its time
  const any=(S.day.entries||[]).length;
  const hhmm=ts=>{const d=new Date(ts);let h=d.getHours();const ap=h<12?"am":"pm";h=h%12||12;return `${h}:${String(d.getMinutes()).padStart(2,"0")} ${ap}`};
  const blocks=[];(S.day.entries||[]).slice().sort((a,b)=>a.ts-b.ts).forEach(e=>{const b=blocks[blocks.length-1];if(b&&b.meal===e.meal)b.list.push(e);else blocks.push({meal:e.meal,list:[e]})});
  const meals=any?`<div class="timeline">${blocks.map(bk=>{
    const m=MEALS.find(x=>x[0]===bk.meal)||MEALS[3],[k,n,c]=m;
    const kc=bk.list.reduce((a,e)=>a+totalsOf(e.items,e.mult).kcal,0);
    const t0=hhmm(bk.list[0].ts),t1=hhmm(bk.list[bk.list.length-1].ts);
    return `<div class="tblock" style="--mc:var(${c})"><div class="tdot">${ic(k)}</div><div class="list icons">
      <div class="row grouphead"><div class="main"><div class="t1">${n}</div><div class="t2 num">${t0===t1?t0:`${t0} – ${t1}`}</div></div><div class="side num">${fmt(kc)} kcal</div></div>
      ${bk.list.map(e=>{const tt=totalsOf(e.items,e.mult);return `<button class="row" data-entry="${esc(e.id)}">${e.thumb?`<img class="thumb" src="${esc(e.thumb)}" alt="">`:`<div class="badgeic" style="background:color-mix(in srgb,var(${c}) 20%,transparent);color:var(${c})">${ic(k)}</div>`}
        <div class="main"><div class="t1">${esc(e.name||"Comida")}${(e.plate||e.mult)&&(e.plate||e.mult)!==1?` <span class="xmult">× ${fmtMult(e.plate||e.mult)}</span>`:""}</div><div class="t2 num">P ${r0(tt.p)} · C ${r0(tt.c)} · G ${r0(tt.f)}</div></div><div class="val">${fmt(tt.kcal)} <small>kcal</small><div class="tm">${hhmm(e.ts)}</div></div>${ic("chevR","chev")}</button>`}).join("")}</div></div>`}).join("")}</div>`
    :`<div class="card empty"><div class="hero">${ic("camera")}</div><div class="t">${isToday(S.date)?"Aún no registras comidas hoy":"Sin comidas este día"}</div><div class="d">Toma una foto de tu plato y la IA calcula las calorías y los macros por ti.</div><button class="btn primary" id="emptyScan">${ic("camera")}Escanear comida</button></div>`;
  const ws=(S.day.workouts||[]);
  const goal=S.profile&&S.profile.done?S.profile.goal:"";
  const leftLbl=goal==="ganar"?(left>0?"Te faltan para tu meta":"Superaste tu meta por"):(left>=0?"Te quedan":"Te pasaste por");
  const carried=baseTargetOf(S.day)-target;
  const carryNote=carried>0?`<div class="hint carry">${ic("info")}<span>Tu meta de hoy baja <b>${fmt(carried)} kcal</b> por lo que te pasaste ayer.</span></div>`:"";
  const pLeft=g.p-t.p;
  const hint=(S.day.entries||[]).length&&pLeft>5&&isToday(S.date)?`<div class="hint">${ic("info")}<span>Te faltan <b>${fmt(pLeft)} g de proteína</b> para tu meta de hoy.</span></div>`:"";
  return `${headDate("Resumen","",true)}${installBanner()}${weekStrip()}<div class="dz">
  <div class="card tap" id="ringCard"><div class="rings">${rings}
    <div class="legend">
      <div><div class="k">Calorías</div><div class="v" style="color:var(--red)">${cnt("eat",t.kcal)}/${cnt("tgt",target)}<small> KCAL</small></div></div>
      <div><div class="k">Proteína</div><div class="v" style="color:var(--green)">${cnt("pro",t.p)}/${fmt(g.p)}<small> G</small></div></div>
      <div><div class="k">Activas</div><div class="v" style="color:var(--cyan)">${cnt("brn",burned)}/${fmt(g.move)}<small> KCAL</small></div></div>
    </div></div>
    <div class="remain"><span>${leftLbl}</span><b>${cnt("left",Math.abs(left))} kcal</b></div>
    ${hint}${carryNote}
  </div>
  <div class="card bars">${macro("p","Proteína","--green")}${macro("c","Carbohidratos","--orange")}${macro("f","Grasa","--purple")}</div>
  <div class="h2">Comidas${any?`<button class="link" id="addMeal">Agregar</button>`:""}</div>
  ${meals}
  <div class="h2">Actividad<button class="link" id="goAct">Ver todo</button></div>
  <button class="list icons" id="actCard" style="width:100%;text-align:left"><div class="row"><div class="badgeic" style="background:color-mix(in srgb,var(--cyan) 18%,transparent);color:var(--cyan)">${ic("flame")}</div>
    <div class="main"><div class="t1">Calorías activas</div><div class="t2">${ws.length?`${ws.length} entrenamiento${ws.length>1?"s":""}`:(healthReady()?`${TXT.watchCap} conectado`:`Toca para conectar tu ${TXT.watch}`)}</div></div>
    <div class="val" style="color:var(--cyan)">${fmt(burned)} <small>kcal</small></div>${ic("chevR","chev")}</div></button></div>`;
}
function dayNav(){
  return `<div class="list" style="margin-bottom:12px"><div class="row" style="justify-content:space-between">
    <button class="ghost-icon" id="dPrev" aria-label="Día anterior">${ic("chevL")}</button>
    <div style="font-weight:600;text-transform:capitalize">${esc(dayLabel(S.date,true))}</div>
    <button class="ghost-icon" id="dNext" aria-label="Día siguiente" ${isToday(S.date)?'disabled style="opacity:.3"':""}>${ic("chevR")}</button></div></div>`;
}
const WTYPES=[["caminar","Caminar",3.5],["correr","Correr",9],["bici","Bicicleta",7],["fuerza","Fuerza",5],["hiit","HIIT",8],["yoga","Yoga",2.8],["pilates","Pilates",3.5],["natacion","Natación",7],["baile","Baile",5.5],["eliptica","Elíptica",5],["otro","Otro",4]];
function wtypeOf(id){return WTYPES.find(w=>w[0]===id)||WTYPES[WTYPES.length-1]}
function fmtMin(m){m=r0(m);return m>=60?Math.floor(m/60)+" h"+(m%60?" "+m%60+" min":""):m+" min"}
function viewActividad(){
  const d=S.day,b=d.burn,active=b?num(b.active):0,manual=burnedOf(d)-active;
  const ws=(d.workouts||[]).slice().sort((a,b)=>(a.ts||0)-(b.ts||0));
  const ready=healthReady(),herr=healthError();
  const status=ready?(herr?`<span class="dot err"></span><span class="danger">${esc(herr)}</span>`:`<span class="dot on"></span>${TXT.source} · revisado ${ago(healthChecked())||"ahora"}`):`<span class="dot"></span>${TXT.watchCap} sin conectar`;
  return `${headDate("Actividad")}${dayNav()}<div class="dz">
  <div class="card">
    <div class="k" style="font-size:15px;font-weight:600">Calorías activas</div>
    <div class="bignum" style="color:var(--cyan);margin-top:4px">${cnt("act",active)}<small>KCAL</small></div>
    ${manual>0?`<div class="muted" style="margin-top:4px">+ ${fmt(manual)} kcal de entrenamientos capturados a mano</div>`:""}
    <div class="status" id="statusLine" style="${ready&&herr?"cursor:pointer":""}">${status}</div>
    <div class="btns">${ready?`<button class="btn gray" id="aSync">${ic("sync")}Sincronizar</button>`:`<button class="btn blue" id="aSetup">${ic("watch")}${ANDROID?"Conectar reloj":"Conectar Apple Watch"}</button>`}<button class="btn gray" id="aManual">${ic("pencil")}Capturar</button></div>
  </div>
  <div class="h2">Entrenamientos<button class="link" id="aAdd">Agregar</button></div>
  ${ws.length?`<div class="list icons">${ws.map(w=>{const t=wtypeOf(w.type);return `<button class="row" data-w="${esc(w.id)}"><div class="badgeic" style="background:color-mix(in srgb,var(--green) 16%,transparent);color:var(--green)">${ic(t[0])}</div>
    <div class="main"><div class="t1">${esc(w.name||t[1])}${w.source==="salud"?`<span class="pill">${ic("watch")}${TXT.pill}</span>`:""}</div><div class="t2">${fmtMin(w.min)}${w.source==="salud"?" · incluido en activas":""}</div></div>
    <div class="val" style="color:var(--green)">${fmt(w.kcal)} <small>kcal</small></div>${ic("chevR","chev")}</button>`}).join("")}</div>`
  :`<div class="card empty"><div class="hero green">${ic("correr")}</div><div class="t">Sin entrenamientos</div><div class="d">${ready?`Los entrenamientos de tu ${TXT.watch} aparecen aquí solos.`:`Agrégalos a mano o conecta tu ${TXT.watch} para que aparezcan solos.`}</div><button class="btn gray" id="aAdd2">${ic("plus")}Agregar entrenamiento</button></div>`}
  ${ready&&!ANDROID?`<div class="foot">Si una automatización no corrió, puedes <button class="link" id="aForce" style="font-size:13px">pedirle los datos al iPhone</button> (abre Atajos).</div>`:""}</div>`;
}
function viewTendencias(){
  return `<div class="head"><div><div class="eyebrow">Tus promedios</div><div class="lt">Tendencias</div></div></div>
  ${segHTML("trSeg",[[7,"7 días"],[30,"30 días"]],S.trendRange,"margin:4px 0 14px")}
  <div id="trends"><div class="card loading"><div class="spin"></div>Calculando…</div></div>`;
}
async function loadTrends(){
  const n=S.trendRange,days=[...Array(n)].map((_,i)=>addDays(startOfDay(new Date()),i-n+1));
  const all=await DB.all();
  const rows=days.map(d=>{const day=all[keyOf(d)];const t=dayTotals(day);return{d,kcal:t.kcal,p:t.p,act:burnedOf(day),has:!!(day&&((day.entries||[]).length))}});
  const logged=rows.filter(r=>r.has);
  const avg=(k,src)=>{const a=src||logged;return a.length?a.reduce((s,r)=>s+r[k],0)/a.length:0};
  const actRows=rows.filter(r=>r.act>0);
  const chart=(k,color,goal)=>{
    const W=300,H=110,max=Math.max(goal*1.2,...rows.map(r=>r[k]),1),bw=W/n,pad=n>10?1.2:5;
    const bars=rows.map((r,i)=>{const h=Math.max(r[k]>0?3:0,(r[k]/max)*H);return `<rect x="${i*bw+pad}" y="${H-h}" width="${bw-pad*2}" height="${h}" rx="${Math.min(4,(bw-pad*2)/2)}" fill="${color}" ${r[k]>0?"":'fill-opacity=".2"'}/>`}).join("");
    const gy=H-(goal/max)*H;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${bars}<line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#fff" stroke-opacity=".5" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/></svg>
    ${n===7?`<div class="axis" style="--n:${n}">${rows.map(r=>`<span>${r.d.toLocaleDateString("es-MX",{weekday:"narrow"}).toUpperCase()}</span>`).join("")}</div>`:`<div class="axis ends"><span>${rows[0].d.toLocaleDateString("es-MX",{day:"numeric",month:"short"})}</span><span>Hoy</span></div>`}`;
  };
  const card=(k,label,unit,color,goal,src,sub)=>`<div class="card trend"><div class="k" style="color:${color}">${label}</div>
    <div class="avg">${cnt("tr"+k,avg(k,src))}<small>${unit}</small></div><div class="sub">${sub} · meta ${fmt(goal)} ${unit}</div>${chart(k,color,goal)}</div>`;
  const el=document.getElementById("trends");if(!el)return;
  el.innerHTML=card("kcal","Calorías consumidas","kcal",css("--red"),S.goals.kcal,null,`Promedio en ${logged.length} día${logged.length===1?"":"s"} con registros`)
   +card("p","Proteína","g",css("--green"),S.goals.p,null,"Promedio diario")
   +card("act","Calorías activas","kcal",css("--cyan"),S.goals.move,actRows,`Promedio en ${actRows.length} día${actRows.length===1?"":"s"} con actividad`)
   +weightCard(days)
   +`<div class="foot">La línea punteada es tu meta. Los promedios solo cuentan los días con registros.</div>`;
  el.classList.remove("a-tab");void el.offsetWidth;if(!REDUCE)el.classList.add("a-tab");
  const tw=document.getElementById("trWeight");if(tw)tw.onclick=()=>openWeightSheet();const th=document.getElementById("trWHist");if(th)th.onclick=openWeightHistory;
  animateIn(el);
}
function weightCard(days){
  const ws=(S.weights||[]);const last=ws.slice(-1)[0];
  if(!last)return `<div class="card trend"><div class="k" style="color:var(--orange)">Peso</div><div class="sub" style="margin:6px 0 12px">Registra tu peso para ver tu tendencia.</div><button class="btn gray" id="trWeight">${ic("scale")}Registrar peso</button></div>`;
  const from=keyOf(days[0]).slice(2),pts=ws.filter(w=>w.d>=from);
  const before=ws.filter(w=>w.d<from).slice(-1)[0],base=before||pts[0]||last,diff=Math.round((last.kg-base.kg)*10)/10;
  return `<div class="card trend"><div class="k" style="color:var(--orange)">Peso</div><div class="avg">${fmtKg(last.kg)}<small>kg</small></div>
  <div class="sub">${pts.length&&(before||pts.length>=2)?`${diff>0?"+":diff<0?"−":""}${fmtKg(Math.abs(diff))} kg en este periodo`:"Registra más días para ver la línea"}</div>
  ${weightChart(ws,days[0],days[days.length-1],110,days.length===7)}
  <div class="btns"><button class="btn gray" id="trWHist">${ic("chart")}Historial</button><button class="btn gray" id="trWeight">${ic("scale")}Registrar</button></div></div>`;
}
function viewAjustes(){
  const g=S.goals;
  const row=(id,label,val,unit)=>`<label class="row"><div class="main"><div class="t1">${label}</div></div><input class="inline" id="${id}" inputmode="numeric" value="${val||""}" placeholder="0"><span class="unit">${unit}</span></label>`;
  const pr=S.profile,lw=(S.weights||[]).slice(-1)[0];
  return `<div class="head"><div><div class="eyebrow">MasterFit</div><div class="lt">Ajustes</div></div></div>
  <div class="sec">Tu perfil</div>
  <div class="list icons">
    <button class="row" id="pEdit"><div class="badgeic" style="background:color-mix(in srgb,var(--red) 18%,transparent);color:var(--red)">${ic("user")}</div><div class="main"><div class="t1">${esc(pr&&pr.name?pr.name:"Tu perfil")}</div><div class="t2">${esc(pr&&pr.done?profileSummary(pr):"Completa tu perfil para calcular tus metas")}</div></div>${ic("chevR","chev")}</button>
    <button class="row" id="pWeight"><div class="badgeic" style="background:color-mix(in srgb,var(--orange) 18%,transparent);color:var(--orange)">${ic("scale")}</div><div class="main"><div class="t1">Registrar peso</div><div class="t2">${lw?`${fmtKg(lw.kg)} kg · ${esc(dayLabel(dateOfKey("d-"+lw.d),false))}`:"Sigue tu progreso en Tendencias"}</div></div>${ic("chevR","chev")}</button>
  </div>
  <div class="foot">${pr&&pr.done?"Al editar tu perfil se recalculan tus metas. También puedes ajustarlas a mano abajo.":"Con tu sexo, edad, estatura, peso, actividad y objetivo calculo tus calorías y macros."}</div>
  <div class="sec">Metas diarias</div>
  <div class="list">${row("gK","Calorías",g.kcal,"kcal")}${row("gP","Proteína",g.p,"g")}${row("gC","Carbohidratos",g.c,"g")}${row("gF","Grasa",g.f,"g")}${row("gM","Calorías activas",g.move,"kcal")}</div>
  <div class="foot" id="gSum"></div>
  <div class="list" style="margin-top:12px">
    <label class="row"><div class="main"><div class="t1">Sumar activas a la meta</div><div class="t2 wrap">Si quemas 400, ese día puedes comer 400 más</div></div><span class="switch"><input type="checkbox" id="gBurn" ${S.addBurn?"checked":""}><i></i></span></label>
    <label class="row"><div class="main"><div class="t1">Pasar excedente al día siguiente</div><div class="t2 wrap">Si te pasas 300 kcal, al otro día tu meta baja 300. Nunca baja de ${fmt(kcalFloor())} kcal</div></div><span class="switch"><input type="checkbox" id="gCarry" ${S.carry?"checked":""}><i></i></span></label>
  </div>
  <div class="sec">Conexiones</div>
  <div class="list icons">
    <button class="row" id="sKey"><div class="badgeic" style="background:color-mix(in srgb,var(--purple) 20%,transparent);color:var(--purple)">${ic("sparkle")}</div><div class="main"><div class="t1">Escáner con IA</div><div class="t2">${S.apiKey?"Gemini conectado"+(S.model?" · "+esc(S.model):""):"Falta tu clave de Gemini"}</div></div>${ic("chevR","chev")}</button>
    <button class="row" id="sWatch"><div class="badgeic" style="background:color-mix(in srgb,var(--cyan) 18%,transparent);color:var(--cyan)">${ic("watch")}</div><div class="main"><div class="t1">${ANDROID?"Reloj y Health Connect":"Apple Watch y Salud"}</div><div class="t2">${healthReady()?(healthError()?esc(healthError()):"Conectado · revisado "+ago(healthChecked())):"Sin conectar"}</div></div>${ic("chevR","chev")}</button>
  </div>
  <div class="sec">Tus datos</div>
  <div class="list icons">
    <button class="row" id="bCloud"><div class="badgeic" style="background:color-mix(in srgb,var(--blue) 20%,transparent);color:var(--blue)">${ic("cloud")}</div><div class="main"><div class="t1">Respaldo en la nube</div><div class="t2" id="cloudRowT2">${esc(cloudStatusText())}</div></div>${ic("chevR","chev")}</button>
    <button class="row" id="bExport"><div class="badgeic" style="background:color-mix(in srgb,var(--blue) 20%,transparent);color:var(--blue)">${ic("up")}</div><div class="main"><div class="t1">Exportar respaldo</div><div class="t2">${ANDROID?"Guárdalo en Drive o en tu teléfono":"Guárdalo en Archivos o iCloud"}</div></div>${ic("chevR","chev")}</button>
    <button class="row" id="bImport"><div class="badgeic" style="background:color-mix(in srgb,var(--blue) 20%,transparent);color:var(--blue)">${ic("down")}</div><div class="main"><div class="t1">Importar respaldo</div><div class="t2">Recupera tus registros</div></div>${ic("chevR","chev")}</button>
  </div>
  <div class="foot">${cloudReady()?(ANDROID?`Tus registros se respaldan solos en ${esc(S.drive.lugar||"la nube")}.`:"Tus registros se respaldan solos en tu repositorio privado de GitHub."):`Tus comidas viven en este ${TXT.dev}. Activa el respaldo en la nube para no perderlas.`}</div>
  ${ANDROID?androidAboutRows():""}
`;
}
function bindView(){
  const on=(id,fn)=>{const el=document.getElementById(id);if(el)el.onclick=fn};
  on("hintX",()=>{try{localStorage.setItem("macros-hint","1")}catch(e){}render()});
  // arrows slide the strip like a drag does
  const slideTo=(pct,fn)=>{const t=document.getElementById("wTrack");if(!t||REDUCE){fn();return}t.style.transition="transform .26s cubic-bezier(.2,.8,.2,1)";t.style.transform=`translateX(${pct}%)`;setTimeout(fn,250)};
  const prevWeek=()=>{hap();slideTo(0,()=>setDate(addDays(S.date,-7),true))};
  const nextWeek=()=>{const n=addDays(S.date,7);if(weekOf(S.date)[6]>=startOfDay(new Date()))return false;hap();slideTo(-66.6667,()=>setDate(n>new Date()?new Date():n,true));return true};
  on("wPrev",prevWeek);on("wNext",nextWeek);on("wToday",()=>{hap();setDate(new Date())});
  // drag the days sideways to change week: the whole track follows your finger, neighbours included
  const strip=document.getElementById("weekStrip"),tr=document.getElementById("wTrack");
  if(strip&&tr){
    let x0=0,y0=0,dx=0,mode="";
    const pos=px=>{tr.style.transform=`translateX(calc(-33.3333% + ${px}px))`};
    strip.addEventListener("touchstart",e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;dx=0;mode="";tr.style.transition="none"},{passive:true});
    strip.addEventListener("touchmove",e=>{const t=e.touches[0];const mx=t.clientX-x0,my=t.clientY-y0;
      if(!mode){if(Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my)*1.2)mode="x";else if(Math.abs(my)>8){mode="y";return}else return}
      if(mode!=="x")return;
      const canN=weekOf(S.date)[6]<startOfDay(new Date());
      dx=mx<0&&!canN?mx*0.25:mx;                 // resists when there is no next week
      pos(dx)},{passive:true});
    strip.addEventListener("touchend",()=>{
      if(mode!=="x"){return}
      const w=tr.parentElement.offsetWidth,canN=weekOf(S.date)[6]<startOfDay(new Date());
      const go=dx>Math.min(70,w*0.22)?-1:(dx<-Math.min(70,w*0.22)&&canN)?1:0;
      tr.style.transition="transform .26s cubic-bezier(.2,.8,.2,1)";
      if(go===-1){tr.style.transform="translateX(0%)";hap();setTimeout(()=>{const n=addDays(S.date,-7);setDate(n,true)},250)}
      else if(go===1){tr.style.transform="translateX(-66.6667%)";hap();setTimeout(()=>{const n=addDays(S.date,7);setDate(n>new Date()?new Date():n,true)},250)}
      else pos(0);
      mode="";
    },{passive:true});
    strip.addEventListener("click",e=>{if(Math.abs(dx)>8){e.stopPropagation();e.preventDefault();dx=0}},true);
  }

  document.querySelectorAll(".wd[data-t]").forEach(b=>b.onclick=()=>setDate(new Date(+b.dataset.t)));
  on("dPrev",()=>setDate(addDays(S.date,-1)));
  on("dNext",()=>{if(!isToday(S.date))setDate(addDays(S.date,1))});
  on("emptyScan",startScan);on("addMeal",openAddSheet);
  on("goAct",()=>go("actividad"));on("actCard",()=>go("actividad"));
  on("ringCard",()=>go("tendencias"));
  document.querySelectorAll("[data-entry]").forEach(el=>el.onclick=()=>{const e=S.day.entries.find(x=>x.id===el.dataset.entry);if(e)openReview({entry:JSON.parse(JSON.stringify(e))})});
  // actividad
  on("aSync",async()=>{const b=document.getElementById("aSync");b.disabled=true;b.innerHTML=`<span class="spin"></span>Revisando`;
    if(ANDROID){const res=await syncHealth(true);render();if(!healthError())toast(res.changed?"Actualizado":"Ya estaba al día");return}
    const prev=S.gh.lastData;const res=await syncHealth(true);render();
    if(S.gh.error)return;
    if(res.files)return; // new data arrived: render() + toast already happened
    openNoNewData(prev)});
  on("aSetup",openHealthSetup);on("aManual",openActiveManual);on("aForce",runShortcut);
  on("aAdd",()=>openWorkout(null));on("aAdd2",()=>openWorkout(null));
  on("statusLine",()=>{if(healthError())openHealthSetup()});
  document.querySelectorAll("[data-w]").forEach(el=>el.onclick=()=>{const w=(S.day.workouts||[]).find(x=>x.id===el.dataset.w);if(w)openWorkout(JSON.parse(JSON.stringify(w)))});
  // tendencias
  bindSeg("trSeg",v=>{S.trendRange=+v;loadTrends()});
  // ajustes
  if(document.getElementById("gK")){
    const sum=()=>{const k=num($("#gP").value)*4+num($("#gC").value)*4+num($("#gF").value)*9;$("#gSum").textContent=`Tus macros suman ${fmt(k)} kcal.`+(Math.abs(k-num($("#gK").value))>150?" Ajusta calorías o macros para que coincidan.":"")};
    let tm;const save=()=>{clearTimeout(tm);tm=setTimeout(async()=>{S.goals={kcal:num($("#gK").value)||DEFAULT_GOALS.kcal,p:num($("#gP").value),c:num($("#gC").value),f:num($("#gF").value),move:num($("#gM").value)||DEFAULT_GOALS.move};await saveSettings();markSettingsDirty()},400)};
    ["gK","gP","gC","gF","gM"].forEach(id=>{const el=document.getElementById(id);el.oninput=()=>{sum();save()};el.onfocus=()=>el.select()});sum();
    $("#gBurn").onchange=async e=>{S.addBurn=e.target.checked;await saveSettings();markSettingsDirty()};
    $("#gCarry").onchange=async e=>{S.carry=e.target.checked;await saveSettings();markSettingsDirty();toast(S.carry?"Lo que te pases se descuenta al día siguiente":"Cada día empieza con tu meta completa")};
    on("pEdit",()=>openOnboarding(!!(S.profile&&S.profile.done)));on("pWeight",openWeightSheet);on("bCloud",openCloudSheet);
    on("sKey",()=>openKeySheet(false));on("sWatch",openHealthSetup);
    on("bExport",exportBackup);if(ANDROID)bindAndroidSettings();on("bImport",()=>{$("#importFile").value="";$("#importFile").click()});
  }
}

function openNoNewData(prev){
  openSheet(`<h3 style="margin-top:2px">No hay datos nuevos</h3>
  <div class="muted" style="margin-bottom:14px">Tu iPhone ${prev?`subió datos por última vez <b style="color:var(--text)">${ago(prev)}</b>`:"todavía no ha subido datos"}. Lo que registraste después en el Apple Watch llega cuando corre el atajo, por ejemplo al abrir WhatsApp o al terminar un entrenamiento.</div>
  <div class="note"><b>Sin salir de MasterFit:</b> toca dos veces la parte trasera del iPhone (si configuraste Toque atrás) o usa el botón del Centro de control. El atajo corre en segundo plano y aquí se actualiza solo en unos segundos.</div>
  <button class="btn blue" id="nnAsk">${ic("sync")}Pedírselos al iPhone ahora</button>
  <div class="foot" style="padding:8px 4px 0">Este botón abre Atajos un momento. Regresa a MasterFit y se actualiza sola.</div>
  <button class="btn gray" style="margin-top:14px" id="nnClose">Cerrar</button>`);
  $("#nnAsk").onclick=()=>{closeSheet();runShortcut()};
  $("#nnClose").onclick=closeSheet;
}

/* ---------- sheets ---------- */
let sheetIsOpen=false,sheetLocked=false;
function sheetOpen(){return sheetIsOpen}
let sheetCleanup=null;
function setSheetCleanup(f){sheetCleanup=f}
function runSheetCleanup(){if(sheetCleanup){const f=sheetCleanup;sheetCleanup=null;try{f()}catch(e){}}}
function openSheet(html,nav){
  runSheetCleanup();
  const head=nav?`${nav.locked?"":`<div class="grab"></div>`}<div class="snav"><button class="l" id="snL" ${nav.left===""?'style="visibility:hidden" tabindex="-1"':""}>${nav.left===""?"&nbsp;":(nav.left||"Cancelar")}</button><div class="c">${nav.title||""}</div><button class="r" id="snR" ${nav.rightDisabled?"disabled":""}>${nav.right||""}</button></div>`:`<div class="grab"></div>`;
  sheetLocked=!!(nav&&nav.locked);
  // a sheet only takes the height its content needs; when one menu replaces another, the height glides to the new size
  const sh=$("#sheet"),wasOpen=sheetIsOpen&&sh.classList.contains("on");
  const h0=wasOpen?sh.getBoundingClientRect().height:0;
  sh.classList.remove("tall");sh.classList.toggle("full",!!(nav&&nav.full));
  // switching from one menu to another: close the keyboard together with it and crossfade, instead of a fresh slide-in
  if(wasOpen&&document.activeElement&&sh.contains(document.activeElement))document.activeElement.blur();
  $("#sheetBody").classList.toggle("swap",wasOpen);
  $("#sheetBody").innerHTML=head+html;
  if(wasOpen&&!REDUCE){
    sh.style.height="";const h1=sh.getBoundingClientRect().height;
    if(Math.abs(h1-h0)>2){
      // start from the old height with no transition, then turn it on and go to the new one
      sh.style.transition="none";sh.style.height=h0+"px";sh.offsetHeight;
      sh.style.transition="height .32s cubic-bezier(.2,.85,.25,1)";sh.style.height=h1+"px";
      clearTimeout(sh._ht);sh._ht=setTimeout(()=>{sh.style.height="";sh.style.transition=""},360);
    }
  }
  $("#scrim").classList.add("on");$("#sheet").classList.add("on");$("#sheetBody").scrollTop=0;sheetIsOpen=true;lockPage(true);
  if(nav){$("#snL").onclick=nav.onLeft||closeSheet;if(nav.onRight)$("#snR").onclick=nav.onRight}
  renderDraftBar();
}
function closeSheet(){
  runSheetCleanup();
  const sh=$("#sheet"),sc=$("#scrim");clearTimeout(sh._ht);sh.style.height="";
  if(document.activeElement&&sh.contains(document.activeElement))document.activeElement.blur();
  sh.style.transition="";sh.style.transform="";sc.style.transition="";sc.style.opacity="";
  sc.classList.remove("on");sh.classList.remove("on");sheetIsOpen=false;sheetLocked=false;
  keepReviewDraft();R=null;
  lockPage(false);renderDraftBar();
}
/* While a sheet is open the page behind is pinned in place (iOS otherwise passes the scroll through to it). */
let pageY=0,pageLocked=false;
function lockPage(on){
  const b=document.body;
  if(on&&!pageLocked){pageY=window.scrollY;pageLocked=true;document.documentElement.classList.add("pagelock");b.style.position="fixed";b.style.top=`-${pageY}px`;b.style.left="0";b.style.right="0";b.style.width="100%"}
  else if(!on&&pageLocked){pageLocked=false;document.documentElement.classList.remove("pagelock");b.style.position="";b.style.top="";b.style.left="";b.style.right="";b.style.width="";window.scrollTo(0,pageY)}
}
$("#scrim").onclick=()=>{if(!sheetLocked)closeSheet()};

/* Keyboard: nothing moves unless the keyboard would cover the field you are typing in.
   Only then the open sheet rises, just enough to show that field (never more than the keyboard's height).
   visualViewport says what part of the screen is still visible (iOS may also pan the page, hence offsetTop). */
(function keyboardFollow(){
  const vv=window.visualViewport;if(!vv)return;
  const sh=$("#sheet");let shift=0;
  const set=v=>{if(v===shift)return;shift=v;document.documentElement.style.setProperty("--kb",v+"px");sh.classList.toggle("kb",v>0)};
  const apply=()=>{
    const kb=Math.round(window.innerHeight-vv.height-vv.offsetTop);
    const a=document.activeElement;
    if(kb<=60||!a||!sh.contains(a)||!/^(INPUT|TEXTAREA)$/.test(a.tagName)){set(0);return}
    const r=a.getBoundingClientRect();
    const natural=r.bottom+shift;                 // where the field would be with the sheet in its normal place
    const visibleBottom=vv.offsetTop+vv.height;
    const need=Math.ceil(natural+16-visibleBottom);
    set(need>0?Math.min(kb,need):0);
  };
  vv.addEventListener("resize",apply);vv.addEventListener("scroll",apply);
  document.addEventListener("focusin",e=>{if(sh.contains(e.target))setTimeout(apply,60)});
  document.addEventListener("focusout",()=>setTimeout(apply,120));
})();

/* Drag a sheet down to close it, like iOS: from the grabber or header anywhere, from the content when it is scrolled to the top. */
(function sheetDrag(){
  const sh=$("#sheet"),body=$("#sheetBody"),sc=$("#scrim");
  let y0=0,t0=0,dy=0,armed=false,dragging=false,fromHead=false,lastY=0,lastT=0,vel=0;
  sh.addEventListener("touchstart",e=>{
    if(!sheetIsOpen||sheetLocked||e.touches.length>1)return;
    const t=e.touches[0];y0=lastY=t.clientY;t0=lastT=performance.now();dy=0;vel=0;dragging=false;
    fromHead=!!e.target.closest(".grab,.snav,h3");
    armed=fromHead||body.scrollTop<=0;
  },{passive:true});
  sh.addEventListener("touchmove",e=>{
    if(!armed)return;
    const t=e.touches[0];dy=t.clientY-y0;
    const now=performance.now();vel=(t.clientY-lastY)/Math.max(1,now-lastT);lastY=t.clientY;lastT=now;
    if(!dragging){
      if(dy>8&&(fromHead||body.scrollTop<=0)){dragging=true;sh.style.transition="none";sc.style.transition="none";if(document.activeElement)document.activeElement.blur()}
      else if(dy<-4){armed=false;return}
      else return;
    }
    e.preventDefault();
    const d=Math.max(0,dy),h=sh.offsetHeight||1;
    sh.style.transform=`translateY(${d}px)`;sc.style.opacity=String(Math.max(0,1-d/h));
  },{passive:false});
  const end=()=>{
    if(!dragging){armed=false;return}
    dragging=false;armed=false;
    const h=sh.offsetHeight||1;
    if(dy>h*0.28||vel>0.55){closeSheet()}
    else{sh.style.transition="";sc.style.transition="";sh.style.transform="";sc.style.opacity=""}
  };
  sh.addEventListener("touchend",end);sh.addEventListener("touchcancel",end);
})();
