import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {addNanjingSouthFacades,southFacadesPlan} from './nanjing-south-facades-v1.js';
import {attachNo61RetailV1,NO61_SIGN_PIN} from './no61-retail-v1.js';
test('exact source native lower wall replacement preserves all upper backing bytes and restores source',()=>{
 const scene=new T.Scene(),terrainPlan={landGrade:()=>1.2},s=addNanjingSouthFacades(scene,{terrainPlan,enabled:true}),signTexture=new T.Texture(),env=new T.Texture();
 const oldLobby=s.group.children.find(m=>m.name==='lobby'),oldGold=s.group.children.find(m=>m.name==='glassGold'),r=attachNo61RetailV1(s,{terrainPlan,signTexture,environmentFor:()=>env});
 const expected=s.stats.apertures.map((a,i)=>({a,i})).filter(q=>q.a.y1>12.6);
 for(const [name,attr] of Object.entries(oldLobby.geometry.attributes)){
  const a=attr.array,n=attr.itemSize*36,out=r.upperMesh.geometry.attributes[name].array;
  for(let k=0;k<expected.length;k++){const i=expected[k].i;assert.deepEqual(out.subarray(k*n,(k+1)*n),a.subarray(i*n,(i+1)*n));}
 }
 assert(!r.group.visible&&oldLobby.visible&&oldGold.visible);r.setEnabled(true);r.setMode('dusk');
 const audit=r.audit();assert(audit.enabled&&audit.sharedEnvironment&&audit.lowerApertures===18&&audit.upperAperturesPreserved===74&&audit.signs===2);assert(!oldLobby.visible&&!oldGold.visible&&r.group.visible);assert(audit.panes===200&&audit.mullions===86);
 const p=southFacadesPlan(),basis=p.front.basis.clone();basis.elements[13]+=1.2;scene.updateMatrixWorld(true);
 // Transparent plane tested at center of a grid cell, not a blocking mullion.
 let valid=0;
 for(const a of s.stats.apertures.filter(a=>a.y1<=12.6)){
  const w=a.w-.08,h=a.y1-a.y0,cols=w>4?3:2,rows=h>5?5:3;
  const orig=new T.Vector3(a.x-w*.5+w/(cols*2),a.y0+h/(rows*2),.9).applyMatrix4(basis);
  const hits=new T.Raycaster(orig,p.front.n.clone().negate(),0,1.4).intersectObject(r.group,true);
  assert(hits.length&&['No61 glass','No61 blueGlass'].includes(hits[0].object.name));valid++;
 }
 assert.equal(valid,18);
 r.setEnabled(false);assert(!r.group.visible&&oldLobby.visible&&oldGold.visible);
 let disposed=0;signTexture.addEventListener('dispose',()=>disposed++);env.addEventListener('dispose',()=>disposed++);r.dispose();assert.equal(disposed,0);s.dispose();
});
test('text-only bank fascia texture is exact private generated source',async()=>{
 const b=await readFile(new URL('./'+NO61_SIGN_PIN.path,import.meta.url));
 assert.equal(b.length,NO61_SIGN_PIN.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),NO61_SIGN_PIN.sha256);
});
