#!/usr/bin/env python3
"""Generate independent optional HSRD review from exact V89 runtime. No root source edits."""
import argparse,hashlib
from pathlib import Path
JS_SHA='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd'
HTML_SHA='80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59'
def exact(path,sha):
 b=path.read_bytes();assert hashlib.sha256(b).hexdigest()==sha,(path.name,'source mismatch');return b.decode()
def replace_once(s,find,new):
 assert s.count(find)==1,find
 return s.replace(find,new,1)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
 js=exact(a.root/'act34-roam-v89-ferry-cabin.js',JS_SHA);html=exact(a.root/'act34-roam-v89-ferry-cabin.html',HTML_SHA);a.out.mkdir(parents=True,exist_ok=True)
 js="""import {prepareStationaryPeopleV90} from './heritage-stationary-v90.js';
import v90BC7Pins from './reference/v90-hsrd-bc7-pins.json' with {type:'json'};
"""+js
 marker='\n\nfunction auditJoinedRoute(){'
 insert="""
const stationaryScansRequested=query.get('stationaryScans')==='review';
let stationaryScans=null,stationaryScansError=null;
const stationaryScansAudit=()=>({requested:stationaryScansRequested,error:stationaryScansError,review:stationaryScans?.audit()??null});
if(stationaryScansRequested){
 try{
   if(!nanjing||query.get('lightrow')!=='v40'||!streetLife||query.get('humanLook')!=='v70'||query.get('midLife')!=='v70'||!distinctPeople||!distinctFlow)throw Error('Stationary scan review requires verified V70/V79 source crowd and native V40 pavers');
   const aliases=query.get('stationaryCount')==='1'?['stationary_b']:['stationary_a','stationary_b'];
   if(!['source','bc7'].includes(query.get('stationaryCodec')??'source'))throw Error('Unknown V90 optional texture representation');
   stationaryScans=await prepareStationaryPeopleV90(scene,nanjing,{requested:true,initialVisible:false,groundAt:(e,s)=>groundHit(e,s,[nanjing.floor])?.point.y,mappedMargin,toWorld,baseURL:location.href,renderer:R.renderer,codec:query.get('stationaryCodec')??'source',codecPins:v90BC7Pins,aliases});
 }catch(e){stationaryScansError=String(e);console.warn('Optional V90 stationary scan review unavailable',e);}
}
"""
 js=replace_once(js,marker,'\n'+insert+marker)
 js=replace_once(js,'footprintMargin:mappedMargin,groundHeight:', 'footprintMargin:(e,s)=>Math.min(mappedMargin(e,s),stationaryScans?.collisionMargin(e,s)??Infinity),groundHeight:')
 marker="window.act34BootTrace.push('review exposed');window.act34Review={"
 api="""window.act34BootTrace.push('review exposed');window.act34Review={
stationaryScansAudit,
setStationaryScans:on=>{if(!stationaryScans||stationaryScansError)throw Error('Verified V90 stationary scan unavailable');return stationaryScans.setVisible(on,controller.state);},
inspectStationaryScans:({alias='stationary_b',distance=3,angle=0,mode='dusk',seconds=0}={})=>{if(!stationaryScans||stationaryScansError)throw Error('Verified V90 stationary scan unavailable');palaceHdrResources?.requireMode(mode);const p=stationaryScans.reviewPose({alias,distance,angle});const r=drawWithProbe(p.e,p.s,p.y,p.bearing,p.pitch,mode,42,seconds);return {...r,worldEN:[p.e,p.s,p.y],eyeHeight:1.65,reviewPose:p};},
"""
 js=replace_once(js,marker,api)
 html=replace_once(html,'staged-dist/act34-roam-v89-ferry-cabin.js','staged-dist/act34-roam-v90-hsrd-static.js')
 dest=a.out/'act34-roam-v90-hsrd-static.js';dest.write_text(js);(a.out/'act34-roam-v90-hsrd-static.html').write_text(html)
 print('Generated independent optional V90 source',hashlib.sha256(dest.read_bytes()).hexdigest())
