import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
const [root,assets,out]=process.argv.slice(2),D=(await import(pathToFileURL(path.resolve(root,'nanjing-approach-v40.js')))).makeNanjingDomainV40(),L=peopleV19Layout(D);
const records=[];
for(const a of L.actors){
 const b=fs.readFileSync(path.resolve(assets,a.model+'.glb')),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),m=j.animations.find(v=>v.name===a.clip),duration=Math.max(...m.samplers.map(s=>j.accessors[s.input].max?.[0]??0));if(!duration)throw Error('Missing native duration '+a.model);
 // Vertex texture address per mesh/material primitive with 1 position sample
 // RGBA16F and 1 oct normal/tangent sample RGBA8 (uncompressed VRAM; not wire).
 const v=j.meshes.flatMap(m=>m.primitives).reduce((sum,p)=>sum+j.accessors[p.attributes.POSITION].count,0),draws=j.meshes.flatMap(m=>m.primitives).length,bones=j.skins.reduce((z,s)=>z+s.joints.length,0);
 const frames24=Math.ceil(duration*24)+1,frames30=Math.ceil(duration*30)+1,frameBytes=v*12;
 records.push({model:a.model,clip:a.clip,duration,vertexCountAcrossPrimitives:v,nativeSkinnedDraws:draws,joints:bones,frames24,frames30,vat24RawGPUBytes:frames24*frameBytes,vat30RawGPUBytes:frames30*frameBytes,sourceBoneMatrixGPUBytes:bones*16*4});
}
const sum=k=>records.reduce((s,v)=>s+v[k],0),report={models:12,uniqueModels:12,activeActorInstancesPerModel:1,nativeSkinnedDraws:sum('nativeSkinnedDraws'),vatDrawsWithoutAtlas:sum('nativeSkinnedDraws'),vat24RawGPUBytes:sum('vat24RawGPUBytes'),vat30RawGPUBytes:sum('vat30RawGPUBytes'),sourceBoneMatrixGPUBytes:sum('sourceBoneMatrixGPUBytes'),records,limits:'Exact source primitive vertices, native clip sampler durations and joint counts. VAT estimate stores position RGBA16F (8B) + oct normal/tangent RGBA8 (4B), excludes textures, headers, padding, mipmaps, stride interpolation and possible higher precision; no generated VAT, no encoded wire size or measured hardware draw/time. Unique source models each used once, so VAT alone cannot reduce draws; consider far repeated cohort + independently verified material atlas/LOD later. CPU skeletal runtime should remain near hero tier.'};
fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify({nativeSkinnedDraws:report.nativeSkinnedDraws,vat24RawGPUBytes:report.vat24RawGPUBytes,vat30RawGPUBytes:report.vat30RawGPUBytes,sourceBoneMatrixGPUBytes:report.sourceBoneMatrixGPUBytes}));
