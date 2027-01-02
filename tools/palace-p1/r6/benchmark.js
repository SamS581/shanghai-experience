()=>{
 const {water,scene,camera,renderer:r,drawPose,stations}=pudongReview
 const gl=r.getContext(), ft=window.filterTrial
 const mirror=water.material.uniforms.mirrorSampler.value
 const records=[]
 const pixel=new Uint8Array(4)
 function read(){gl.readPixels(480,110,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)}
 const shots=[]
 for(const state of [0,1]){
  ft.select(state)
  const s=performance.now()
  const report=drawPose(...stations.reveal.slice(0,3),89,3,'night',39,4.2)
  read()
  shots.push({state,report,coldMs:performance.now()-s})
 }
 // The camera and native planar buffer now stay fixed. Use only real
 // water geometry and the same lights. Exclude the composer and city.
 const saved=scene.children.map(o=>[o,o.visible])
 const render=water.onBeforeRender
 const tex=r.properties.get(mirror).__webglTexture
 if(!tex||!mirror.generateMipmaps)throw Error('Reflection texture missing')
 function regen(){
  const was=gl.getParameter(gl.TEXTURE_BINDING_2D)
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.bindTexture(gl.TEXTURE_2D,was)
 }
 try{
  water.onBeforeRender=()=>{}
  for(const [o] of saved)if(o!==water&&!o.isLight)o.visible=false
  for(const state of [0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0]){
   ft.select(state)
   r.render(scene,camera);read()
   const t=performance.now()
   for(let k=0;k<3;k++){
    if(state)regen()
    r.render(scene,camera)
    read()
   }
   records.push({state,ms:(performance.now()-t)/3,rgba:[...pixel]})
  }
 }finally{
  water.onBeforeRender=render
  for(const [o,v] of saved)o.visible=v
 }
 return {records,shots,glError:gl.getError(),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight}
}
