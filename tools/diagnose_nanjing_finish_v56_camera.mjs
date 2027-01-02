import fs from 'node:fs';
import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]??'.'),report=process.argv[3]??path.join(root,'private-review/v96-architecture-day-fixed/report.json');
const T=await import(pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')));
const {makeFinishModules,lookupFinish56}=await import(pathToFileURL(path.join(root,'nanjing-paving-v56.js')));
const plan=JSON.parse(fs.readFileSync(root+'/reference/nanjing-east-approach-v1.json')),b=JSON.parse(fs.readFileSync(root+'/reference/bund-frame.json')),r=JSON.parse(fs.readFileSync(report));
const [ae,as]=b.frame.anchorEN,Y=-.1119999960064888,ts=makeFinishModules(),pos=[],uv=[],ix=[],across=18;
for(let i=0;i<plan.rows.length;i++){let p=plan.rows[i],lo=Math.max(-11.5,p.limits[0]+.85),hi=Math.min(8.7,p.limits[1]-.85);for(let j=0;j<=across;j++){let l=lo+(hi-lo)*j/across;pos.push(ae-p.center[0]-p.normal[0]*l,Y,-320-(p.center[1]+p.normal[1]*l-as));uv.push(l/2.8,p.arc/2.8);}if(i)for(let j=0;j<across;j++){let a=(i-1)*(across+1)+j,b=i*(across+1)+j;ix.push(a,b,a+1,b,b+1,a+1);}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);let mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));mesh.updateMatrixWorld();let out={};
for(let [name,bearing,pitch] of [['palace',195,4],['peace',287,14]]){let f=r.frames.find(f=>f.name===name&&f.variant==='joint');let w=640,h=410,camera=new T.PerspectiveCamera(51,w/h,.08,18000);camera.position.fromArray(f.view.camera);let az=bearing*Math.PI/180,el=pitch*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.updateMatrixWorld();let ray=new T.Raycaster(),samples=[];for(let y=285;y<h;y+=2)for(let x=0;x<w;x+=2){ray.setFromCamera(new T.Vector2((x+.5)/w*2-1,1-(y+.5)/h*2),camera);const hit=ray.intersectObject(mesh,false)[0];if(hit){let [l,arc]=hit.uv.toArray().map(a=>a*2.8);if(Math.abs(l)>6.7||arc<2||arc>78)continue;let v=lookupFinish56(ts,l,arc),edge=Math.min(v.within[0],v.within[1],v.extent[0]-v.within[0],v.extent[1]-v.within[1]);if(edge>.025)samples.push([x,y,v.finish,hit.distance,l,arc]);}}
out[name]=samples;}
console.log(JSON.stringify(out));
