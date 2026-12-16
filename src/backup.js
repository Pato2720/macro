async function exportBackup(){
  const all=await DB.all();
  const data={app:"macros",version:2,exported:new Date().toISOString(),goals:S.goals,profile:S.profile,weights:S.weights,days:{}};
  Object.keys(all).forEach(k=>{if(k.startsWith("d-"))data.days[k]=all[k]});
  const name="masterfit-respaldo-"+keyOf(new Date()).slice(2)+".json";
  const file=new File([JSON.stringify(data)],name,{type:"application/json"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Respaldo de MasterFit"});return}}catch(e){if(e.name==="AbortError")return}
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
      await DB.set(k,mergeDay(await DB.get(k),v));markDirty(k);n++;
    }
    if(data.goals){S.goals={...DEFAULT_GOALS,...data.goals};await saveSettings();markSettingsDirty()}
    S.week={};closeSheet();await loadDay();toast(`Respaldo importado (${n} días)`);
  }catch(err){toast("Ese archivo no es un respaldo de MasterFit")}
};
