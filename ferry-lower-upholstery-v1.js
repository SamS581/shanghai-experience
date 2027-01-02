import * as T from 'three';

// FC1 is a strictly optional material-only review candidate for the existing
// F04+F06 vessel. 2024 Wenhui #06/#07 and Yangpu #859 independently show
// muted grey-green lower museum bench cushions; orange belongs to upper lounge
// #05. Pin actual native geometry streams; no copied photo textures, no floor,
// collision, route, hull, lights, window, museum or upper cushion edits.
const sourcePositions=Object.freeze({seat:[43200,'9f9f1ac5'],edge:[21600,'007cc3e5'],fillet:[1584,'bd154f15']});
// Interpreted neutral marine-vinyl material targets. These are deliberately
// authored PBR tint values, not sRGB photo patch measurements or measured albedo.
const swatches=Object.freeze({seat:Object.freeze([136,147,137]),edge:Object.freeze([104,118,107])});
const originalMapBase=[193,105,65]; // exact authored F06 upholstery map generator base
const originalEdge=0x95512e; // exact authored F06 seat-edge color
const SRGB=x=>new T.Color().setRGB(...x.map(x=>x/255),T.SRGBColorSpace);
function fingerprint(array){let h=2166136261,v=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);for(let n of v)h=Math.imul(h^n,16777619)>>>0;return h.toString(16).padStart(8,'0');}
function classify(o,x,y,z){
 // All reviewed surfaces are inside the actual lower/upper blocked bench
 // footprint. A triangle must consist entirely of one deck classification.
 if(y>=-2.305&&y<=-1.66&&Math.abs(x)>=3.74&&Math.abs(x)<=4.45&&z>=-8.81&&z<=8.56)return 'lower';
 if(y>=.41&&y<=1.06&&Math.abs(x)>=2.70&&Math.abs(x)<=3.44&&z>=-6.53&&z<=7.36)return 'upper';
 throw Error(`FC1 source cushion outside exact known deck envelope: ${o.name} ${x},${y},${z}`);
}
function validate(o,kind){
 const g=o.geometry,p=g.attributes.position,[count,fp]=sourcePositions[kind];
 if(!o.isMesh||o.material.isMeshPhysicalMaterial!==true||p.count!==count||fingerprint(p.array)!==fp||g.index||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||o.position.lengthSq()!==0||o.quaternion.x!==0||o.quaternion.y!==0||o.quaternion.z!==0||o.quaternion.w!==1||!o.scale.equals(new T.Vector3(1,1,1)))throw Error(`FC1 ${kind} source stream mismatch`);
 const sourceColor=g.attributes.color;
 if(kind==='seat'){if(!sourceColor||sourceColor.count!==count||!o.material.vertexColors||!o.material.map||o.material.color.getHex()!==0xffffff)throw Error('FC1 native F06 seat color contract mismatch');}
 else if(sourceColor||o.material.vertexColors)throw Error(`FC1 unexpected ${kind} vertex color source`);
 if(kind==='edge'&&(o.material.map||o.material.color.getHex()!==originalEdge))throw Error('FC1 edge color source mismatch');
 if(kind==='fillet'&&(!o.material.map||o.material.side!==T.DoubleSide||o.material.color.getHex()!==0xffffff))throw Error('FC1 fillet material mismatch');
}
export function prepareFerryLowerUpholstery(base,{enabled=false}={}){
 const vessel=base?.vessel;
 if(vessel?.name!=='Shanghai Ferry 11 contemporary candidate F04'||!vessel.userData.f06||vessel.userData.fc1)throw Error('FC1 requires exact fresh F04/F06 source');
 const seat=vessel.getObjectByName('F04 seat'),edge=vessel.getObjectByName('F04 seatEdge'),detail=vessel.getObjectByName('F06 passenger appearance (no navigation mesh changes)');
 if(!seat||!edge||!detail)throw Error('FC1 source cushion objects missing');
 const matching=detail.children.filter(o=>o.isMesh&&o.material.map&&o.material.map===seat.material.map);
 if(matching.length!==1)throw Error('FC1 unique native fillet source not found');
 const objects=[[seat,'seat'],[edge,'edge'],[matching[0],'fillet']];
 for(const [o,kind] of objects)validate(o,kind);
 const reviewed=[];const stats={sourceObjects:3,changedDraws:0,triangles:0,lowerTriangles:0,upperTriangles:0,upperColorAttributesIdentical:true,addedColorBytes:0,sourceNativePositionNormalUvArraysIdentical:true,objects:[]};
 try{
  for(const [o,kind] of objects){
   const oldG=o.geometry,oldM=o.material,p=oldG.attributes.position,oldColors=oldG.attributes.color;
   const g=oldG.clone(),m=oldM.clone(),col=new Float32Array(p.count*3);
   const from=kind==='edge'?new T.Color(originalEdge):SRGB(originalMapBase),to=SRGB(kind==='edge'?swatches.edge:swatches.seat);
   const scale=[to.r/from.r,to.g/from.g,to.b/from.b];let lower=0,upper=0;
   for(let i=0;i<p.count;i+=3){
    const levels=[0,1,2].map(j=>classify(o,p.getX(i+j),p.getY(i+j),p.getZ(i+j)));
    if(new Set(levels).size!==1)throw Error('FC1 native triangle spans deck scopes');
    const isLower=levels[0]==='lower';if(isLower)lower++;else upper++;
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
     const n=i+j,c=oldColors?oldColors.array[n*3+k]:1;
     // Linear vertex-color multiplier preserves original procedural grain,
     // roughness, maps, material response and interpolated contact shading.
     // Channels >1 are intentional to neutralize the existing orange map.
     col[n*3+k]=isLower?c*scale[k]:c;
     if(!isLower&&!Object.is(col[n*3+k],c))stats.upperColorAttributesIdentical=false;
    }
   }
   if(!lower||!upper)throw Error('FC1 no independently scoped mixed deck source');
   g.setAttribute('color',new T.BufferAttribute(col,3));m.vertexColors=true;m.needsUpdate=true;
   for(const name of ['position','normal','uv']){const a=g.attributes[name].array,b=oldG.attributes[name].array;if(a.length!==b.length||!a.every((v,i)=>Object.is(v,b[i])))throw Error('FC1 native source base mismatch');}
   reviewed.push({o,oldG,oldM,g,m});stats.triangles+=lower+upper;stats.lowerTriangles+=lower;stats.upperTriangles+=upper;stats.addedColorBytes+=col.byteLength;
   stats.objects.push({kind,lowerTriangles:lower,upperTriangles:upper,sourceFingerprint:sourcePositions[kind][1],linearColorMultiplier:scale});
  }
 }catch(err){for(const r of reviewed){r.g.dispose();r.m.dispose();}throw err;}
 let active=false,disposed=false;
 const api={setEnabled(on){if(disposed)throw Error('FC1 disposed');on=Boolean(on);for(const r of reviewed){if(r.o.geometry!==(active?r.g:r.oldG)||r.o.material!==(active?r.m:r.oldM))throw Error('FC1 source changed by another review');}for(const r of reviewed){r.o.geometry=on?r.g:r.oldG;r.o.material=on?r.m:r.oldM;}active=on;return active;},audit(){return {...stats,enabled:active,source:'F04 F06 exact source seat/cushion/fillet 3 geometry stream pins; lower bench source Wenhui 2024 #06/#07 and Yangpu #859; upper source Wenhui #05 retained',defaultChanged:false,routeChanged:false,visualGate:'native CPU only; actual rendered and eye-height comparison required'};},dispose(){if(disposed)return;this.setEnabled(false);for(const r of reviewed){r.g.dispose();r.m.dispose();}delete vessel.userData.fc1;disposed=true;}};
 vessel.userData.fc1=api;if(enabled)api.setEnabled(true);return api;
}
