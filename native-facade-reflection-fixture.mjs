import assert from 'node:assert/strict';
import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {customs13} from './.slice-c13/customs13.js';
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';
import {boundedProfile} from './joined-terrain.js';
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import {preparePeaceRetailV86} from './peace-retail-v86.js';
import {peaceReflectCamera,cropPeaceReflection,preparePeaceRetailPlanarV1} from './peace-retail-planar-v1.js';

export const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
export const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}});
export const group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,palaceSurveyV76:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});scene.updateMatrixWorld(true);
export const retail=preparePeaceRetailV86({heritageGroup:group,parent:scene,worldEN,enabled:true}),glazing=retail.group.children.find(m=>m.name==='PRV86 exact shared native HR2 glazing'),F=retail.plan,N=F.N,plane=F.A.clone().addScaledVector(N,-.56),src=glazing.material,geom=glazing.geometry,oldBefore=glazing.onBeforeRender;

export {worldEN};
