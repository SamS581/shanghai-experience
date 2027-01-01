// Deliberately read-only: Three r188 keeps the original source through GLTFParser promises.
export async function auditSkylineBitmap({gltf,proxyTexture,materials,renderer}={}){
 const parser=gltf?.parser,source=proxyTexture?.source,image=source?.data;
 if(!parser||!source||!image) return {safeToClose:false,reason:'Missing exact parser/texture ownership'};
 const json=parser.json??{},textureDef=json.textures?.[3],imageDef=json.images?.[3];
 const exactSlot=textureDef?.source===3&&imageDef?.bufferView===3&&imageDef?.mimeType==='image/jpeg';
 const refs=[];
 const inspect=(label,t)=>{if(t?.isTexture&&(t.source===source||t.image===image))refs.push(label)};
 for(const [i,m] of (materials??[]).entries()){
  for(const [k,v] of Object.entries(m??{}))inspect('material:'+i+':'+k,v);
  for(const [k,u] of Object.entries(m?.uniforms??{}))inspect('uniform:'+i+':'+k,u?.value);
 }
 // Promise caches are stable in Three r188, but undocumented and not exclusively owned.
 const holds=[];
 for(const [label,p] of [['dependency:3',parser.cache?.get?.('texture:3')],['sourceCache:3',parser.sourceCache?.[3]],['textureCache:3:0',parser.textureCache?.['3:0']]]){
  if(!p)continue;
  try{const t=await p;if(t?.source===source||t?.image===image)holds.push(label)}catch{}
 }
 const contextLost=renderer?.getContext?.()?.isContextLost?.()??null;
 return {exactSlot,dimensions:[image.width??image.naturalWidth,image.height??image.naturalHeight],hasClose:typeof image.close==='function',materialBindings:refs,parserHoldPaths:holds,contextLost,safeToClose:false,reason:'Parser/Source and external closure ownership not exhaustively released; no close or cache eviction performed'};
}
