/* ---------- Gemini ---------- */
function modelScore(name){
  // prefer stable Flash, then Flash-Lite; newest version first
  const n=name.toLowerCase();
  let s=0;
  if(/flash/.test(n))s+=100;
  if(/lite/.test(n))s-=30;
  if(/preview|exp/.test(n))s-=15;
  if(/latest/.test(n))s+=5;
  const v=n.match(/gemini-(\d+(?:\.\d+)?)/);if(v)s+=parseFloat(v[1])*4;
  return s;
}
async function listModels(key){
  const r=await fetch(API+"/models?pageSize=200",{headers:{"x-goog-api-key":key}});
  if(!r.ok)throw await apiError(r);
  const j=await r.json();
  return (j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes("generateContent"))
    .map(m=>m.name.replace(/^models\//,""))
    .filter(n=>/^gemini/.test(n)&&/flash/.test(n)&&!/image|tts|audio|live|embed|robotics|computer|thinking|native/.test(n))
    .sort((a,b)=>modelScore(b)-modelScore(a));
}
async function apiError(r){
  let msg="";try{const j=await r.json();msg=(j.error&&j.error.message)||""}catch(e){}
  const err=new Error(msg);err.status=r.status;
  if(r.status===400&&/api key/i.test(msg))err.kind="key";
  else if(r.status===401||r.status===403)err.kind="key";
  else if(r.status===429)err.kind="limit";
  else if(r.status===404||(r.status===400&&/model/i.test(msg)))err.kind="model";
  else if(r.status>=500)err.kind="server";
  return err;
}
/* the newer Flash models "think" before answering (medium/high by default), which is what made a photo take minutes.
   A food estimate needs little reasoning, so ask for low thinking: thinkingLevel on Gemini 3 and later, thinkingBudget 0 on 2.5. */
function thinkCfg(model){
  if((S.noThink||{})[model])return null;
  if(/gemini-2\.5/.test(model))return {thinkingBudget:0};
  if(/gemini-(1|2\.0)/.test(model))return null;
  return {thinkingLevel:"low"};
}
const AI_TIMEOUT=45000;
async function callModel(model,parts,signal){
  const tc=thinkCfg(model);
  const gen={temperature:0.2,responseMimeType:"application/json"};if(tc)gen.thinkingConfig=tc;
  // each attempt gets its own time limit, so a saturated model is skipped instead of waiting minutes
  const ac=new AbortController(),onAbort=()=>ac.abort();signal&&signal.addEventListener("abort",onAbort);
  let timedOut=false;const t=setTimeout(()=>{timedOut=true;ac.abort()},AI_TIMEOUT);
  let r;
  try{
    r=await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`,{method:"POST",signal:ac.signal,
      headers:{"Content-Type":"application/json","x-goog-api-key":S.apiKey},
      body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:gen})});
    if(!r.ok){
      const err=await apiError(r);
      // a model that does not accept this thinking setting: remember it and ask again without it
      if(tc&&r.status===400&&/think/i.test(err.message||"")){S.noThink=Object.assign({},S.noThink,{[model]:true});saveSettings();clearTimeout(t);signal&&signal.removeEventListener("abort",onAbort);return callModel(model,parts,signal)}
      throw err;
    }
    const j=await r.json();
    const cand=j.candidates&&j.candidates[0];
    const text=((cand&&cand.content&&cand.content.parts)||[]).filter(p=>!p.thought).map(p=>p.text||"").join("");
    if(!text)throw Object.assign(new Error("vacío"),{kind:"empty"});
    return text;
  }catch(e){
    if(timedOut&&!(signal&&signal.aborted))throw Object.assign(new Error("lento"),{kind:"slow"});
    throw e;
  }finally{clearTimeout(t);signal&&signal.removeEventListener("abort",onAbort)}
}
/* Which model to ask, and how not to wait for a slow one:
   - the model that answered fastest recently is asked first (remembered for 6 hours);
   - if it has not answered after 12 s, a backup model is asked in parallel and the first answer wins
     (the other request is cancelled), instead of waiting the full 45 s before trying another;
   - an error (model gone, limit reached, server busy) moves on to the next model at once. */
const HEDGE_MS=12000,FAST_MEMO=6*3600e3;
function preferredModel(){const f=S.fast;if(f&&f.model&&f.until>Date.now())return f.model;return S.model||"gemini-flash-latest"}
async function backupModels(exclude){
  const list=await listModels(S.apiKey);
  return [...list.filter(m=>/lite/.test(m)),...list.filter(m=>!/lite/.test(m))].filter(m=>!exclude.has(m));
}
async function gemini(parts,signal,onStatus){
  if(!S.apiKey)throw Object.assign(new Error(""),{kind:"nokey"});
  const primary=preferredModel(),lanes=[];let hedge=0,primaryErr=null;
  const result=await new Promise((resolve,reject)=>{
    let done=false,pending=0,lastErr=null,backups=null;const started=new Set();
    const finish=(fn,v)=>{if(done)return;done=true;fn(v)};
    const launch=m=>{
      started.add(m);pending++;
      const ac=new AbortController(),on=()=>ac.abort();signal&&signal.addEventListener("abort",on);lanes.push(ac);
      callModel(m,parts,ac.signal).then(text=>finish(resolve,{m,text}),e=>{
        pending--;if(done)return;
        if(signal&&signal.aborted)return finish(reject,e);
        if(e.kind==="key"||e.kind==="nokey")return finish(reject,e);
        if(m===primary)primaryErr=e;
        lastErr=e;next(e.kind==="slow"?"Gemini va lento, probando otro modelo…":"Probando otro modelo…");
      }).finally(()=>signal&&signal.removeEventListener("abort",on));
    };
    const next=async msg=>{
      if(done)return;
      if(!backups){try{backups=await backupModels(new Set([primary]))}catch(e){backups=[]}}
      if(done)return;
      const m=backups.find(x=>!started.has(x));
      if(m&&started.size<4){onStatus&&onStatus(msg);launch(m)}
      else if(pending<=0)finish(reject,lastErr||new Error("sin modelos"));
    };
    launch(primary);
    hedge=setTimeout(()=>next("Gemini va lento, preguntando también a otro modelo…"),HEDGE_MS);
  }).finally(()=>{clearTimeout(hedge);lanes.forEach(ac=>ac.abort())}); // cancel whichever request lost
  // remember who answered: a model that no longer exists is replaced for good, a slow one is skipped for a while
  if(result.m!==primary){
    if(primaryErr&&primaryErr.kind==="model"&&primary===(S.model||"gemini-flash-latest"))S.model=result.m;
    S.fast={model:result.m,until:Date.now()+FAST_MEMO};saveSettings();
  }
  return result.text;
}
const SCHEMA=`{"platillo":"nombre corto del platillo","fraccion":1,"items":[{"nombre":"alimento","porcion":"descripción de la porción, p. ej. 2 piezas o 1 taza","porciones":1,"fijo":false,"gramos":0,"kcal":0,"p":0,"c":0,"f":0}],"confianza":"alta|media|baja","nota":"una frase breve con supuestos importantes o vacía"}`;
function buildPrompt(kind,text,prev){
  let s=`Eres un nutriólogo experto en cocina mexicana y en tablas de composición de alimentos (SMAE y USDA). Responde en español. `;
  s+=kind==="photo"?`Analiza la foto de comida adjunta. Identifica cada alimento visible, estima la porción en gramos según el tamaño del plato y los utensilios, y calcula kcal, proteína (p), carbohidratos (c) y grasa (f) en gramos para esa porción. Considera aceite o grasa de cocción cuando sea evidente (frito, guisado). `
    :`El usuario describe lo que comió: "${text}". Desglosa cada alimento, asume porciones típicas en México si no las indica, y calcula kcal, proteína (p), carbohidratos (c) y grasa (f) en gramos. `;
  if(kind==="photo"&&text)s+=`El usuario agrega este contexto, que tiene prioridad sobre lo que veas: "${text}". `;
  if(prev)s+=`Esta es tu estimación previa, corrígela con el contexto: ${JSON.stringify(prev)}. `;
  s+=`En cada alimento, "porciones" es cuántas unidades o porciones hay (3 tacos → 3, media tortilla → 0.5, una taza → 1) y gramos, kcal, p, c y f son el total de esas porciones. Si el usuario dice que solo comió una parte del platillo (la mitad, media porción, un tercio, casi todo), pon esa fracción en "fraccion" (0.5, 0.33, 0.75) y deja los alimentos con la cantidad completa servida, sin reducirlos; si no lo dice, fraccion es 1. Marca "fijo": true en lo que no aumentaría ni disminuiría si se sirviera más o menos del platillo, por ejemplo el aceite o la grasa de cocción, una bebida o un postre aparte, una salsa, aderezo o azúcar que se agrega al gusto, o una cantidad exacta que el usuario indicó; lo demás va en false. `;
  s+=`Verifica que kcal sea aproximadamente 4*p + 4*c + 9*f. Si no hay comida, devuelve items vacío y explica en nota. Responde solo con JSON válido con esta forma exacta, números sin unidades: ${SCHEMA}`;
  return s;
}
function normalize(text){
  let res={};
  try{res=JSON.parse(text)}catch(e){const m=String(text).match(/\{[\s\S]*\}/);if(m){try{res=JSON.parse(m[0])}catch(e2){}}}
  if(Array.isArray(res))res=res[0]||{};
  const items=(Array.isArray(res.items)?res.items:[]).map(i=>({nombre:String(i.nombre||"Alimento"),porcion:String(i.porcion||""),q:(q=>q>=.1&&q<=50?Math.round(q*100)/100:1)(num(i.porciones)||1),fijo:i.fijo===true||i.fijo==='true',gramos:num(i.gramos),kcal:r0(num(i.kcal)),p:Math.round(num(i.p)*10)/10,c:Math.round(num(i.c)*10)/10,f:Math.round(num(i.f)*10)/10})).map(i=>({...i,q0:i.q}));
  const fr=num(res.fraccion);
  return {mult:fr>=.1&&fr<=10?Math.round(fr*100)/100:1,name:String(res.platillo||items.map(i=>i.nombre).slice(0,2).join(" con ")||"Comida"),items,conf:res.confianza||"",note:res.nota||""};
}
function errorText(e){
  if(e.kind==="nokey")return "Falta tu clave de Gemini. Agrégala en Ajustes.";
  if(e.kind==="key")return "Gemini rechazó tu clave. Revísala en Ajustes.";
  if(e.kind==="limit")return "Llegaste al límite gratuito de Gemini por ahora. Espera un rato o captura a mano.";
  if(e.kind==="server")return "Gemini está saturado en este momento. Intenta de nuevo en un minuto.";
  if(e.kind==="empty")return "Gemini no devolvió respuesta. Intenta con otra foto.";
  if(e.kind==="slow")return "Gemini tardó demasiado en responder. Intenta de nuevo en un momento.";
  if(!navigator.onLine)return "No hay internet. Puedes capturar a mano.";
  return "No pude analizar la comida. Intenta otra vez o captura a mano.";
}
async function analyze(kind,text){
  if(!S.apiKey){openSettings(true);return}
  const rr=R;if(!rr)return;           // the review this answer belongs to, even if its sheet gets closed meanwhile
  const shown=()=>R===rr;
  rr.loading=true;rr.error="";if(shown())renderReview();
  const ac=new AbortController();rr.abort=ac;
  const prev=rr.items.length?{platillo:rr.name,fraccion:1,items:rr.items.map(i=>({nombre:i.nombre,porcion:i.porcion,porciones:Math.round((num(i.q)||1)*100)/100,fijo:!!i.fijo,gramos:num(i.gramos),kcal:num(i.kcal),p:num(i.p),c:num(i.c),f:num(i.f)}))}:null;
  const parts=[{text:buildPrompt(rr.b64?"photo":"text",text,prev)}];
  if(rr.b64)parts.push({inlineData:{mimeType:"image/jpeg",data:rr.b64}});
  const t0=Date.now();rr.status="";rr.t0=t0;
  const tick=setInterval(()=>{if(rr.abort!==ac){clearInterval(tick);return}const el=document.getElementById("aiSecs");if(el&&shown())el.textContent=Math.round((Date.now()-t0)/1000)+" s"},1000);
  try{
    const out=await gemini(parts,ac.signal,msg=>{rr.status=msg;const el=document.getElementById("aiStatus");if(el&&shown())el.textContent=msg});
    if(rr.abort!==ac)return;
    const n=normalize(out);
    if(!prev||!rr.nameTouched)rr.name=n.name;
    rr.items=n.items;rr.plate=n.mult!==1?Math.round((prev?(rr.plate||1):1)*n.mult*100)/100:(prev?(rr.plate||1):1);if(n.mult!==1)rr.items.forEach(it=>{if(!it.fijo)scaleItem(it,n.mult)});rr.conf=n.conf;rr.note=n.note;
    if(!n.items.length&&!n.note)rr.error="No identifiqué alimentos. Intenta otra foto o captura a mano.";
  }catch(e){
    if(rr.abort!==ac||e.name==="AbortError")return;
    rr.error=errorText(e);
  }
  clearInterval(tick);
  rr.loading=false;
  if(!shown()){
    // finished while closed: it waits as a draft under +
    if(DRAFT&&DRAFT.kind==="review"&&DRAFT.r===rr){hap("ok");renderDraftBar();toast(rr.error?"No se pudo analizar. Toca + para verlo":"Tu comida ya está analizada. Toca + para revisarla")}
    return;
  }
  // if you are typing a hint when the answer arrives, wait until you leave the field so the keyboard does not close on you
  const h=document.getElementById("rHint");
  if(h&&document.activeElement===h){rr.pendingRender=true;$("#snR").disabled=!rr.items.length;return}
  renderReview();
}
