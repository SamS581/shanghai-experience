import * as T from 'three';
import fit from './reference/bund-rail-v28-fit.json' with {type:'json'};

// Local longitudinal registration of clear lantern head observations.
// The old map x/easting and absolute y datum do NOT set the current deck edge
// or collision limits. Preserve regional prior pier placement outside this window.
export function railLanternStations(first,last){
 const stations=[];
 for(let s=first+2;s<last;s+=13)if(s < -15 || s > 24)stations.push({s,role:'prior approximate station'});
 for(const key of ['A','B','C','D']){
  const v=fit.lanterns[key],s=v.centerESY[1];if(s>first+1 && s<last-1)stations.push({s,key,role:v.sourceRole});
 }
 return stations.sort((a,b)=>a.s-b.s);
}
// Source-inferred cross section, dimensions in metres. Only lamp glass envelope
// and B/C longitudinal spacing independently triangulated. Other geometry is
// bounded reference-informed modelling on the unchanged shoreline.
export const rail28Profile=Object.freeze({
 railTop:1.28, railRadius:.048,
 infillHeights:[.37,.52,.67,.82,.97,1.12],infillRadius:.012,
 capWidth:.42,capHeight:.22,braceSpacing:1.58,braceLean:.47,
 pierDepth:.61,pierLength:1.28,pierBody:1.23,pierCap:.11,
 lampCenterAboveMount:2.92,diffuserHeight:.55,diffuserRadius:.202,
});
export function addBundRailV28({rows,scene,railPoint,stone,steel,iron,lamplight,bankLights,add,pole,box}){
 const P=rail28Profile,stations=railLanternStations(rows[0][0],rows.at(-1)[0]),up=new T.Vector3(0,1,0);
 steel.color.setHex(0x3c4748);steel.roughness=.29;steel.metalness=.56;
 iron.color.setHex(0x303738);iron.roughness=.48;iron.metalness=.32;
 stone.color.setHex(0xa6a7a4);stone.roughness=.82;
 const black=new T.MeshStandardMaterial({color:0x282e2e,roughness:.43,metalness:.36});
 const mortar=new T.MeshStandardMaterial({color:0x858784,roughness:.9,metalness:0});
 function rod(a,b,w,d,m){const v=b.clone().sub(a);const g=new T.BoxGeometry(w,v.length(),d);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,v.normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());add(m,g);}
 function lathe(profile,s,y,m,segments=32){const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments);g.translate(...railPoint(s,y,.24).toArray());add(m,g);}
 // Keep original rigid mapped edge, seawall volume and upper-deck boundary.
 for(let i=0;i<rows.length-1;i++){
  const a=rows[i][0],b=rows[i+1][0];
  pole(railPoint(a,P.railTop),railPoint(b,P.railTop),P.railRadius,steel);
  for(const height of P.infillHeights)pole(railPoint(a,height),railPoint(b,height),P.infillRadius,steel);
  const A=railPoint(a,-1.82,-.06),B=railPoint(b,-1.82,-.06),d=B.clone().sub(A);
  const gg=new T.BoxGeometry(d.length(),3.62,.38);gg.rotateY(-Math.atan2(d.z,d.x));gg.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(stone,gg);
  const C=railPoint(a,.11,.21),D=railPoint(b,.11,.21),d2=D.clone().sub(C);
  const g=new T.BoxGeometry(d2.length(),P.capHeight,P.capWidth);g.rotateY(-Math.atan2(d2.z,d2.x));g.translate(...C.clone().add(D).multiplyScalar(.5).toArray());add(stone,g);
 }
 // Diagonal paired bars seen clearly in the CC0 daylight view. They are
 // physically solid, with thin dark rectangular cross section, not texture cards.
 let braces=0;
 for(let s=rows[0][0]+.37;s<rows.at(-1)[0]-P.braceLean;s+=P.braceSpacing){
  if(stations.some(p=>Math.abs(p.s-s)<P.pierLength*.5+.15 || Math.abs(p.s-s-P.braceLean)<P.pierLength*.5+.15))continue;
  rod(railPoint(s,.245,.21),railPoint(s+P.braceLean,P.railTop-.034,.19),.065,.104,iron);braces++;
 }
 for(const v of stations){
  const s=v.s,depth=P.pierDepth,length=P.pierLength;
  // Source stone pedestal has horizontal/vertical construction seams and
  // a shallow rectangular slab. A solid seam backing prevents black holes.
  box(depth-.016,P.pierBody,length-.016,railPoint(s,P.pierBody/2,.24),mortar);
  for(const h of [0,1])for(const side of [-1,1]){
   const bodyH=P.pierBody/2-.0035,bodyL=length/2-.0035;
   box(depth,bodyH,bodyL,railPoint(s+side*length/4,P.pierBody/4+h*P.pierBody/2,.24),stone);
  }
  box(depth+.085,P.pierCap,length+.085,railPoint(s,P.pierBody+P.pierCap/2,.24),stone);
  const mount=P.pierBody+P.pierCap,center=mount+P.lampCenterAboveMount;
  // Tapered dark rectangular shaft, lower flange and small extrusion seam.
  box(.205,.035,.205,railPoint(s,mount+.015,.24),iron);
  const poleTop=center-P.diffuserHeight/2-.21,len=poleTop-mount-.025;
  const g=new T.CylinderGeometry(.047,.075,len,4);g.rotateY(Math.PI/4);g.translate(...railPoint(s,mount+.025+len/2,.24).toArray());add(iron,g);
  const y0=center-P.diffuserHeight/2, y1=center+P.diffuserHeight/2;
  // Real fixture: dark lower collar, widening elliptical glass shade (not
  // cone/flat cylinder), four structural ribs and a shallow rounded dark cap.
  lathe([[0,0],[.062,0],[.075,.076],[.097,.17],[0,.17]],s,y0-.17,black);
  lathe([[0,0],[.085,0],[.112,.105],[.15,.24],[.181,.42],[.189,.509],[.188,.55],[0,.55]],s,y0,lamplight);
  for(let j=0;j<4;j++){
   const angle=Math.PI/4+j*Math.PI/2,base=railPoint(s,y0,.24),mid=railPoint(s,y0+.255,.24),top=railPoint(s,y1,.24);
   function radial(p,r){p.x+=Math.cos(angle)*r;p.z+=Math.sin(angle)*r;return p;}
   pole(radial(base,.092),radial(mid,.164),.012,black);pole(radial(mid,.164),radial(top,.195),.012,black);
  }
  lathe([[0,0],[.212,0],[.217,.018],[.211,.035],[.196,.071],[.154,.115],[.088,.143],[0,.15]],s,y1,black);
  if(Math.abs(s+132.6)<50 || v.key){
   const l=new T.PointLight(0xffe6c1,v.key?36:68,v.key?9:11,2);l.position.copy(railPoint(s,center,.43));scene.add(l);bankLights.push(l);
  }
 }
 return {enabled:true,stations:stations.map(v=>({s:v.s,key:v.key||null,role:v.role})),braces,railHeight:P.railTop,pierDepth:P.pierDepth,profile:P,sourceFit:fit.limits};
}
