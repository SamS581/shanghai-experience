/** Optional source-preserving SMAA on the native linear HDR composer.
 * Three r188 SMAAPass explicitly requires execution before OutputPass.
 * No 3D geometry, radiance, source texture, reflection camera, or tone mapping changes.
 */
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
async function decodeLookup(texture){
 const image=texture?.image;
 if(!image||typeof image.decode!=='function')throw Error('SMAA lookup image unavailable');
 await image.decode();
 if(!image.complete||!image.naturalWidth||!image.naturalHeight)throw Error('SMAA lookup decode failed');
 texture.needsUpdate=true;return {width:image.naturalWidth,height:image.naturalHeight};
}
export async function createSmaaReview({composer,outputPass,renderer,enabled=false,createPass=()=>new SMAAPass(),loadLookup=decodeLookup}){
 if(!composer||!outputPass||!renderer||composer.passes.at(-1)!==outputPass)throw Error('SMAA requires original last OutputPass');
 const pass=createPass();let inserted=false,closed=false;
 try{
  // The Three r188 pass asynchronously loads embedded official search/area
  // tables. Wait for decode, do not render an incomplete first frame.
  const table=await Promise.all([loadLookup(pass._areaTexture),loadLookup(pass._searchTexture)]);
  if(table.some(t=>!t.width||!t.height))throw Error('SMAA lookup dimensions');
  pass.enabled=!!enabled;composer.insertPass(pass,composer.passes.indexOf(outputPass));inserted=true;
  const close=()=>{if(closed)return;closed=true;composer.removePass(pass);pass.dispose();};
  const pagehide=e=>{if(!e.persisted){close();globalThis.removeEventListener?.('pagehide',pagehide);}};
  globalThis.addEventListener?.('pagehide',pagehide);
  const api={
   setEnabled(on){if(closed)throw Error('SMAA review disposed');pass.enabled=!!on;return this.audit();},
   audit(){
    const i=composer.passes.indexOf(pass),o=composer.passes.indexOf(outputPass);
    const w=pass._edgesRT?.width||1,h=pass._edgesRT?.height||1;
    return {enabled:!closed&&pass.enabled,closed,beforeOutput:i>=0&&i===o-1,outputLast:composer.passes.at(-1)===outputPass,passIndex:i,lookupSizes:table,width:w,height:h,extraFullScreenDraws:pass.enabled&&!closed?3:0,conservativeRGBA16FAdditionalBytes:closed?0:w*h*8*2+table.reduce((n,t)=>n+t.width*t.height*4,0),scenePassesAdded:0,source:'Native Three r188 SMAAPass linear-sRGB before existing OutputPass; render target estimate, not GPU resident measurement'};
   },
   dispose(){close();globalThis.removeEventListener?.('pagehide',pagehide);}
  };
  if(!api.audit().beforeOutput||!api.audit().outputLast)throw Error('SMAA pass ordering');
  return api;
 }catch(e){if(!closed){if(inserted)composer.removePass(pass);pass.dispose();}throw e;}
}
