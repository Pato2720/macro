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
async function callModel(model,parts,signal){
  const r=await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`,{method:"POST",signal,
    headers:{"Content-Type":"application/json","x-goog-api-key":S.apiKey},
    body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}})});
  if(!r.ok)throw await apiError(r);
  const j=await r.json();
  const cand=j.candidates&&j.candidates[0];
  const text=((cand&&cand.content&&cand.content.parts)||[]).filter(p=>!p.thought).map(p=>p.text||"").join("");
  if(!text)throw Object.assign(new Error("vacío"),{kind:"empty"});
  return text;
}
async function gemini(parts,signal){
  if(!S.apiKey)throw Object.assign(new Error(""),{kind:"nokey"});
  let model=S.model||"gemini-flash-latest";
  try{return await callModel(model,parts,signal)}
  catch(e){
    if(e.name==="AbortError")throw e;
    if(e.kind!=="model"&&e.kind!=="limit"&&e.kind!=="server")throw e;
    // find another working model
    const list=await listModels(S.apiKey);
    const tries=list.filter(m=>m!==model).slice(0,4);
    let last=e;
    for(const m of tries){
      try{const out=await callModel(m,parts,signal);if(e.kind==="model"){S.model=m;saveSettings()}return out}
      catch(e2){if(e2.name==="AbortError")throw e2;last=e2;if(e2.kind==="key")throw e2}
    }
    throw last;
  }
}
const SCHEMA=`{"platillo":"nombre corto del platillo","items":[{"nombre":"alimento","porcion":"descripción de la porción, p. ej. 2 piezas o 1 taza","gramos":0,"kcal":0,"p":0,"c":0,"f":0}],"confianza":"alta|media|baja","nota":"una frase breve con supuestos importantes o vacía"}`;
function buildPrompt(kind,text,prev){
  let s=`Eres un nutriólogo experto en cocina mexicana y en tablas de composición de alimentos (SMAE y USDA). Responde en español. `;
  s+=kind==="photo"?`Analiza la foto de comida adjunta. Identifica cada alimento visible, estima la porción en gramos según el tamaño del plato y los utensilios, y calcula kcal, proteína (p), carbohidratos (c) y grasa (f) en gramos para esa porción. Considera aceite o grasa de cocción cuando sea evidente (frito, guisado). `
    :`El usuario describe lo que comió: "${text}". Desglosa cada alimento, asume porciones típicas en México si no las indica, y calcula kcal, proteína (p), carbohidratos (c) y grasa (f) en gramos. `;
  if(kind==="photo"&&text)s+=`El usuario agrega este contexto, que tiene prioridad sobre lo que veas: "${text}". `;
  if(prev)s+=`Esta es tu estimación previa, corrígela con el contexto: ${JSON.stringify(prev)}. `;
  s+=`Verifica que kcal sea aproximadamente 4*p + 4*c + 9*f. Si no hay comida, devuelve items vacío y explica en nota. Responde solo con JSON válido con esta forma exacta, números sin unidades: ${SCHEMA}`;
  return s;
}
function normalize(text){
  let res={};
  try{res=JSON.parse(text)}catch(e){const m=String(text).match(/\{[\s\S]*\}/);if(m){try{res=JSON.parse(m[0])}catch(e2){}}}
  if(Array.isArray(res))res=res[0]||{};
  const items=(Array.isArray(res.items)?res.items:[]).map(i=>({nombre:String(i.nombre||"Alimento"),porcion:String(i.porcion||""),gramos:num(i.gramos),kcal:r0(num(i.kcal)),p:Math.round(num(i.p)*10)/10,c:Math.round(num(i.c)*10)/10,f:Math.round(num(i.f)*10)/10}));
  return {name:String(res.platillo||items.map(i=>i.nombre).slice(0,2).join(" con ")||"Comida"),items,conf:res.confianza||"",note:res.nota||""};
}
function errorText(e){
  if(e.kind==="nokey")return "Falta tu clave de Gemini. Agrégala en Ajustes.";
  if(e.kind==="key")return "Gemini rechazó tu clave. Revísala en Ajustes.";
  if(e.kind==="limit")return "Llegaste al límite gratuito de Gemini por ahora. Espera un rato o captura a mano.";
  if(e.kind==="server")return "Gemini está saturado en este momento. Intenta de nuevo en un minuto.";
  if(e.kind==="empty")return "Gemini no devolvió respuesta. Intenta con otra foto.";
  if(!navigator.onLine)return "No hay internet. Puedes capturar a mano.";
  return "No pude analizar la comida. Intenta otra vez o captura a mano.";
}
async function analyze(kind,text){
  if(!S.apiKey){openSettings(true);return}
  R.loading=true;R.error="";renderReview();
  const ac=new AbortController();R.abort=ac;
  const prev=R.items.length?{platillo:R.name,items:R.items}:null;
  const parts=[{text:buildPrompt(R.b64?"photo":"text",text,prev)}];
  if(R.b64)parts.push({inlineData:{mimeType:"image/jpeg",data:R.b64}});
  try{
    const out=await gemini(parts,ac.signal);
    if(!R||R.abort!==ac)return;
    const n=normalize(out);
    if(!prev||!R.nameTouched)R.name=n.name;
    R.items=n.items;R.conf=n.conf;R.note=n.note;
    if(!n.items.length&&!n.note)R.error="No identifiqué alimentos. Intenta otra foto o captura a mano.";
  }catch(e){
    if(!R||R.abort!==ac||e.name==="AbortError")return;
    R.error=errorText(e);
  }
  R.loading=false;renderReview();
}
