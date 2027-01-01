import * as T from 'three';
import manifest from './reference/texture-source-sharing-v1-verified.json' with {type:'json'};
import {createImmutableTexturePool,verifyTextureAssets,gpuTextureKey} from './texture-source-sharing.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(renderer.domElement);
const base=location.href,paths=['private-assets/f03-textures/granite_tile_04_neutral.webp','private-assets/heritage-v7/texture/granite_tile_04_neutral.webp'];
const verified=await verifyTextureAssets(manifest.filter(e=>paths.includes(e.path)),{base});
const records=[];
const camera=new T.OrthographicCamera(-3,3,1.8,-1.8,.1,20);camera.position.set(0,0,6);camera.lookAt(0,0,0);
function configure(t,i){t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.repeat.set(2+i*.5,3-i*.5);t.offset.set(.12*i,.19*i);t.rotation=i*.17;t.center.set(.5,.5);if(i===2)t.magFilter=T.NearestFilter;return t;}
function snap(){renderer.getContext().finish();return {data:renderer.domElement.toDataURL(),textures:renderer.info.memory.textures,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};}
function makeScene(ts){const scene=new T.Scene();scene.background=new T.Color(0x282e34);let geom=new T.PlaneGeometry(1.7,2.4),objs=[];for(let i=0;i<ts.length;i++){let material=new T.MeshBasicMaterial({map:ts[i]});let o=new T.Mesh(geom,material);o.position.x=(i-1)*1.83;scene.add(o);objs.push(o);}return {scene,objs,geom};}
async function run(enabled){
 const pool=createImmutableTexturePool(verified,{renderer,base,enabled});const uninstall=pool.install(T.TextureLoader);
 const loader=new T.TextureLoader();const ts=await Promise.all([loader.loadAsync(paths[0]),loader.loadAsync(paths[1]),loader.loadAsync(paths[1])]);ts.forEach(configure);
 const {scene,objs,geom}=makeScene(ts);const before=renderer.info.memory.textures;renderer.render(scene,camera);const orig=snap(),a=pool.audit();
 const props=ts.map(t=>renderer.properties.get(t).__webglTexture);const gpuReuse=props[0]===props[1],distinctSampler=props[1]!==props[2],independent=ts[0]!==ts[1]&&!ts[0].repeat.equals(ts[1].repeat)&&ts[0].rotation!==ts[1].rotation;
 scene.remove(objs[0]);renderer.render(scene,camera);const survivorBefore=snap();ts[0].dispose();renderer.render(scene,camera);const survivorAfter=snap();const countAfterDispose=renderer.info.memory.textures;
 const fresh=configure(await loader.loadAsync(paths[0]),0);objs[0].material.map=fresh;objs[0].material.needsUpdate=true;scene.add(objs[0]);renderer.render(scene,camera);const freshFrame=snap(),freshShares=renderer.properties.get(fresh).__webglTexture===renderer.properties.get(ts[1]).__webglTexture;
 uninstall();for(const t of [ts[1],ts[2],fresh])t.dispose();for(const o of objs)o.material.dispose();geom.dispose();scene.clear();renderer.render(scene,camera);const after=renderer.info.memory.textures;pool.release();
 const r={enabled,before,orig,survivorBefore,survivorAfter,freshFrame,countAfterDispose,after,gpuReuse,distinctSampler,independent,freshShares,sourceShared:ts[0].source===ts[1].source,samplerKeys:ts.map(gpuTextureKey),audit:a};records.push(r);return r;
}
window.textureTiny={run,verified:verified.size,records,ready:true};
