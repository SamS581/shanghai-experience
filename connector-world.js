import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld} from './bund-frame.js'
import {connectorSource,connectorBand,connectorSample,CONNECTOR_ROWS,CONNECTOR_LENGTH,centerAtSouthing,roadDistance} from './connector-route.js'
const up=new T.Vector3(0,1,0),P=(e,s,y)=>new T.Vector3(...toWorld(e,s,y)),V=a=>new T.Vector3(...a),L=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),m=(c,r=.7,metal=0,more={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:metal,...more});
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function groupKit(group){let batches=new Map();function add(mat,g,scale=1.6){if(g.index){let n=g.toNonIndexed();g.dispose();g=n}let pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;if(mat.map&&!mat.alphaTest&&pos&&n&&uv)for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);uv.setXY(i,Math.abs(n.getX(i))>.55?z/scale:x/scale,Math.abs(n.getY(i))>.55?z/scale:y/scale)}let a=batches.get(mat)||[];a.push(g);batches.set(mat,a)}
 function box(mat,x,y,z,w,h,d,ry=0){if(Math.min(w,h,d)<=.0001)return;let g=new T.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);g.translate(x,y,z);add(mat,g)}
 function pipe(mat,a,b,r=.028,n=10){let A=V(a),B=V(b),D=B.clone().sub(A),g=new T.CylinderGeometry(r,r,D.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,D.normalize()));g.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(mat,g)}
 function curve(mat,points,r=.035,closed=false){let p=points.map(V),c=new T.CatmullRomCurve3(p,closed);add(mat,new T.TubeGeometry(c,Math.max(8,points.length*2),r,6,closed))}
 function cyl(mat,x,y,z,r0,r1,h,n=48){let g=new T.CylinderGeometry(r1,r0,h,n,1,false);g.translate(x,y,z);add(mat,g)}
 function sphere(mat,x,y,z,rx,ry,rz,n=14){let g=new T.SphereGeometry(1,n,Math.max(8,n>>1));g.scale(rx,ry,rz);g.translate(x,y,z);add(mat,g)}
 function finish(){for(let [mat,gs] of batches){if(!gs.length)continue;let g=mergeGeometries(gs,false);if(!g)throw Error('F03 geometry merge failed');let o=new T.Mesh(g,mat);o.castShadow=true;o.receiveShadow=true;group.add(o);gs.forEach(x=>x.dispose())}}
 return {add,box,pipe,curve,cyl,sphere,finish}}
async function texMaterials(base){let loader=new T.TextureLoader();async function load(file,color){let t=await loader.loadAsync(base+file);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
 let [g,n,r,st,sn,sr,road,rn,rr]=await Promise.all([load('granite_tile_04_neutral.webp',true),load('granite_tile_04_normal.webp'),load('granite_tile_04_roughness.webp'),load('sandstone_blocks_04_neutral.webp',true),load('sandstone_blocks_04_normal.webp'),load('sandstone_blocks_04_roughness.webp'),load('clean_asphalt_color.webp',true),load('clean_asphalt_normal.webp'),load('clean_asphalt_roughness.webp')]);
 const [bc,bn,br,...twigs]=await Promise.all([load('street-bark-Diffuse.webp',true),load('street-bark-nor_gl.webp'),load('street-bark-Rough.webp'),...Array.from({length:3},(_,i)=>load('street-twig-'+i+'.webp',true))]);
 const bark=m(0xc0bcb2,.89,0,{map:bc,normalMap:bn,normalScale:new T.Vector2(.55,.55),roughnessMap:br}),leafMaps=twigs.map((t,i)=>m(i===2?0xc2b89e:0xe6e1d3,.84,0,{map:t,alphaTest:.47,side:T.DoubleSide,emissive:0x57583b,emissiveMap:t,emissiveIntensity:.13}));
 // Slightly mottled ivory painted-concrete signal tower finish; no regular
 // granite tile joints on the continuous cylindrical shaft.
 const plasterCanvas=document.createElement('canvas');plasterCanvas.width=plasterCanvas.height=512;let cp=plasterCanvas.getContext('2d'),im=cp.createImageData(512,512),rng=seedRand(177);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){let i=(y*512+x)*4,v=4*Math.sin(x*.027+Math.sin(y*.038))+3*Math.sin(y*.091)+4*(rng()-.5);im.data.set([218+v,211+v,191+v,255],i)}cp.putImageData(im,0,0);let plasterMap=new T.CanvasTexture(plasterCanvas);plasterMap.colorSpace=T.SRGBColorSpace;plasterMap.wrapS=plasterMap.wrapT=T.RepeatWrapping;
 const shaft=m(0xffffff,.82,0,{map:plasterMap}),stone=m(0xd0cec5,.76,0,{map:g,normalMap:n,normalScale:new T.Vector2(.45,.45),roughnessMap:r}),stripe=m(0x85847e,.79,0,{map:g,normalMap:n,normalScale:new T.Vector2(.38,.38),roughnessMap:r}),wall=m(0xc0bdb3,.87,0,{map:st,normalMap:sn,normalScale:new T.Vector2(.43,.43),roughnessMap:sr}),asphalt=m(0xb2b2b2,.89,0,{map:road,normalMap:rn,normalScale:new T.Vector2(.5,.5),roughnessMap:rr});
 return {stone,stripe,wall,asphalt,bark,leafMaps,shaft,concrete:m(0xaaa79c,.83),steel:m(0x303b3c,.49,.5),silver:m(0x8b9697,.4,.7),dark:m(0x32322f,.68),cap:m(0x4e514f,.58),wood:m(0x584337,.64),grass:m(0x394a27,.95),leaf:m(0x42552a,.86),leaf2:m(0x30441c,.88),trunk:m(0x5c5145,.86),cream:m(0xd8d1bd,.79,0,{map:g,normalMap:n,normalScale:new T.Vector2(.13,.13),roughnessMap:r}),rust:m(0xaa5e49,.82,0,{map:g,normalMap:n,normalScale:new T.Vector2(.16,.16),roughnessMap:r}),trim:m(0xe4ddca,.76),black:m(0x202323,.43,.58),glass:m(0x303a39,.24,.38,{envMapIntensity:.35}),redglass:m(0x933d2e,.34,.25),lamp:m(0xe4d6be,.32,0,{emissive:0xffdca3,emissiveIntensity:1.55}),mark:m(0xcecbb8,.88),citywall:m(0xc4b9a2,.80,0,{map:st,normalMap:sn,normalScale:new T.Vector2(.15,.15),roughnessMap:sr}),cityglass:m(0x576a6b,.36,.25),brick:m(0x98735c,.85),roof:m(0x535550,.85)}
}
function quadStrip(rows,mat,name,component=0){let pos=[],uv=[],idx=[];for(let i=0;i<rows.length;i++){let [a,b]=rows[i];for(let q of [a,b]){pos.push(...toWorld(q[0],q[1],q[2]));uv.push(q[0]/3.2,q[1]/3.2)}if(i){let k=(i-1)*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mat.side=T.DoubleSide;let o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;return o}
function polygonMesh(en,y,mat,name){let p=en.slice(0,-1).map(a=>new T.Vector2(a[0],a[1])),tri=T.ShapeUtils.triangulateShape(p,[]),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(q=>toWorld(q.x,q.y,y)),3));g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(q=>[q.x/2,q.y/2]),2));g.setIndex(tri.flat());g.computeVertexNormals();mat.side=T.DoubleSide;let o=new T.Mesh(g,mat);o.name=name;o.receiveShadow=true;return o}
const seedRand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
// Real source-supported striped rectangular annex and cylindrical Art Nouveau
// shaft. Exact plan footprint from OSM; total height from official/primary
// reporting. Local placement/individual decorative dimensions approximate.
export function makeGutzlaffTower(mats){const ring=connectorSource.ways['440730276'].en,origin=ring[0],dx=ring[1][0]-origin[0],ds=ring[1][1]-origin[1],w=Math.hypot(dx,ds),d=length(ring[1],ring[2]),right=[dx/w,ds/w],forward=[(ring[3][0]-origin[0])/d,(ring[3][1]-origin[1])/d],center=[origin[0]+right[0]*w/2+forward[0]*d/2,origin[1]+right[1]*w/2+forward[1]*d/2],g=new T.Group();
 g.name='Gutzlaff Signal Tower · 49.8m documented silhouette / authored detailed exterior';g.position.copy(P(...center,0));g.rotation.y=Math.atan2(-right[1],-right[0]); // local +x along short mapped axis; local +z along southward long axis
 // correct local coordinate using right-handed basis x toward B, z along southward forward.
 let xW=P(...ring[1],0).sub(P(...origin,0)).normalize(),zW=P(...ring[3],0).sub(P(...origin,0)).normalize();let matrix=new T.Matrix4().makeBasis(xW,up,zW);g.quaternion.setFromRotationMatrix(matrix);
 const k=groupKit(g),h=8.65,halfW=w/2,halfD=d/2;
 // Inner court shell is explicitly closed; no unauthorized interior.
 k.box(mats.dark,0,4.0,0,w-.48,6.95,d-.48);
 // Actual lower plinth has soft profiled horizontal stone bands.
 for(let sign of [-1,1]){k.box(mats.trim,sign*(halfW-.035),.50,0,.24,.95,d+.20);k.box(mats.cream,0,.50,sign*(halfD-.035),w+.20,.95,.24);k.box(mats.trim,sign*(halfW+.015),1.0,0,.33,.15,d+.30);k.box(mats.trim,0,1.0,sign*(halfD+.015),w+.30,.15,.33);}
 // Side and end facade panels with genuine inset openings, rather than a
 // striped texture painted over solid windows. x = along wall, y = elevation.
 function facade(axis,side,span,dist,openings){const xyz=(a,y,dep)=>axis==='z'?[a,y,side*(dist+dep)]:[side*(dist+dep),y,a],box=(mat,a,y,dep,W,H,D)=>{let p=xyz(a,y,dep);k.box(mat,...p,axis==='z'?W:D,H,axis==='z'?D:W)};
  const yCuts=[1.05];for(let y=1.32;y<8.15;y+=.31)yCuts.push(y);yCuts.push(8.15);
  for(const o of openings)yCuts.push(o.lo,o.hi);yCuts.sort((a,b)=>a-b);
  for(let i=1;i<yCuts.length;i++){let lo=yCuts[i-1],hi=yCuts[i],y=(lo+hi)/2;if(hi-lo<.005)continue;let intervals=[[-span/2,span/2]];for(let o of openings)if(y>o.lo&&y<o.hi){const l=o.at-o.w/2,r=o.at+o.w/2;intervals=intervals.flatMap(([a,b])=>l>b||r<a?[[a,b]]:[[a,Math.min(l,b)],[Math.max(r,a),b]].filter(x=>x[1]-x[0]>.01))}
    let col=Math.floor((y-1.05)/.31)%2?mats.cream:mats.rust;for(let [a,b] of intervals)box(col,(a+b)/2,y,-.015,b-a,hi-lo,.20)
  }
  for(const o of openings){let mid=(o.lo+o.hi)/2,H=o.hi-o.lo;box(mats.black,o.at,mid,-.167,o.w,H,.055);box(o.door?mats.black:mats.glass,o.at,mid,-.115,o.w-.16,H-.16,.045);
   for(let a of [-1,1])box(mats.trim,o.at+a*(o.w/2+.065),mid,.015,.15,H+.16,.17);
   box(mats.trim,o.at,o.lo-.055,.03,o.w+.26,.12,.17);box(mats.trim,o.at,o.hi+.055,.02,o.w+.26,.11,.14);
   if(o.door){let pts=[];for(let i=0;i<=24;i++){let t=Math.PI*i/24;pts.push(xyz(o.at+Math.cos(t)*o.w/2,o.hi-.5+Math.sin(t)*.5,.1))}k.curve(mats.black,pts,.045);for(let i=1;i<8;i++){let x=o.at-o.w/2+o.w*i/8;k.pipe(mats.black,xyz(x,o.lo+.10,-.04),xyz(x,o.hi-.48,-.04),.025,8)}
   }else{for(let a of [-.25,.25])box(mats.black,o.at+a*o.w,mid,-.035,.035,H-.08,.055);box(mats.black,o.at,mid,-.035,o.w-.12,.04,.055);
    // Wrought-iron Juliet grill, curved repeated verticals and central scrolls.
    let z=.32;for(let i=-3;i<=3;i++){let a=o.at+i*(o.w+.15)/7;k.pipe(mats.black,xyz(a,o.lo+.12,z),xyz(a,o.lo+1.00,z),.015,6)}for(let y of [o.lo+.12,o.lo+1.00])k.pipe(mats.black,xyz(o.at-o.w*.6,y,z),xyz(o.at+o.w*.6,y,z),.021,8);
    k.curve(mats.black,[xyz(o.at-.20,o.lo+.2,z),xyz(o.at-.34,o.lo+.58,z),xyz(o.at,o.lo+.77,z),xyz(o.at+.34,o.lo+.58,z),xyz(o.at+.20,o.lo+.2,z)],.014);
   }
  }
  // Real half-round parapet crests at upper windows and curved corner buttresses.
  for(let o of openings.filter(o=>o.lo>4)){let pts=[];for(let i=0;i<=20;i++){let t=Math.PI*i/20;pts.push(xyz(o.at+Math.cos(t)*.70,8.0+Math.sin(t)*.48,.06))}k.curve(mats.trim,pts,.095)}
  for(let a of [-span/2+.19,span/2-.19]){box(mats.trim,a,4.60,.07,.38,7.2,.36);let pts=[xyz(a,1.0,.38),xyz(a,2.1,.20),xyz(a,4.0,.10),xyz(a,7.65,.08)];k.curve(mats.trim,pts,.12)}
  box(mats.trim,0,8.08,.055,span+.16,.2,.26);box(mats.cream,0,8.42,0,span,.47,.23)
 }
 // Door on southern short face; position inferred from published south-facing photos.
 const end=[{at:0,lo:1.1,hi:4.15,w:1.85,door:true},{at:0,lo:4.85,hi:7.54,w:1.48}];facade('z',1,w,halfD,end);
 facade('z',-1,w,halfD,[{at:0,lo:1.35,hi:3.85,w:1.4},{at:0,lo:4.85,hi:7.54,w:1.48}]);
 let side=[];for(let x of [-6.9,-2.35,2.35,6.9]){side.push({at:x,lo:1.54,hi:3.95,w:1.22},{at:x,lo:4.82,hi:7.42,w:1.22})}facade('x',1,d,halfW,side);facade('x',-1,d,halfW,side);
 k.box(mats.trim,0,8.05,0,w-.1,.22,d-.1);k.box(mats.dark,0,8.19,0,w-.36,.14,d-.36)
 // The exact published 2026 red radial doorway canopy is modelled in 3D.
 let canopyCenter=[0,4.53,halfD+.11],pts=[];for(let j=0;j<=16;j++){let t=Math.PI*j/16;pts.push([Math.cos(t)*1.48,4.45+Math.sin(t)*.13,halfD+.11+Math.sin(t)*1.32]);}
 let geom=new T.BufferGeometry(),a=[canopyCenter,...pts],idx=[];for(let i=1;i<a.length-1;i++)idx.push(0,i,i+1);geom.setAttribute('position',new T.Float32BufferAttribute(a.flat(),3));geom.setIndex(idx);geom.computeVertexNormals();geom.setAttribute('uv',new T.Float32BufferAttribute(a.flatMap(q=>[q[0],q[2]]),2));mats.redglass.side=T.DoubleSide;k.add(mats.redglass,geom);for(let i=0;i<pts.length;i++)k.pipe(mats.black,canopyCenter,pts[i],.023,8);k.curve(mats.black,pts,.038);for(let x of [-1.17,1.17])k.curve(mats.black,[[x,3.8,halfD+.08],[x,4.1,halfD+.47],[x*.86,4.5,halfD+.94]],.028)
 for(let i=0;i<3;i++)k.box(mats.cap,0,.13*(i+.5),halfD+.24+i*.15,2.75+i*.32,.13,.45+i*.25)
 // Documented 49.8m total, 9m mast. Base proportions and individual bands
 // are fitted approximately from source views, not a measured elevation.
 const z=-d*.19,x=0;
 k.cyl(mats.trim,x,8.58,z,3.05,2.90,.50,64);k.cyl(mats.cream,x,9.12,z,2.45,2.15,.85,64);k.cyl(mats.rust,x,9.66,z,2.15,2.12,.25,64);
 const low=9.8,top=39.72,rad=y=>2.12-(y-low)/(top-low)*.49;
 let cuts=[low,18.3,18.92,27.15,27.76,35.36,35.98,38.52,39.12,top];
 for(let i=1;i<cuts.length;i++){let a=cuts[i-1],b=cuts[i],col=[2,4,6,8].includes(i)?mats.rust:mats.shaft;k.cyl(col,x,(a+b)/2,z,rad(a),rad(b),b-a,64)}
 k.cyl(mats.rust,x,39.68,z,1.88,2.30,.64,64);k.cyl(mats.trim,x,40.20,z,2.33,2.43,.30,64);k.cyl(mats.rust,x,40.53,z,2.36,2.25,.36,64);k.cyl(mats.trim,x,40.8,z,2.28,2.28,.17,64)
 for(let j=0;j<20;j++){let t=j*Math.PI/10,c=Math.cos(t),s=Math.sin(t);k.curve(mats.rust,[[x+1.65*c,38.9,z+1.65*s],[x+1.84*c,39.28,z+1.84*s],[x+2.10*c,39.86,z+2.1*s]],.095)}
 for(let [y,r] of [[8.81,2.92],[40.88,2.18]]){let count=40,pts=[];for(let j=0;j<count;j++){let t=j*Math.PI*2/count,a=[x+r*Math.cos(t),y,z+r*Math.sin(t)];k.pipe(mats.black,a,[a[0],a[1]+.92,a[2]],.025,8);pts.push([a[0],a[1]+.92,a[2]])}k.curve(mats.black,pts,.027,true)}
 k.pipe(mats.black,[x,40.79,z],[x,49.8,z],.085,12);for(let [y,w] of [[43.1,1.10],[45.3,1.70],[47.1,2.20]]){k.pipe(mats.black,[x-w,y,z],[x+w,y,z],.035,8);k.pipe(mats.black,[x,y,z-w*.42],[x,y,z+w*.42],.031,8)}
 k.pipe(mats.black,[x-2.0,46.6,z],[x+2.0,48.5,z],.045,8);k.pipe(mats.black,[x-2.0,48.5,z],[x+2.0,46.6,z],.045,8);for(let j=0;j<4;j++){let t=j*Math.PI/2;k.pipe(mats.black,[x,48.2,z],[x+2.05*Math.cos(t),40.88,z+2.05*Math.sin(t)],.014,6)}
 k.finish();g.userData={osmWay:'440730276',documentedHeight:49.8,documentedMast:9,modeledAnnexWidth:w,modeledAnnexDepth:d,confidence:'mapped footprint and documented total height; decorative geometry and shaft location inferred from published views'};return g;
}
function makeContextBuildings(scene,mat,{excludeSouthernHeroes=false}={}){const g=new T.Group();g.name='OSM outer land context massing (review only, heights estimated)';let k=groupKit(g);
 for(let item of connectorSource.buildingContext){if(item.id==='440730276'||excludeSouthernHeroes&&['178410323','178410325'].includes(item.id))continue;let ring=item.en;if(ring.length<4)continue;let center=ring.reduce((a,p)=>[a[0]+p[0]/ring.length,a[1]+p[1]/ring.length],[0,0]);if(center[1]<10)continue;let h=parseFloat(item.tags.height||'0');if(!(h>0))h=(parseInt(item.tags['building:levels']||'6')||6)*3.65;h=Math.min(75,Math.max(7,h));let col=item.tags['name:en']?.includes('Bank')?mat.citywall:mat.citywall;
 const pos=[],uv=[],idx=[];for(let i=1;i<ring.length;i++){let a=ring[i-1],b=ring[i],q=[P(...a,-.25),P(...b,-.25),P(...a,h),P(...b,h)],l=length(a,b),off=pos.length/3;for(let v of q){pos.push(...v.toArray());uv.push(v.x/1.6,v.y/1.6)}idx.push(off,off+1,off+2,off+2,off+1,off+3)
 // Context bays provide depth/shadow, not exact historic facade reconstruction.
 if(l>5){let A=P(...a,0),B=P(...b,0),D=B.clone().sub(A),n=Math.max(2,Math.round(l/3.3)),u=D.clone().normalize(),normal=new T.Vector3(-u.z,0,u.x);let C=P(...center,0),M=A.clone().add(B).multiplyScalar(.5);if(normal.dot(M.clone().sub(C))<0)normal.negate();let yaw=Math.atan2(-u.z,u.x),floors=Math.max(2,Math.round(h/3.65)),fh=h/floors;for(let row=0;row<floors;row++){for(let j=0;j<n;j++){let p=A.clone().addScaledVector(D,(j+.5)/n).addScaledVector(normal,.025);p.y=(row+.52)*fh;k.box(mat.cityglass,...p.toArray(),Math.min(l/n*.53,1.58),fh*.59,.06,yaw)}if(row===0||row===floors-1){let p=A.clone().add(B).multiplyScalar(.5).addScaledVector(normal,.08);p.y=(row===0?.85:row+.98)*fh;k.box(mat.trim,...p.toArray(),l,.22,.16,yaw)}}}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();col.side=T.DoubleSide;k.add(col,geo);
 // Map-conforming roof surface closes massing; exact roof forms are not asserted.
 let roof=polygonMesh(ring,h,mat.roof,'mapped roof proxy '+item.id);g.add(roof);
 }
 k.finish();scene.add(g);return g}
function makeRoadContext(scene,mat){const g=new T.Group();g.name='mapped two-way East Zhongshan road context; widths estimated by lane count';let k=groupKit(g);for(let id of ['40301368','448931482','1298040469','1201643770','1255099056','178487027','178487028','1327579143','1255099061','1298335699']){let q=connectorSource.ways[id];if(!q)continue;let r=q.en;let rows=[];for(let i=0;i<r.length;i++){let p=r[i];if(p[1]<-95||p[1]>665)continue;let a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],d=length(a,b),nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,hw=(Number(q.tags.lanes)||3)*3.3/2;rows.push([[p[0]+nx*hw,p[1]+ny*hw,-.20],[p[0]-nx*hw,p[1]-ny*hw,-.20]])}
 if(rows.length>1)g.add(quadStrip(rows,mat.asphalt,'OSM way '+id));for(let i=1;i<r.length;i++){let a=r[i-1],b=r[i],D=length(a,b);if(Math.min(a[1],b[1])<-95||Math.max(a[1],b[1])>665)continue;let ux=(b[0]-a[0])/D,uy=(b[1]-a[1])/D,nx=-uy,ny=ux;for(let f=.5;f<D;f+=12){let e=a[0]+ux*f,s=a[1]+uy*f;for(let z of [-1.6,1.6]){let p=P(e+nx*z,s+ny*z,-.188),yaw=Math.atan2(ux,uy);k.box(mat.mark,...p.toArray(),.12,.012,Math.min(3.0,D-f+.2),yaw)}}}
 }
 k.finish();scene.add(g);return g}
function makeBankDetails(group,mat,rows,{rootY=0,deckY=-.13}={}){const g=new T.Group();g.name='source-inspired approximate continuous rail and promenade furnishing';group.add(g);let k=groupKit(g),random=seedRand(717);
 const top=(q,y,eOffset=0)=>P(q.shore-.48+eOffset,q.s,q.y+y).toArray();
 for(let i=1;i<rows.length;i++){let a=rows[i-1],b=rows[i];for(let y of [.23,.52,.79,1.10])k.pipe(mat.steel,top(a,y),top(b,y),y===1.10?.033:.018,8)}
 let s0=rows[0].s,s1=rows.at(-1).s;for(let s=s0+3;s<s1;s+=3.8){let q=connectorBand(s,{rootY,deckY}),v=top(q,0),y=q.y,prev=connectorBand(s-.55,{rootY,deckY}),next=connectorBand(s+.55,{rootY,deckY});k.pipe(mat.steel,top(q,.07,-.10),top(q,1.10),.027,8);k.pipe(mat.steel,top(prev,.12,-.16),top(next,1.10),.022,8);
 if(Math.floor((s-s0)/3.8)%2===0){let p=P(q.shore-.58,s,y+.53);k.box(mat.wall,...p.toArray(),.76,1.06,.53);p.y=y+1.07;k.box(mat.cap,...p.toArray(),.82,.095,.60)}
 }
 for(let s=s0+10;s<s1-8;s+=24){let q=connectorBand(s,{rootY,deckY});const v=P(q.shore-.84,s,q.y),x=v.x,z=v.z,y=v.y;k.cyl(mat.steel,x,y+.19,z,.17,.13,.38,16);k.cyl(mat.steel,x,y+1.92,z,.07,.044,3.52,12);k.cyl(mat.steel,x,y+3.68,z,.11,.14,.12,12);k.cyl(mat.lamp,x,y+3.98,z,.14,.20,.49,8);k.cyl(mat.steel,x,y+4.24,z,.22,.22,.08,8);k.cyl(mat.steel,x,y+4.34,z,.22,.04,.16,8)
 // low seating and raised planting on landward terrace, not the mapped walk strip.
 if(s<480&&q.center-q.west>6.0){let c=P(q.west+1.2,s,q.y),a=connectorBand(s-1.6,{rootY,deckY}),b=connectorBand(s+1.6,{rootY,deckY});if(q.center-q.west>8&&s>70){k.box(mat.wall,...[c.x,c.y+.40,c.z],1.45,.8,4.0);k.box(mat.grass,...[c.x,c.y+.82,c.z],1.22,.11,3.75);
   for(let j=0;j<7;j++){let Pp=[c.x+(random()-.5)*.8,c.y+.95+random()*.15,c.z+(random()-.5)*3];k.sphere(j%2?mat.leaf:mat.leaf2,...Pp,.32,.28,.40,10)}
 }else{k.box(mat.dark,c.x,c.y+.21,c.z,1.2,.42,3.2);for(let j=-2;j<=2;j++)k.box(mat.wood,c.x+j*.21,c.y+.45,c.z,.19,.075,3.2)}
 }
 }
 k.finish();return g}
function makeReviewPlanting(scene,mat){let g=new T.Group();g.name='review-only inferred planted western buffer; CC0 small twigs, positions not surveyed';scene.add(g);let k=groupKit(g),rnd=seedRand(174);
 const range=(a,b)=>a+(b-a)*rnd();
 function twig(p,sz,i){let g=new T.PlaneGeometry(sz,sz*.94);g.rotateY(range(0,6.283));g.rotateX(range(-1.3,1.3));g.rotateZ(range(0,6.283));g.translate(...p);k.add(mat.leafMaps[i%3],g)}
 for(let s=55;s<475;s+=11.75){let q=connectorBand(s),en=[q.west-2.0,s];if(roadDistance(en)<8.6||q.center-en[0]<6)continue;let p=P(...en,-.16),h=range(5.8,8.0),R=range(2.4,3.8),x=p.x,y=p.y,z=p.z,fork=[x+.14,y+h*.32,z-.12];k.pipe(mat.bark,[x,y,z],fork,range(.15,.23),10);
 const az=range(0,6.283);for(let j=0;j<7;j++){let a=az+j*2.399963+range(-.28,.28),dir=[Math.cos(a),Math.sin(a)],B=[x+dir[0]*R*.29,y+h*range(.44,.55),z+dir[1]*R*.29],C=[x+dir[0]*R*range(.62,.85),y+h*range(.66,.84),z+dir[1]*R*range(.62,.85)];k.pipe(mat.bark,fork,B,.079,8);k.pipe(mat.bark,B,C,.039,8);for(let j2=0;j2<7;j2++){let a2=a+range(-1.3,1.3),D=L(B,C,range(.4,.99)),F=[D[0]+Math.cos(a2)*R*range(.17,.37),D[1]+h*range(.0,.17),D[2]+Math.sin(a2)*R*range(.17,.37)];let d=Math.hypot(F[0]-x,F[2]-z);if(d>R){F[0]=x+(F[0]-x)*R/d;F[2]=z+(F[2]-z)*R/d}F[1]=Math.min(y+h*.95,F[1]);k.pipe(mat.bark,D,F,.016,7);for(let t=0;t<9;t++){let p=L(D,F,range(.35,1));twig([p[0]+range(-.23,.23),p[1]+range(-.2,.2),p[2]+range(-.23,.23)],range(.47,.80),j+j2+t)}}}
 for(let j=0;j<360;j++){let t=range(0,Math.PI*2),zz=range(-.95,.99),rr=Math.sqrt(1-zz*zz)*Math.pow(rnd(),.52)*R*.89,cy=y+h*.72;rr*=.88+.12*Math.sin(5*t+az);twig([x+Math.cos(t)*rr,cy+zz*h*.24,z+Math.sin(t)*rr],range(.49,.86),j)}
 }
 k.finish();return g}
export async function buildConnectorF03(scene,{rootY=0,deckY=-.13,textureBase='./private-assets/f03-textures/',includeContext=true,includeTower=true,includeRail=true,includeDeck=true,startAtSouthing=null,includeSouthernHeroes=false}={}){
 const root=new T.Group();root.name='F03 mapped connector prototype';scene.add(root);const mat=await texMaterials(textureBase),s0=startAtSouthing??CONNECTOR_ROWS[0].en[1],s1=CONNECTOR_ROWS.at(-1).en[1],ss=[s0-.60,s0];for(let s=Math.ceil(s0/2)*2;s<s1;s+=2)if(s>s0+.001)ss.push(s);for(let s=Math.ceil(s0/10)*10;s<s1;s+=10)for(let v of [s,s+.93])if(v>s0+.001&&v<s1-.001)ss.push(v);
 ss.push(s1,s1+.60);for(let r of CONNECTOR_ROWS)if(r.en[1]>s0&&r.en[1]<s1)ss.push(r.en[1]);ss.sort((a,b)=>a-b);const rows=ss.filter((s,i)=>!i||s-ss[i-1]>.0001).map(s=>connectorBand(s,{rootY,deckY}));
 const floors=[],decks=new T.Group();decks.name='F03 native broad authored floor band';root.add(decks);
 // One surface per band to avoid layered z-fighting; actual stripes observed,
 // repetition interval is authored. The native centerline remains geographic.
 if(includeDeck){let plain=[],dark=[],wall=[];for(let i=1;i<rows.length;i++){let a=rows[i-1],b=rows[i],pair=[[a.west,a.s,a.y],[a.east,a.s,a.y]],next=[[b.west,b.s,b.y],[b.east,b.s,b.y]],s=(a.s+b.s)/2;let color=s%10<.93?mat.stripe:mat.stone;
 let mesh=quadStrip([pair,next],color,'native F03 floor '+i);(color===mat.stripe?dark:plain).push(mesh.geometry);wall.push([[a.east,a.s,a.y],[a.east,a.s,deckY-3.55]],[[b.east,b.s,b.y],[b.east,b.s,deckY-3.55]]);
 }for(let [geo,material,label] of [[plain,mat.stone,'native F03 pale stone floor'],[dark,mat.stripe,'native F03 transverse dark stone floor']]){if(geo.length){let merged=mergeGeometries(geo,false);if(!merged)throw Error('F03 floor merge failed');let o=new T.Mesh(merged,material);o.name=label;o.receiveShadow=true;decks.add(o);floors.push(o);geo.forEach(x=>x.dispose())}}let wallRows=rows.map(a=>[[a.east,a.s,a.y],[a.east,a.s,deckY-3.55]]);decks.add(quadStrip(wallRows,mat.wall,'mapped shoreline vertical surface · grade inferred'))}
 if(includeRail)makeBankDetails(root,mat,rows,{rootY,deckY});
 const tower=includeTower?makeGutzlaffTower(mat):null;if(tower)root.add(tower)
 let context=null;if(includeContext){context=new T.Group();root.add(context);context.name='optional local OSM review context';let broad=rows.map(a=>[[a.west-220,a.s,rootY-.21],[a.west,a.s,a.y-.015]]);context.add(quadStrip(broad,mat.wall,'landward context ground plate'));makeRoadContext(context,mat);makeContextBuildings(context,mat,{excludeSouthernHeroes:includeSouthernHeroes});makeReviewPlanting(context,mat);}
 const southern=includeSouthernHeroes?makeSouthernHeritageHeroes(root,mat):null;root.updateMatrixWorld(true);return {root,mat,rows,floors,decks,tower,context,southern,source:connectorSource,length:CONNECTOR_LENGTH,limits:'OSM metric plan; widths, grades, rail/paving, plant positions inferred; no actual grade/access or full body collision claim'}
}

// Southern architectural pair: exact OSM front edge and building envelope;
// original clean physical forms from direct 2025/architectural photos. No
// photographic image is used as a diffuse facade. Heights/depths approximate.
export function makeSouthernHeritageHeroes(scene,mat){
 const root=new T.Group();root.name='F03B Bund No.1 Asia Building and No.2 Shanghai Club photo-morphology study';scene.add(root)
 const ivory=m(0xd0c7b5,.77,0,{map:mat.wall.map,normalMap:mat.wall.normalMap,normalScale:new T.Vector2(.11,.11),roughnessMap:mat.wall.roughnessMap}),stone=m(0xc5ac91,.79,0,{map:mat.wall.map,normalMap:mat.wall.normalMap,normalScale:new T.Vector2(.16,.16),roughnessMap:mat.wall.roughnessMap}),shadow=m(0x413b32,.80),column=m(0xb98d72,.63,0,{map:mat.shaft.map}),glass=m(0x31464b,.21,.35,{envMapIntensity:.35}),cream=m(0xe0d5bf,.76),redstone=m(0xb58a72,.69),roofmat=m(0x596360,.82),metal=m(0x252a2a,.48,.42);
 function build(id,frontEdge,isAsia){const item=connectorSource.buildingContext.find(b=>b.id===id),ring=item.en,A=ring[frontEdge],B=ring[frontEdge+1],W=length(A,B),half=W/2,center=L(A,B,.5),g=new T.Group();root.add(g);g.name=(isAsia?'Asia Building, No.1':'Shanghai Club, No.2')+' · OSM matched frontage';g.position.copy(P(...center,0));const xx=P(...B,0).sub(P(...A,0)).normalize(),zz=xx.clone().cross(up).normalize();g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx,up,zz));g.updateMatrixWorld(true);
 const k=groupKit(g),H=isAsia?31.8:25.4,upper=isAsia?30.9:24.0,bay=isAsia?W*.143:W*.121;
 // Source photos show tripartite front. Use segmented widths rather than
 // repeating one façade module across the entire historic building.
 const endWidth=isAsia?W*.295:W*.195,sideMid=(half+half-endWidth)/2,central=W-2*endWidth;
 const sideBays=isAsia?2:1,open=[];
 function opening(at,lo,hi,width,shape='rect',detail='standard'){open.push({at,lo,hi,w:width,shape,detail})}
 if(isAsia){for(let sign of [-1,1])for(let j of [-.25,.25]){let x=sign*sideMid+j*endWidth;opening(x,.85,4.2,2.4,'rect','base');opening(x,5.1,9.0,2.6,'arch','base');for(let y of [10.45,14.4,18.3,23.0,27.0])opening(x,y,y+2.55,2.05,'rect',y>=23?'pediment':'standard')}
 for(let j=-1;j<=1;j++){let x=j*central/3;opening(x,10.45,13.3,central/3-.72,'rect','loggia');opening(x,14.35,17.2,central/3-.72,'rect','loggia');opening(x,18.15,21.5,central/3-.80,'arch','loggia');opening(x,23.15,30.05,central/3-.64,'rect','deepLoggia')}
 opening(0,.35,8.35,3.8,'arch','main');for(let sign of [-1,1])opening(sign*central*.32,5.1,9.1,2.4,'arch','base');
 }else{for(let sign of [-1,1]){let x=sign*sideMid;opening(x,.55,2.95,2.65,'rect','base');opening(x,3.3,7.8,3.5,'arch','base');opening(x,9.15,13.25,2.5,'rect','pediment');opening(x,14.15,16.9,2.5,'rect','standard');opening(x,21.1,23.55,3.3,'arch','gable')}
 for(let j=-2;j<=2;j++){let x=j*central/5;opening(x,9.10,13.8,central/5*.57,'rect',j%2?'archPediment':'pediment');opening(x,14.25,17.1,central/5*.62,'rect','standard');for(let a of [-.24,0,.24])opening(x+a*central/5,21.10,23.50,central/5*.19,'arch','attic')}
 opening(0,.6,6.8,4.4,'arch','main');for(let sign of [-1,1]){opening(sign*central*.34,1.05,4.5,2.2,'rect','base');opening(sign*central*.34,5.05,7.2,2.0,'rect','base')}}
 function cutWidth(o,y){if(y<o.lo||y>o.hi)return 0;if(o.shape!=='arch')return o.w;let r=o.w/2,spring=o.hi-r;if(y<=spring)return o.w;return 2*Math.sqrt(Math.max(0,r*r-(y-spring)**2))}
 // Masonry apertures generated in thin horizontal courses. Back shell retains
 // physical depth and materials; no photo is stretched over these openings.
 let ys=[0,H];for(let y=.45;y<H;y+=.45)ys.push(y);for(let o of open){ys.push(o.lo,o.hi);if(o.shape==='arch')for(let i=0;i<16;i++)ys.push(o.hi-o.w/2+i*o.w/32)}
 ys.sort((a,b)=>a-b);for(let i=1;i<ys.length;i++){let lo=ys[i-1],hi=ys[i],y=(lo+hi)/2;if(hi-lo<.005)continue;let intervals=[[-half,half]];for(let o of open){let a=cutWidth(o,y);if(a<.002)continue;let l=o.at-a/2,r=o.at+a/2;intervals=intervals.flatMap(([p,q])=>q<=l||r<=p?[[p,q]]:[[p,Math.min(q,l)],[Math.max(p,r),q]].filter(t=>t[1]-t[0]>.005))}
 let col=y<(isAsia?9.8:8.4)?stone:ivory;for(let [a,b] of intervals){k.box(col,(a+b)/2,y,-.15,b-a,hi-lo-.012,.36);if(y<9.5)for(let x=a+.55;x<b-.1;x+=1.24){/* coarse rustication joints represented by course shadow gaps */}}}
 // Recessed windows with real geometric reveals and multi-pane mullions.
 for(let o of open){const h=o.hi-o.lo,mid=(o.lo+o.hi)/2,dep=o.detail.toLowerCase().includes('loggia')?.82:.27,r=o.w/2;
  for(let sign of [-1,1])k.box(cream,o.at+sign*(r+.10),mid,-.075,.16,h,.23)
  // Rectangular part & segmental arch fill are separate physical surfaces.
  if(o.shape==='arch'){let y0=o.hi-r;if(y0>o.lo)k.box(glass,o.at,(o.lo+y0)/2,-dep,o.w-.08,y0-o.lo,.05);let pts=[];for(let j=0;j<=24;j++){let a=Math.PI*j/24;pts.push([o.at+r*Math.cos(a),y0+r*Math.sin(a),.04])}k.curve(cream,pts,.095);let G=new T.BufferGeometry(),p=[[o.at,y0,-dep],...pts.map(p=>[p[0],p[1],-dep])],idx=[];for(let j=1;j<p.length-1;j++)idx.push(0,j,j+1);G.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));G.setIndex(idx);G.computeVertexNormals();G.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(v=>[v[0],v[1]]),2));glass.side=T.DoubleSide;k.add(glass,G)
   for(let j=-1;j<=1;j++){let x=o.at+j*o.w*.24,top=y0+Math.sqrt(Math.max(0,r*r-(x-o.at)**2));k.box(metal,x,(o.lo+top)/2,-dep+.028,.056,top-o.lo,.05)}
  }else{k.box(glass,o.at,mid,-dep,o.w-.05,h-.05,.06);for(let j=-1;j<=1;j++)k.box(metal,o.at+j*o.w*.24,mid,-dep+.034,.055,h,.06);k.box(metal,o.at,mid+.08,-dep+.034,o.w,.058,.06);k.box(cream,o.at,o.hi+.07,.04,o.w+.19,.13,.20)}
  k.box(cream,o.at,o.lo-.055,.06,o.w+.26,.12,.32)
  if(o.detail==='pediment'||o.detail==='archPediment'){let v=o.w*.65;let pts=o.detail==='pediment'?[[o.at-v,o.hi+.18,.17],[o.at,o.hi+.70,.17],[o.at+v,o.hi+.18,.17]]:Array.from({length:15},(_,j)=>{let t=Math.PI*j/14;return [o.at+Math.cos(t)*v,o.hi+.14+Math.sin(t)*.43,.17]});k.curve(cream,pts,.086)}
  if(o.detail.toLowerCase().includes('loggia')||(!isAsia&&o.lo>9&&o.lo<11)){let depth=.40,yy=o.lo+.52;k.box(cream,o.at,o.lo+.04,depth,o.w+.06,.13,.35);for(let j=-4;j<=4;j++){let x=o.at+j*o.w/9;k.cyl(cream,x,yy,depth,.065,.09,.75,10)}k.box(cream,o.at,o.lo+.94,depth,o.w+.06,.12,.18)}
 }
 // Explicit large-scale classical orders from source images.
 let pilasterY=isAsia?26.55:13.12,pilasterH=isAsia?7.1:8.25,columns=isAsia?[-central*.47,-central*.19,-central*.13,central*.13,central*.19,central*.47]:Array.from({length:6},(_,i)=>(i-2.5)*central/5.15);
 for(let x of columns){let y=pilasterY-pilasterH/2,r=isAsia?.35:.43;k.cyl(redstone,x,pilasterY,.45,r*1.05,r*.87,pilasterH,28);k.cyl(cream,x,y-.06,.45,r*1.18,r*1.18,.25,28);k.box(cream,x,y-.21,.45,r*2.7,.22,r*2.7);k.cyl(cream,x,y+pilasterH+.03,.45,r*1.07,r*1.28,.26,28);k.box(cream,x,y+pilasterH+.20,.45,r*2.8,.22,r*2.8);for(let sign of [-1,1]){let pts=[];for(let j=0;j<=25;j++){let t=j/25*4*Math.PI,rr=.15*(1-j/33);pts.push([x+sign*(r*.75+Math.cos(t)*rr),y+pilasterH+.03+Math.sin(t)*rr,.45+r])}k.curve(cream,pts,.035)}}
 for(let y of (isAsia?[.3,9.55,21.85,30.55,31.25]:[.3,8.35,18.15,20.23,24.5])){k.box(cream,0,y,.10,W+.12,.23,.46);k.box(ivory,0,y+.23,.15,W+.26,.11,.62);if(y>18)for(let x=-half+.25;x<half;x+=.55)k.box(cream,x,y-.15,.27,.25,.20,.27)}
 // prominent base arcade and decorative central portal.
 let rr=isAsia?2.45:2.55,cy=isAsia?7.8:5.7;let pts=[];for(let j=0;j<=26;j++){let t=Math.PI*j/26;pts.push([rr*Math.cos(t),cy+rr*.69*Math.sin(t),.67])}k.curve(cream,pts,.18);for(let sign of [-1,1]){let x=sign*(rr+.12);k.cyl(isAsia?column:cream,x,cy*.5,.70,.38,.34,cy,30);k.box(cream,x,.26,.70,1.18,.44,1.0);if(!isAsia){let oval=[];for(let j=0;j<=30;j++){let t=j*Math.PI*2/30;oval.push([sign*4.2+.65*Math.cos(t),6.3+.65*Math.sin(t),.13])}k.curve(cream,oval,.10,true);k.sphere(glass,sign*4.2,6.3,-.17,.54,.54,.03,18)}}
 // Two distinct silhouette pavilions; Asia's stepped segmental parapets,
 // Club's documented open Baroque cupolas and lantern caps.
 for(let sign of [-1,1]){let x=sign*sideMid;
 if(isAsia){for(let j=0;j<3;j++){let w=endWidth-1.1*j;k.box(cream,x,31.55+j*.62, -.85,w,.65,2.2-j*.35)}let pts=[];for(let j=0;j<=24;j++){let t=Math.PI*j/24;pts.push([x+Math.cos(t)*2.65,31.5+Math.sin(t)*1.12,-.14])}k.curve(ivory,pts,.12);k.box(glass,x,31.68,-.19,3.9,.45,.06);
 }else{let y=25.3,r=1.28;k.box(cream,x,y-.50,-.80,3.65,1.1,3.7);k.cyl(cream,x,y+.14,-.80,1.65,1.42,.34,8);for(let j=0;j<8;j++){let t=j*Math.PI/4;let X=x+Math.cos(t)*r,Z=-.80+Math.sin(t)*r;k.cyl(cream,X,y+1.75,Z,.14,.12,3.1,16);let a=t+Math.PI/4,A=[X,y+2.4,Z],B=[x+Math.cos(a)*r,y+2.4,-.80+Math.sin(a)*r],C=L(A,B,.5);C[1]=y+3.18;k.curve(cream,[A,C,B],.13)}
  k.cyl(cream,x,y+3.45,-.80,1.55,1.44,.32,24);k.sphere(cream,x,y+4.13,-.80,1.44,1.00,1.44,28);k.cyl(cream,x,y+5.23,-.80,.24,.14,.46,24);k.sphere(cream,x,y+5.66,-.80,.20,.37,.20,16);
 }}
 // Whole volume from exact OSM ring with non-front walls. Solid roofs/side
 // walls remain approximate; avoid duplicate generic front wall.
 const roof=polygonMesh(ring,H,roofmat,'mapped heritage roof proxy '+id);root.add(roof);
 for(let i=0;i<ring.length-1;i++){if(i===frontEdge)continue;let a=ring[i],b=ring[i+1],pos=[P(...a,0),P(...b,0),P(...a,H),P(...b,H)],G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos.flatMap(v=>v.toArray()),3));G.setIndex([0,1,2,1,3,2]);G.computeVertexNormals();G.setAttribute('uv',new T.Float32BufferAttribute([0,0,length(a,b)/1.6,0,0,H/1.6,length(a,b)/1.6,H/1.6],2));ivory.side=T.DoubleSide;let o=new T.Mesh(G,ivory);o.castShadow=true;o.receiveShadow=true;root.add(o)}
 // Dark unobtrusive rear of the east loggia at source-supported depth.
 k.box(shadow,0,H/2,-1.30,W-.22,H-.25,.12);
 k.finish();g.userData={osmWay:id,osmFrontEdge:frontEdge,frontWidthM:W,photoMorphology:isAsia?'three central arcades & upper paired columns, two end pavilions':'tripartite facade, six Ionic columns, twin Baroque cupolas',heightStatus:'authored proportions from photo, not surveyed'};return g;
 }
 const asia=build('178410323',2,true),club=build('178410325',4,false);return {root,asia,club}
}
