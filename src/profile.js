/* ---------- profile, personalized goals and weight log ----------
   Energy: Mifflin-St Jeor resting energy × activity factor, adjusted for the goal.
   When "Sumar activas a la meta" is on, the base uses the sedentary factor (1.2) because the day's
   active calories are added on top; otherwise it uses the chosen activity level. */
const ACT=[
  ["sed","Sedentaria","Trabajo de escritorio y casi sin ejercicio",1.2,250],
  ["lig","Ligera","Ejercicio 1 a 3 días por semana",1.375,350],
  ["mod","Moderada","Ejercicio 3 a 5 días por semana",1.55,500],
  ["alt","Alta","Ejercicio intenso 6 a 7 días por semana",1.725,700],
  ["muy","Muy alta","Entrenas dos veces al día o tu trabajo es físico",1.9,900]];
const GOALS=[["perder","Perder grasa","Déficit moderado con proteína alta para cuidar tu músculo","flame"],
  ["mantener","Mantener mi peso","Comer lo mismo que gastas","target"],
  ["ganar","Ganar músculo","Un pequeño superávit con proteína alta","fuerza"]];
const RATES={perder:[["suave","Suave","Cerca de 0.25 kg por semana",-0.10],["medio","Moderado","Cerca de 0.5 kg por semana",-0.20],["rapido","Rápido","Cerca de 0.75 kg por semana",-0.25]],
  ganar:[["suave","Suave","Menos grasa ganada",0.05],["medio","Moderado","Más rápido, algo más de grasa",0.10]]};
const STYLES=[["bal","Balanceada","Reparto clásico de carbohidratos, proteína y grasa",0.28,0],
  ["pro","Alta en proteína","Más proteína para saciedad y músculo",0.27,0.3],
  ["low","Baja en carbohidratos","Más grasa y menos carbohidratos",0.40,0.1]];

function calcTargets(pr,addBurn){
  const w=num(pr.weight),h=num(pr.height),a=num(pr.age);if(!w||!h||!a)return null;
  const bmr=10*w+6.25*h-5*a+(pr.sex==="h"?5:-161);
  const act=ACT.find(x=>x[0]===pr.activity)||ACT[1];
  const factor=addBurn?1.2:act[3],tdee=bmr*factor;
  const rate=(RATES[pr.goal]||[]).find(r=>r[0]===pr.rate);const adj=pr.goal==="mantener"?0:(rate?rate[3]:0);
  let kcal=tdee*(1+adj);
  const floor=pr.sex==="h"?1500:1200;let floored=false;
  if(kcal<floor){kcal=floor;floored=true}
  kcal=Math.round(kcal/10)*10;
  const bmi=w/Math.pow(h/100,2),refW=bmi>30?27*Math.pow(h/100,2):w; // protein from a reference weight when BMI > 30
  const st=STYLES.find(x=>x[0]===pr.style)||STYLES[0];
  const pkg=(pr.goal==="perder"?2.0:pr.goal==="ganar"?1.8:1.6)+st[4];
  const p=Math.round(refW*pkg);
  let f=Math.round(Math.max(kcal*st[3]/9,0.6*w));
  let c=Math.round((kcal-p*4-f*9)/4);
  if(c<50){c=50;f=Math.max(Math.round(0.5*w),Math.round((kcal-p*4-c*4)/9))}
  return{kcal,p,c,f,move:act[4],bmr:Math.round(bmr),tdee:Math.round(tdee),factor,adj,floored,bmi:Math.round(bmi*10)/10,pkg};
}
function profileSummary(pr){
  if(!pr||!pr.done)return "Sin completar";
  const g=GOALS.find(x=>x[0]===pr.goal);
  return `${pr.sex==="h"?"Hombre":"Mujer"} · ${pr.age} años · ${pr.height} cm · ${fmtKg(pr.weight)} kg${g?" · "+g[1]:""}`;
}
function fmtKg(v){return (Math.round(num(v)*10)/10).toLocaleString("es-MX")}
function firstName(){return S.profile&&S.profile.name?String(S.profile.name).trim().split(/\s+/)[0]:""}

/* --- onboarding / edit profile (one sheet, several steps) --- */
let O=null;
function openOnboarding(edit){
  const pr=S.profile||{};
  O={name:pr.name||"",sex:pr.sex||"",age:pr.age||"",height:pr.height||"",weight:pr.weight||S.weight||"",activity:pr.activity||"lig",goal:pr.goal||"",rate:pr.rate||"medio",style:pr.style||"bal",edit:!!edit,step:edit?1:0};
  renderOnb();
}
const ONB_STEPS=6; // 0 welcome · 1 sex · 2 body · 3 activity · 4 goal · 5 style · 6 result
function onbDots(){return `<div class="dots">${[...Array(ONB_STEPS+1)].map((_,i)=>`<i class="${i===O.step?"on":i<O.step?"done":""}"></i>`).join("")}</div>`}
function optList(id,opts,sel,icons){
  return `<div class="opts" id="${id}">${opts.map(o=>`<button class="opt ${o[0]===sel?"on":""}" data-v="${o[0]}">${icons&&o[3]?`<span class="oi">${ic(o[3])}</span>`:""}<span class="ot"><b>${o[1]}</b>${o[2]?`<span>${o[2]}</span>`:""}</span><span class="ok-mark">${ic("check")}</span></button>`).join("")}</div>`;
}
function bindOpts(id,cb){const el=document.getElementById(id);if(!el)return;el.onclick=e=>{const b=e.target.closest(".opt");if(!b)return;[...el.children].forEach(x=>x.classList.toggle("on",x===b));cb(b.dataset.v)}}
function renderOnb(){
  const st=O.step;let body="",right="Siguiente",title="";
  if(st===0){
    body=`<div class="hero-big">${ic("rings")}</div><h3 style="text-align:center">Bienvenido a MasterFit</h3>
    <div class="muted" style="text-align:center;margin-bottom:18px">Te haré unas preguntas rápidas para calcular tus calorías y macros según tu cuerpo y lo que quieres lograr. Puedes cambiarlo cuando quieras.</div>
    <div class="sec">¿Cómo te llamas?</div><input class="field" id="oName" placeholder="Tu nombre (opcional)" value="${esc(O.name)}" autocomplete="off" autocorrect="off" enterkeyhint="next">`;
    if(ANDROID&&!O.edit)body+=`<button class="link" id="oRestore" style="display:block;margin:22px auto 0;font-size:15px">¿Ya usabas MasterFit? Recupera tu respaldo</button>`;
    right="Empezar";
  }else if(st===1){
    title="Sobre ti";body=`<h3>Sexo</h3><div class="muted" style="margin-bottom:12px">Se usa en la fórmula de gasto de energía en reposo.</div>${optList("oSex",[["m","Mujer",""],["h","Hombre",""]],O.sex)}`;
  }else if(st===2){
    title="Sobre ti";body=`<h3>Tus datos</h3><div class="muted" style="margin-bottom:12px">Con esto calculo cuánta energía gasta tu cuerpo.</div>
    <div class="list"><label class="row"><div class="main"><div class="t1">Edad</div></div><input class="inline" id="oAge" inputmode="numeric" value="${O.age}" placeholder="0"><span class="unit">años</span></label>
    <label class="row"><div class="main"><div class="t1">Estatura</div></div><input class="inline" id="oH" inputmode="numeric" value="${O.height}" placeholder="0"><span class="unit">cm</span></label>
    <label class="row"><div class="main"><div class="t1">Peso</div></div><input class="inline" id="oW" inputmode="decimal" value="${O.weight}" placeholder="0"><span class="unit">kg</span></label></div>`;
  }else if(st===3){
    title="Actividad";body=`<h3>¿Qué tan activa es tu semana?</h3><div class="muted" style="margin-bottom:12px">Sin contar caminar en casa o en el trabajo.</div>${optList("oAct",ACT,O.activity)}`;
  }else if(st===4){
    title="Objetivo";body=`<h3>¿Qué quieres lograr?</h3>${optList("oGoal",GOALS,O.goal,true)}
    ${RATES[O.goal]?`<div class="sec">Ritmo</div>${segHTML("oRate",RATES[O.goal].map(r=>[r[0],r[1]]),O.rate)}<div class="foot" id="oRateD" style="padding:8px 4px 0">${(RATES[O.goal].find(r=>r[0]===O.rate)||RATES[O.goal][0])[2]}</div>`:""}`;
  }else if(st===5){
    title="Alimentación";body=`<h3>Estilo de alimentación</h3><div class="muted" style="margin-bottom:12px">Cambia cómo se reparten las calorías entre los macros.</div>${optList("oStyle",STYLES,O.style)}`;
  }else{
    const t=calcTargets(O,S.addBurn);title="Tus metas";right=O.edit?"Guardar":"Listo";
    const act=ACT.find(x=>x[0]===O.activity);const rate=(RATES[O.goal]||[]).find(r=>r[0]===O.rate);
    body=`<h3>${O.name?esc(String(O.name).split(/\s+/)[0])+", estas":"Estas"} son tus metas</h3>
    <div class="card result"><div class="big">${fmt(t.kcal)}<small> kcal al día</small></div>
      <div class="mg"><div><b style="color:var(--green)">${t.p} g</b><span>Proteína</span></div><div><b style="color:var(--orange)">${t.c} g</b><span>Carbohidratos</span></div><div><b style="color:var(--purple)">${t.f} g</b><span>Grasa</span></div><div><b style="color:var(--cyan)">${t.move}</b><span>Activas</span></div></div></div>
    <div class="sec">Cómo lo calculé</div>
    <div class="note" style="line-height:1.55">Tu cuerpo gasta unas <b>${fmt(t.bmr)} kcal</b> en reposo (fórmula de Mifflin-St Jeor).
    ${S.addBurn?`Como sumas tus calorías activas a la meta, tomo una base de poca actividad (<b>${fmt(t.tdee)} kcal</b>) y cada día se agrega lo que quemes.`:`Con actividad ${act?act[1].toLowerCase():""}, tu gasto diario es de unas <b>${fmt(t.tdee)} kcal</b>.`}
    ${O.goal==="mantener"?"Para mantener tu peso, comes lo mismo que gastas.":`Para ${O.goal==="perder"?"perder grasa":"ganar músculo"} a ritmo ${rate?rate[1].toLowerCase():""}, ajusté ${Math.round(Math.abs(t.adj)*100)}% ${t.adj<0?"menos":"más"}.`}
    La proteína es de ${t.pkg.toFixed(1)} g por kg${t.bmi>30?" de un peso de referencia":""}, y el resto se reparte según tu estilo.</div>
    ${t.floored?`<div class="note"><b>Ajusté la meta al mínimo recomendado</b> (${fmt(t.kcal)} kcal). Comer menos que eso por tiempo prolongado no es recomendable sin supervisión.</div>`:""}
    <div class="foot" style="padding:4px 4px 0">Son estimaciones de referencia. Puedes ajustar cada número en Ajustes. Si tienes alguna condición médica o estás embarazada, consulta tus metas con tu médico o nutriólogo.</div>`;
  }
  // the first-time welcome cannot be dismissed; editing the profile later can be cancelled
  const first=!O.edit,atStart=st===0||(O.edit&&st===1);
  openSheet(`${onbDots()}${body}`,{title,locked:first,left:atStart?(O.edit?"Cancelar":""):"Atrás",right,onLeft:()=>{
      if(atStart){if(O.edit)closeSheet();return}
      O.step--;renderOnb()},onRight:onbNext});
  const nm=document.getElementById("oName");if(nm)nm.oninput=e=>{O.name=e.target.value};
  const orr=document.getElementById("oRestore");if(orr)orr.onclick=async()=>{
    try{const r=await restoreFromPicker();if(r){if(S.profile&&S.profile.done)afterRestore(r);else toast(`Restaurados ${r.n} días. Termina tu perfil para seguir`)}}
    catch(e){toast("Ese archivo no es un respaldo de MasterFit")}};
  bindOpts("oSex",v=>{O.sex=v});
  bindOpts("oAct",v=>{O.activity=v;setTimeout(onbNext,180)});
  bindOpts("oGoal",v=>{O.goal=v;if(!RATES[v]){setTimeout(onbNext,180)}else{if(!(RATES[v].find(r=>r[0]===O.rate)))O.rate="medio";renderOnb()}});
  bindSeg("oRate",v=>{O.rate=v;const d=document.getElementById("oRateD");if(d)d.textContent=RATES[O.goal].find(r=>r[0]===v)[2]});
  bindOpts("oStyle",v=>{O.style=v;setTimeout(onbNext,180)});
  ["oAge","oH","oW"].forEach(id=>{const el=document.getElementById(id);if(el){el.oninput=()=>{O.age=num($("#oAge").value)||"";O.height=num($("#oH").value)||"";O.weight=num($("#oW").value)||""};el.onfocus=()=>el.select()}});
}
function onbNext(){
  const st=O.step;
  if(st===1&&!O.sex){toast("Elige una opción");return}
  if(st===2){
    const a=num(O.age),h=num(O.height),w=num(O.weight);
    if(a<14||a>100){toast("Revisa tu edad");return}
    if(h<120||h>230){toast("Revisa tu estatura en centímetros");return}
    if(w<30||w>300){toast("Revisa tu peso en kilos");return}
  }
  if(st===4&&!O.goal){toast("Elige un objetivo");return}
  if(st<ONB_STEPS){O.step++;renderOnb();return}
  // save
  const t=calcTargets(O,S.addBurn);
  const prev=S.profile||{};
  S.profile={name:String(O.name||"").trim(),sex:O.sex,age:num(O.age),height:num(O.height),weight:num(O.weight),activity:O.activity,goal:O.goal,rate:O.rate,style:O.style,done:true,calcWeight:num(O.weight),updated:Date.now()};
  S.goals={kcal:t.kcal,p:t.p,c:t.c,f:t.f,move:t.move};S.weight=num(O.weight);
  logWeight(num(O.weight),true);
  saveSettings();markSettingsDirty();
  const wasEdit=O.edit;closeSheet();document.documentElement.classList.remove("firstrun");render();toast(wasEdit?"Metas actualizadas":`Listo${firstName()?", "+firstName():""}. Tus metas están listas`);
  if(!wasEdit||!prev.done)afterOnboarding();
}
function afterOnboarding(){if(!S.apiKey)setTimeout(()=>openKeySheet(true),450)}

/* --- weight log --- */
function logWeight(kg,silent,day){
  if(!kg)return;const d=day||keyOf(new Date()).slice(2);
  S.weights=(S.weights||[]).filter(x=>x.d!==d);S.weights.push({d,kg:Math.round(kg*10)/10});S.weights.sort((a,b)=>a.d.localeCompare(b.d));
  if(S.weights.length>400)S.weights=S.weights.slice(-400);
  if(!silent){saveSettings();markSettingsDirty()}
}
function openWeightSheet(edit,back){
  const today=keyOf(new Date()).slice(2),last=(S.weights||[]).slice(-1)[0];
  const day=edit?edit.d:today,isToday=day===today;
  openSheet(`${edit?"":`<div class="muted" style="margin:4px 2px 12px">${last?`Último registro: <b style="color:var(--text)">${fmtKg(last.kg)} kg</b> (${esc(dayLabel(dateOfKey("d-"+last.d),false))}).`:"Registra tu peso para ver tu tendencia."} Para comparar mejor, pésate a la misma hora, de preferencia en la mañana.</div>`}
  <input class="field num" id="wKg" inputmode="decimal" placeholder="Peso en kg" value="${edit?edit.kg:last?last.kg:(S.weight||"")}">
  <label class="row field-row" style="margin-top:10px"><div class="main"><div class="t1">Fecha</div></div><input type="date" class="inline date" id="wDay" value="${day}" max="${today}"></label>
  ${edit?`<button class="btn gray danger" id="wDel" style="margin-top:14px;width:100%">${ic("trash")}Borrar registro</button>`:""}`,
  {title:edit?"Editar peso":"Registrar peso",right:"Guardar",onLeft:back?()=>openWeightHistory():undefined,onRight:()=>{
    const kg=num($("#wKg").value);if(kg<30||kg>300){toast("Revisa el peso en kilos");return}
    const d=($("#wDay").value||today);if(d>today){toast("La fecha no puede ser futura");return}
    if(edit&&edit.d!==d)S.weights=S.weights.filter(x=>x.d!==edit.d);
    logWeight(kg,false,d);
    const newest=S.weights.slice(-1)[0];S.weight=newest.kg;
    const pr=S.profile;
    if(pr&&pr.done&&newest.d===d){pr.weight=newest.kg;saveSettings();
      if(Math.abs(newest.kg-num(pr.calcWeight||pr.weight))>=1){offerRecalc();return}}
    saveSettings();
    if(back){openWeightHistory();toast("Peso guardado");return}
    closeSheet();render();toast("Peso guardado");
  }});
  const del=$("#wDel");if(del)del.onclick=()=>{S.weights=S.weights.filter(x=>x.d!==edit.d);const n=S.weights.slice(-1)[0];if(n){S.weight=n.kg;if(S.profile)S.profile.weight=n.kg}
    saveSettings();markSettingsDirty();openWeightHistory();toast("Registro borrado")};
  if(!edit)setTimeout(()=>{const t=$("#wKg");if(t){t.focus();t.select()}},300);
}
/* weight history: chart with its own range + every entry, newest first */
let wRange=90;
function openWeightHistory(){
  const ws=S.weights||[],today=startOfDay(new Date());
  const first=ws.length?dateOfKey("d-"+ws[0].d):today;
  const span=wRange==="all"?Math.max(7,Math.round((today-first)/864e5)+1):wRange;
  const from=addDays(today,-span+1),fk=keyOf(from).slice(2),inR=ws.filter(w=>w.d>=fk);
  const kgs=inR.map(w=>w.kg),last=ws.slice(-1)[0];
  const stat=(l,v)=>`<div><div class="k">${l}</div><div class="v">${v}</div></div>`;
  const base=ws.filter(w=>w.d<fk).slice(-1)[0]||inR[0],chg=last&&base?Math.round((last.kg-base.kg)*10)/10:0;
  const rows=ws.slice().reverse().map((w,i,a)=>{const prev=a[i+1],dd=prev?Math.round((w.kg-prev.kg)*10)/10:null;
    return `<button class="row" data-wd="${w.d}"><div class="main"><div class="t1">${esc(dayLabel(dateOfKey("d-"+w.d),true))}</div></div>
    <div class="side num">${dd===null||dd===0?"":`<span style="color:${dd<0?"var(--green)":"var(--orange)"}">${dd>0?"+":"−"}${fmtKg(Math.abs(dd))}</span> · `}<b style="color:var(--text)">${fmtKg(w.kg)} kg</b></div>${ic("chevR","chev")}</button>`}).join("");
  openSheet(`${segHTML("wSeg",[[30,"30 días"],[90,"3 meses"],[365,"1 año"],["all","Todo"]],wRange,"margin:2px 0 14px")}
  ${ws.length?`<div class="card trend" style="margin-bottom:14px"><div class="k" style="color:var(--orange)">Peso actual</div><div class="avg">${fmtKg(last.kg)}<small>kg</small></div>
  ${weightChart(ws,from,today,150,false)}
  <div class="wstats">${stat("Cambio",inR.length?`${chg>0?"+":chg<0?"−":""}${fmtKg(Math.abs(chg))} kg`:"—")}${stat("Mínimo",kgs.length?fmtKg(Math.min(...kgs))+" kg":"—")}${stat("Máximo",kgs.length?fmtKg(Math.max(...kgs))+" kg":"—")}</div></div>
  <div class="h2">Registros<span class="muted" style="font-size:13px;font-weight:500">${ws.length}</span></div><div class="list">${rows}</div>`
  :`<div class="card empty"><div class="hero orange">${ic("scale")}</div><div class="t">Sin registros</div><div class="d">Agrega tu peso para empezar tu historial.</div></div>`}`,
  {title:"Historial de peso",left:"Cerrar",right:"Agregar",onRight:()=>openWeightSheet(null,true)});
  bindSeg("wSeg",v=>{wRange=v==="all"?"all":Number(v);const y=$("#sheetBody").scrollTop;openWeightHistory();$("#sheetBody").scrollTop=y});
  document.querySelectorAll("[data-wd]").forEach(b=>b.onclick=()=>openWeightSheet(ws.find(w=>w.d===b.dataset.wd),true));
}
/* line chart for weight on a real time axis, same look as the other trend charts */
function weightChart(ws,from,to,H,weekAxis){
  const fk=keyOf(from).slice(2),tk=keyOf(to).slice(2);
  const pts=ws.filter(w=>w.d>=fk&&w.d<=tk),before=ws.filter(w=>w.d<fk).slice(-1)[0];
  const n=Math.round((startOfDay(to)-startOfDay(from))/864e5)+1;
  const axis=weekAxis?`<div class="axis" style="--n:${n}">${[...Array(n)].map((_,i)=>`<span>${addDays(from,i).toLocaleDateString("es-MX",{weekday:"narrow"}).toUpperCase()}</span>`).join("")}</div>`
    :`<div class="axis ends"><span>${from.toLocaleDateString("es-MX",{day:"numeric",month:"short",...(n>200?{year:"2-digit"}:{})})}</span><span>Hoy</span></div>`;
  if(!pts.length&&!before)return `<div class="wchart" style="height:${H}px"><svg class="chart" viewBox="0 0 300 ${H}" preserveAspectRatio="none" style="height:${H}px"></svg></div>${axis}`;
  const W=300,padY=10,x=d=>((Math.round((dateOfKey("d-"+d)-startOfDay(from))/864e5)+0.5)/n)*W;
  const line=[...(before?[{d:fk,kg:before.kg,ghost:true}]:[]),...pts];
  const ks=line.map(p=>p.kg),lo=Math.min(...ks)-0.6,hi=Math.max(...ks)+0.6;
  const y=kg=>padY+(1-(kg-lo)/(hi-lo))*(H-padY*2);
  const xy=line.map(p=>[p.ghost?0:x(p.d),y(p.kg)]);
  if(xy.length===1)xy.unshift([0,xy[0][1]]);
  const col=css("--orange"),path=xy.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const area=`${path} L${xy[xy.length-1][0].toFixed(1)} ${H} L${xy[0][0].toFixed(1)} ${H} Z`;
  const gid="wg"+H;
  return `<div class="wchart" style="height:${H}px"><svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <path d="${area}" fill="url(#${gid})"/><path d="${path}" fill="none" stroke="${col}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>
    ${pts.length<=40?pts.map(p=>`<i class="wdot" style="left:calc((100% - var(--wg)) * ${(x(p.d)/W).toFixed(4)});top:${y(p.kg).toFixed(1)}px"></i>`).join(""):""}
    <span class="wlab hi" style="top:${(y(Math.max(...ks))-7).toFixed(1)}px">${fmtKg(Math.max(...ks))}</span>${Math.max(...ks)!==Math.min(...ks)?`<span class="wlab lo" style="top:${(y(Math.min(...ks))-7).toFixed(1)}px">${fmtKg(Math.min(...ks))}</span>`:""}</div>${axis}`;
}
function offerRecalc(){
  const t=calcTargets(S.profile,S.addBurn),g=S.goals;
  openSheet(`<h3 style="margin-top:2px">¿Actualizar tus metas?</h3>
  <div class="muted" style="margin-bottom:12px">Tu peso cambió desde que se calcularon tus metas. Con tu peso actual quedarían así:</div>
  <div class="list">${[["Calorías","kcal",g.kcal,t.kcal],["Proteína","p",g.p,t.p],["Carbohidratos","c",g.c,t.c],["Grasa","f",g.f,t.f]].map(([n,k,a,b])=>`<div class="row"><div class="main"><div class="t1">${n}</div></div><div class="side num">${fmt(a)} → <b style="color:var(--text)">${fmt(b)}</b> ${k==="kcal"?"kcal":"g"}</div></div>`).join("")}</div>
  <div class="btns"><button class="btn gray" id="rcNo">Ahora no</button><button class="btn blue" id="rcYes">Actualizar</button></div>`);
  $("#rcNo").onclick=()=>{closeSheet();render();toast("Peso guardado")};
  $("#rcYes").onclick=()=>{S.goals={kcal:t.kcal,p:t.p,c:t.c,f:t.f,move:S.goals.move||t.move};S.profile.calcWeight=S.profile.weight;saveSettings();markSettingsDirty();closeSheet();render();toast("Metas actualizadas")};
}
