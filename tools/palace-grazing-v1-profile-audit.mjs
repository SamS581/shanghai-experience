import fs from 'node:fs';
import {evaluatePalaceGrazingV1} from '../palace-grazing-v1.js';
const samples=JSON.parse(fs.readFileSync('native-atlas-samples.json')),groups=[[],[],[]],pier=[];
for(const [role,x,y,z,nx,ny,nz,area,r,g,b,alpha] of samples){
 const x0=evaluatePalaceGrazingV1({role,x,y,z,normal:[nx,ny,nz],rawRGB:[r,g,b],alpha});
 if(x0.mask>.95){groups[role].push([x0.oldY,x0.candidateY,area]);if(role===1&&Math.abs(x0.dx)<.43&&x0.rise>.15)pier.push([x0.oldY,x0.candidateY,area]);}
}
function quant(a,i){const b=a.slice().sort((x,y)=>x[i]-y[i]),sum=b.reduce((s,v)=>s+v[2],0),q=[];for(const p of [.1,.25,.5,.75,.9,.95]){let w=0,k=0;for(;k<b.length;k++){w+=b[k][2];if(w>=p*sum)break;}q.push(+b[Math.min(k,b.length-1)][i].toFixed(5));}return q;}
function q(a){return {count:a.length,areaM2:a.reduce((s,v)=>s+v[2],0),old:quant(a,0),candidate:quant(a,1)}}
const out={cream:q(groups[0]),red:q(groups[1]),trim:q(groups[2]),redNearPier:q(pier),sampleCount:samples.length,gate:'front-facing actual native triangle centroid, area-weighted, original atlas decoded, gain12 and hnAmount .74; incident irradiance only, not rendered pixel accuracy'};
fs.writeFileSync('native-light-profile-audit-final.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
