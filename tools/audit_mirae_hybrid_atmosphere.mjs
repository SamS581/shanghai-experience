// CPU analytical audit only: source already includes atmospheric coloration.
import * as T from 'three';
import {toWorld} from '../bund-frame.js';
import data from '../reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
import report from '../reference/pudong-mirae-v92-browser-verification.json' with {type:'json'};
import {sourceRGBToRadiance,radianceToSourceRGB} from '../pudong-mirae-hybrid-v92.js';
const cam=report.v92.views['conditional-20260417-day'];
const pos=new T.Vector3(...cam.camera),dir=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion(...cam.quaternion));
const points=data.ring.flatMap(q=>[0,90,178].map(h=>new T.Vector3(...toWorld(...q.native,h))));
const depths=points.map(p=>p.sub(pos).dot(dir)).sort((a,b)=>a-b);
const d=depths[Math.floor(depths.length/2)],density=.00024,f=1-Math.exp(-((density*d)**2)),fog=new T.Color(0x9eb7c9).toArray(),source=[72,86,100];
const target=sourceRGBToRadiance(source,1.1),fogged=target.map((v,i)=>v*(1-f)+fog[i]*f),inverse=target.map((v,i)=>(v-fog[i]*f)/(1-f)),refogged=inverse.map((v,i)=>v*(1-f)+fog[i]*f);
const minimumFogRGB=radianceToSourceRGB(fog.map(v=>v*f),1.1);
console.log(JSON.stringify({kind:'CPU analytical proposal, no new renderer',camera:cam.camera,projectionDepthM:[depths[0],d,depths.at(-1)],referenceFogFactor:f,fogLinear:fog,sourceRGB:source,targetRadiance:target,predictedDoubleFogRGB:radianceToSourceRGB(fogged,1.1),minimumFogRGB,unfoggedTargetRadiance:inverse,refoggedRGB:radianceToSourceRGB(refogged,1.1),actualMedianRGB:[99,114,129],note:'Linear composer intermediate fog model; no bloom contribution or residual physical outgoingLight included. Source camera conditional, no independent metric. V9.2 actual additionally receives residual physical contribution; current shader uses source weight below 1. Future correction must preserve distance-dependent runtime fog, use source-derived reference de-fogging before blend, and independently assess physical residual.'},null,2));
