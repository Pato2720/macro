async function exportBackup(){
  const all=await DB.all();
  const data={...fullPayload(all),exported:new Date().toISOString()};
  const name="masterfit-respaldo-"+keyOf(new Date()).slice(2)+".json";
  if(ANDROID&&FILES){
    // Android app: the system "save as" screen (Drive, Downloads…), then the copy is left alone
    try{const f=await FILES.crear({nombre:name});await FILES.escribir({uri:f.uri,texto:JSON.stringify(data)});FILES.soltar({uri:f.uri}).catch(()=>{});hap("ok");toast(`Respaldo guardado en ${f.lugar}`)}
    catch(e){if(!(e&&e.code==="CANCEL"))toast("No se pudo guardar el respaldo")}
    return;
  }
  const file=new File([JSON.stringify(data)],name,{type:"application/json"});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Respaldo de MasterFit"});return}}catch(e){if(e.name==="AbortError")return}
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
$("#importFile").onchange=async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  try{
    const data=JSON.parse(await f.text());
    if(!data||data.app!=="macros"||!data.days)throw 0;
    const n=await applyBackupData(data);
    closeSheet();render();toast(`Respaldo importado (${n} días)`);
  }catch(err){toast("Ese archivo no es un respaldo de MasterFit")}
};
