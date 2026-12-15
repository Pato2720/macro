async function exportBackup(){
  const all=await DB.all();
  const data={app:"macros",version:1,exported:new Date().toISOString(),goals:S.goals,days:{}};
  Object.keys(all).forEach(k=>{if(k.startsWith("d-"))data.days[k]=all[k]});
  const name="macros-respaldo-"+keyOf(new Date()).slice(2)+".json";
  const file=new File([JSON.stringify(data)],name,{type:"application/json"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Respaldo de Macros"});return}}catch(e){if(e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
$("#importFile").onchange=async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  try{
    const data=JSON.parse(await f.text());
    if(!data||data.app!=="macros"||!data.days)throw 0;
    let n=0;
    for(const [k,v] of Object.entries(data.days)){
      if(!/^d-\d{4}-\d{2}-\d{2}$/.test(k)||!v)continue;
      const cur=await DB.get(k)||{};const ids=new Set((cur.entries||[]).map(x=>x.id));const wids=new Set((cur.workouts||[]).map(x=>x.id));
      const merged={...v,...cur,entries:[...(cur.entries||[]),...(v.entries||[]).filter(x=>!ids.has(x.id))],workouts:[...(cur.workouts||[]),...(v.workouts||[]).filter(x=>!wids.has(x.id))]};
      if(!cur.burn&&v.burn)merged.burn=v.burn;
      await DB.set(k,merged);n++;
    }
    if(data.goals){S.goals={...DEFAULT_GOALS,...data.goals};await saveSettings()}
    S.week={};closeSheet();await loadDay();toast(`Respaldo importado (${n} días)`);
  }catch(err){toast("Ese archivo no es un respaldo de Macros")}
};
