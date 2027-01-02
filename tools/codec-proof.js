import * as T from 'three';
import {getStaticLoaders} from './static-loaders.js';
import {EffectComposer,RenderPass,ToneMappingMode} from 'postprocessing';
import {N8AOPostPass} from 'n8ao';
(async()=>{
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false,preserveDrawingBuffer:true});renderer.setSize(256,256);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,10);camera.position.z=3;
 const loader=getStaticLoaders(renderer),same=loader===getStaticLoaders(renderer);
 const model=await loader.gltf.loadAsync('./assets/models/codec-proof.glb');
 scene.add(model.scene);
 const mesh=model.scene.getObjectByProperty('isMesh',true);
 if(mesh.geometry.attributes.position.count!==4||!mesh.material.map||!same)throw Error('codec payload invalid');
 renderer.render(scene,camera);
 const ctx=renderer.getContext(),pixels=new Uint8Array(256*256*4);ctx.readPixels(0,0,256,256,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels);
 let warm=0,green=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i]>pixels[i+1]*1.3&&pixels[i]>70)warm++;if(pixels[i+1]>pixels[i]*1.3&&pixels[i+1]>70)green++}
 if(warm<3000||green<3000)throw Error('visible checker colors absent');
 window.codecProof={same,revision:T.REVISION,extensions:model.parser.json.extensionsUsed,textureFormat:mesh.material.map.format,compressed:!!mesh.material.map.isCompressedTexture,vertices:mesh.geometry.attributes.position.count,warm,green,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,postprocessing:!!EffectComposer&&!!RenderPass&&ToneMappingMode.AGX!==undefined,n8ao:!!N8AOPostPass};
 // Keep framebuffer for screenshot; caller disposes only after no queued decode.
 window.finishCodecProof=()=>{loader.dispose();mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();renderer.dispose()};
})().catch(e=>{window.codecError=String(e);console.error(e)});
