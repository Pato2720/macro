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
  bindOpts("oSex",v=>{O.sex=v;setTimeout(onbNext,180)});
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
function logWeight(kg,silent){
  if(!kg)return;const d=keyOf(new Date()).slice(2);
  S.weights=(S.weights||[]).filter(x=>x.d!==d);S.weights.push({d,kg:Math.round(kg*10)/10});S.weights.sort((a,b)=>a.d.localeCompare(b.d));
  if(S.weights.length>400)S.weights=S.weights.slice(-400);
  if(!silent){saveSettings();markSettingsDirty()}
}
function openWeightSheet(){
  const last=(S.weights||[]).slice(-1)[0];
  openSheet(`<div class="muted" style="margin:4px 2px 12px">${last?`Último registro: <b style="color:var(--text)">${fmtKg(last.kg)} kg</b> (${esc(dayLabel(dateOfKey("d-"+last.d),false))}).`:"Registra tu peso para ver tu tendencia."} Para comparar mejor, pésate a la misma hora, de preferencia en la mañana.</div>
  <input class="field num" id="wKg" inputmode="decimal" placeholder="Peso en kg" value="${last?last.kg:(S.weight||"")}">`,
  {title:"Registrar peso",right:"Guardar",onRight:()=>{
    const kg=num($("#wKg").value);if(kg<30||kg>300){toast("Revisa el peso en kilos");return}
    logWeight(kg);S.weight=kg;
    const pr=S.profile;
    if(pr&&pr.done){pr.weight=kg;saveSettings();
      if(Math.abs(kg-num(pr.calcWeight||pr.weight))>=1){offerRecalc();return}}
    closeSheet();render();toast("Peso guardado");
  }});
  setTimeout(()=>{const t=$("#wKg");if(t){t.focus();t.select()}},300);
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
