import * as T from 'three';
import {toWorld,fromWorld,bundFrame} from '../bund-frame.js';
import {createHeritage} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelHR2B} from '../peace-hotel-reflection-hr2b.js';
import {customs13} from '../.slice-c13/customs13.js';
import {addWestContext} from '../act34-west-context.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile,createJoinedTerrainPlan} from '../joined-terrain.js';
import heritage from '../.slice-hn1/reference/bund-heritage-source.json' with {type:'json'};
import road from '../.slice-components/reference/bund-heritage-road.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import fs from 'node:fs';
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
const scene=new T.Scene(),study=createPeaceHotelHR2B({scene,useLocalProbe:false});const wgroup=createHeritage(scene,{bankRelief:true,customsStudy:customs13,nanjingHotelStudy:study.factory,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s)});const ctx=addWestContext(scene,{terrainPlan,excludeIds:['178407330','178407333']});scene.updateMatrixWorld(true);
const width=640,height=410,camera=new T.PerspectiveCamera(51,width/height,.08,2600);camera.position.set(...toWorld(-118.06163622111475,-128.04055570477962,1.5380000039935093));let a=80*Math.PI/180,b=4*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))));camera.updateMatrixWorld(true);const ray=new T.Raycaster();
function segment(e,s,a,b){let d=[b[0]-a[0],b[1]-a[1]],l=d[0]**2+d[1]**2,t=Math.max(0,Math.min(1,((e-a[0])*d[0]+(s-a[1])*d[1])/l));return {d:Math.hypot(e-a[0]-d[0]*t,s-a[1]-d[1]*t),t};}
const buildings=[...heritage.buildings,...bundFrame.context.filter(x=>x.bank==='west'&&!heritage.buildings.some(h=>h.id===x.id))];function nearest(e,s){const rows=[];for(let b of buildings){for(let i=0;i<b.ring.length;i++){let d=segment(e,s,b.ring[i],b.ring[(i+1)%b.ring.length]);if(d.d<5)rows.push({id:b.id,name:b.name,edge:i,...d,from:b.ring[i],to:b.ring[(i+1)%b.ring.length]});}}return rows.sort((a,b)=>a.d-b.d).slice(0,3);}
const results=[];for(let y of [20,85,145,212,248])for(let x of [469,480,492,504,518,532,550,570]){ray.setFromCamera(new T.Vector2((x+.5)/width*2-1,-((y+.5)/height)*2+1),camera);let hits=ray.intersectObjects([wgroup,ctx.group],true);if(!hits.length){results.push({x,y,hit:false});continue;}let h=hits[0],p=fromWorld(...h.point.toArray());results.push({x,y,hit:true,en:p,dist:h.distance,group:h.object.parent.name,material:h.object.material.userData.heritageMaterial||h.object.material.type,faceIndex:h.faceIndex,nearest:nearest(p[0],p[1])});}
console.log(JSON.stringify({camera:{width,height,worldEN:[-118.06163622111475,-128.04055570477962,1.5380000039935093],bearing:80,pitch:4,fov:51},results},null,2));
