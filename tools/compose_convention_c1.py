from pathlib import Path
import hashlib,argparse
PIN={'act34-roam-v89-ferry-cabin.js':'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd',
'act34-roam-v89-ferry-cabin.html':'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59',
'pudong-preview-v49-smaa.js':'a4bd6501ccdc0d22114dfe735ba76fa0e6cac33eeacae77f498e5e70262a78e7',
'.slice-components-waterfront-v3/pudong-waterfront-quality.js':'475c1c5441250963aa2846b1fe97d72b1a391617f699177824b2e3410b8433fb'}
def once(s,a,b):
 if s.count(a)!=1: raise ValueError('C1 unique source mismatch: '+a[:60])
 return s.replace(a,b,1)
def compose(root):
 for n,h in PIN.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('C1 exact source changed '+n)
 w=(root/'.slice-components-waterfront-v3/pudong-waterfront-quality.js').read_text()
 w="import {wrapGlobeC1,wrapStoneC1} from '../convention-c1-shaders.js';\n"+w
 w=once(w,"atlasURL='./private-assets/pudong-waterfront-globes-v3.png'","atlasURL='./private-assets/pudong-waterfront-globes-v3.png',conventionC1Review=false")
 w=once(w,"const phase={value:0},all=new Map(),unmerged=[];","const phase={value:0},all=new Map(),unmerged=[];let c1Building=false;const c1Hall=new Map(),c1Rows=[],c1Globe=[];")
 w=once(w,"if(!all.has(m))all.set(m,[]);all.get(m).push(geo);","const dest=c1Building?c1Hall:all;if(!dest.has(m))dest.set(m,[]);dest.get(m).push(geo);")
 w=once(w,"g.add(obj);unmerged.push(obj);","g.add(obj);unmerged.push(obj);if(conventionC1Review)c1Globe.push(wrapGlobeC1(gm,c,r));")
 w=once(w,"const edge=[[579.12,-241.74],[558.28,-223.36],[543.99,-204.26],[534.8,-185.15],[530.6,-166.24]];","const edge=[[579.12,-241.74],[558.28,-223.36],[543.99,-204.26],[534.8,-185.15],[530.6,-166.24]];const beforeHall=new Map([...all].map(([m,a])=>[m,a.length]));function buildHall(C1){")
 w=once(w,"[13.2,1.0,1.8]","[C1?17.75:13.2,1.0,1.8]")
 w=once(w,"const x=(j+.5)*w,gw=w*.65,gh=14.7,start=13.7;","const x=(j+.5)*w,gw=w*.65,gh=C1?10.15:14.7,start=C1?18.25:13.7,lowH=C1?13.10:8.45,lowY=C1?10.275:7.95;")
 w=once(w,"face(f,rect(w,9.15),stone,x,8.06,-.10,.85);","face(f,rect(w,C1?14.26:9.15),stone,x,C1?10.615:8.06,-.10,.85);")
 w=once(w,"face(f,rect(gw,8.45),baseGlass,x,7.95,.80,.04);","face(f,rect(gw,lowH),baseGlass,x,lowY,.80,.04);")
 w=once(w,"upper.lineTo(w/2,15.3);upper.lineTo(-w/2,15.3);","upper.lineTo(w/2,C1?10.75:15.3);upper.lineTo(-w/2,C1?10.75:15.3);")
 w=once(w,"face(f,rect(.105,8.42),metal,x+off,7.95,.90,.05);","face(f,rect(.105,lowH-.03),metal,x+off,lowY,.90,.05);")
 w=once(w,"for(const y of [5.15,8.0,10.7,17.4,21.3,25.1])face(f,rect(gw,.115),metal,x,y,y<13?.90:-.05,.09)","for(const y of (C1?[5.15,8.8,12.7,16.25,21.6,24.5]:[5.15,8.0,10.7,17.4,21.3,25.1]))face(f,rect(gw,.115),metal,x,y,y<(C1?17.75:13)?.90:-.05,.09)")
 w=once(w,"add(new T.CylinderGeometry(.70,.80,25.9,16).translate(pp.x,15.5,pp.z),litStone);","if(!C1)add(new T.CylinderGeometry(.70,.80,25.9,16).translate(pp.x,15.5,pp.z),litStone);else{const Pm=new T.Matrix4().makeBasis(f.u,f.v,f.n);Pm.setPosition(pp.x,15.5,pp.z);add(new T.BoxGeometry(1.34,25.9,1.19),litStone,Pm);for(const off of [-.50,0,.50]){const M=Pm.clone();M.setPosition(pp.clone().addScaledVector(f.u,off).addScaledVector(f.n,.565).setY(15.5));add(new T.BoxGeometry(.115,24.4,.15),litStone,M);}}")
 # use unchanged original box cap at original exterior silhouette limits; candidate stepped, source supported.
 w=once(w,"for(const y of [3.15,4.4,28.2,29.05]){const M=R.clone();M.setPosition(pp.x,y,pp.z);add(new T.BoxGeometry(1.82,.70,1.75),litStone,M)}","for(const y of [3.15,4.4,28.2,29.05]){const M=R.clone();M.setPosition(pp.x,y,pp.z);if(!C1)add(new T.BoxGeometry(1.82,.70,1.75),litStone,M);else for(const [dy,W,H,D] of [[-.27,1.52,.16,1.43],[-.08,1.74,.22,1.64],[.18,1.82,.34,1.75]]){const Q=M.clone();Q.setPosition(pp.x,y+dy,pp.z);add(new T.BoxGeometry(W,H,D),litStone,Q)}}")
 w=once(w," // Museum's solid white granite shell"," }buildHall(false);const afterHall=new Map([...all].map(([m,a])=>[m,a.length]));if(conventionC1Review){c1Building=true;buildHall(true);c1Building=false;}\n // Museum's solid white granite shell")
 old="const mixed=gs.some(x=>x.index===null)&&gs.some(x=>x.index!==null);"
 new="""let c1Geometry=null;if(conventionC1Review&&c1Hall.has(m)){const parts=gs.slice(0,beforeHall.get(m)||0).concat(c1Hall.get(m),gs.slice(afterHall.get(m)||0));const mixedC=parts.some(x=>x.index===null)&&parts.some(x=>x.index!==null);const arrC=mixedC?parts.map(x=>x.index?x.toNonIndexed():x):parts;c1Geometry=mergeGeometries(arrC);if(!c1Geometry)throw Error('C1 hall candidate geometry incompatible '+m.name);c1Geometry.computeBoundingSphere();for(const q of arrC)if(!parts.includes(q))q.dispose();for(const q of c1Hall.get(m))q.dispose();}
  const mixed=gs.some(x=>x.index===null)&&gs.some(x=>x.index!==null);"""
 w=once(w,old,new)
 w=once(w,"g.add(new T.Mesh(mesh,m));for(const q of gs)","const owner=new T.Mesh(mesh,m);g.add(owner);if(c1Geometry)c1Rows.push({owner,src:mesh,next:c1Geometry});for(const q of gs)")
 w=once(w,"const metrics={triangles:","const c1Stone=conventionC1Review?[[stone,'wall'],[litStone,'pilaster'],[band,'plinth']].map(([m,role])=>wrapStoneC1(m,role,phase)):[];let c1State={geometry:false,glazing:false,stone:false};function c1Audit(){return {requested:conventionC1Review,state:{...c1State},rows:c1Rows.map(({owner,src,next})=>({name:owner.material.name,sourceTri:(src.index?.count||src.attributes.position.count)/3,candidateTri:(next.index?.count||next.attributes.position.count)/3,sourceIdentity:owner.geometry===src})),globe:c1Globe.map(x=>x.audit()),stone:c1Stone.map(x=>x.audit()),sourceRestored:!Object.values(c1State).some(Boolean)&&c1Rows.every(x=>x.owner.geometry===x.src)&&c1Globe.every(x=>x.audit().restored)&&c1Stone.every(x=>x.audit().restored),exactGlobeShell:true,addedRenderPasses:0}}function setC1(state){if(!conventionC1Review)throw Error('C1 explicit review required');const geometry=!!state.geometry,glazing=!!state.glazing,stone=!!state.stone;for(const x of c1Rows){if(x.owner.geometry!==(c1State.geometry?x.next:x.src))throw Error('C1 hall geometry ownership changed');x.owner.geometry=geometry?x.next:x.src;}for(const x of c1Globe)x.setEnabled(glazing);for(const x of c1Stone)x.setEnabled(stone);c1State={geometry,glazing,stone};return c1Audit();}const metrics={triangles:")
 w=once(w,"return {group:g,metrics,setMode(mode)","return {group:g,metrics,c1Audit,setC1,setMode(mode)")
 (root/'.slice-components-waterfront-v3/pudong-waterfront-quality-c1.js').write_text(w)
 p=(root/'pudong-preview-v49-smaa.js').read_text()
 p=once(p,"./.slice-components-waterfront-v3/pudong-waterfront-quality.js","./.slice-components-waterfront-v3/pudong-waterfront-quality-c1.js")
 p=once(p,"{atlasURL:'./private-assets/pudong-waterfront-globes-v3.png'}","{atlasURL:'./private-assets/pudong-waterfront-globes-v3.png',conventionC1Review:params.get('conventionC1')==='review'}")
 p=once(p,"window.pudongReview={","window.pudongReview={conventionC1Audit:()=>riverHeroes?.c1Audit?.()??null,setConventionC1:s=>{if(!riverHeroes?.setC1)throw Error('Convention C1 not initialized');return riverHeroes.setC1(s);},")
 (root/'pudong-preview-v49-convention-c1.js').write_text(p)
 s=(root/'act34-roam-v89-ferry-cabin.js').read_text()
 s=once(s,"./pudong-preview-v49-smaa.js","./pudong-preview-v49-convention-c1.js")
 s=once(s,"window.act34BootTrace.push('review exposed');window.act34Review={","window.act34BootTrace.push('review exposed');window.act34Review={conventionC1Audit:()=>R.conventionC1Audit(),setConventionC1:s=>R.setConventionC1(s),")
 h=once((root/'act34-roam-v89-ferry-cabin.html').read_text(),"act34-roam-v89-ferry-cabin.js","act34-roam-v89-convention-c1.js")
 (root/'act34-roam-v89-convention-c1.js').write_text(s);(root/'act34-roam-v89-convention-c1.html').write_text(h)
 print('C1 derivative sha',hashlib.sha256(s.encode()).hexdigest(),hashlib.sha256(w.encode()).hexdigest(),hashlib.sha256(p.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);compose(p.parse_args().root)
