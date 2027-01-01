import * as T from 'three';
import {F09,wakeState,domainAudit} from './ferry-wake-f09-domain.js';
// V2: source-conditioned broken aerated ribbons, not simply higher uniform foam.
// Patch only an existing Water material's physically shaded surface. The rest
// of its shader, reflection projection, fog, masks, colors and all geometry
// remain original. Unsupported shader fails closed, never silently mutates.
const functions=`
uniform float f09Enable,f09Seconds;
uniform vec4 f09Bounds[3], f09Pose[3], f09Meta[3], f09Shape[3];
uniform vec4 f09Trail[39];
float f09Hash(vec2 p){return fract(sin(dot(mod(p,16384.),vec2(127.1,311.7)))*43758.5453);}
float f09Noise(vec2 p){vec2 b=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(f09Hash(b),f09Hash(b+vec2(1.,0.)),f.x),mix(f09Hash(b+vec2(0.,1.)),f09Hash(b+1.),f.x),f.y);}
vec4 f09WakeField(vec2 p){
 vec4 ret=vec4(0.);
 if(f09Enable<.5)return ret;
 // Each actor contributes only within a conservative world-space bounding box.
 for(int i=0;i<3;i++){
  vec4 meta=f09Meta[i],shape=f09Shape[i];if(meta.w<=.0001)continue;
  vec4 b=f09Bounds[i];if(p.x<b.x||p.y<b.y||p.x>b.z||p.y>b.w)continue;
  vec4 pos=f09Pose[i];vec2 axis=pos.zw, right=vec2(axis.y,-axis.x);
  vec2 rel=p-pos.xy;float along=dot(rel,axis),cross=dot(rel,right),absx=abs(cross);
  float hb=meta.x,hl=meta.y;vec2 slope=vec2(0.);
  float sideFoam=0.,damp=0.,foam=0.;
  // Near-hull displaced side water: taper the bow/stern, not a floating line.
  // Local axis points aft (positive along), matching authored stern history.
  float rounded=smoothstep(.72,1.08,abs(along)/hl);
  float hullEdge=hb*mix(1.,.51,rounded);
  float outer=absx-hullEdge;float sideEnvelope=smoothstep(-.05,.31,outer)*(1.-smoothstep(1.7,3.8,outer))*(1.-smoothstep(.88,1.15,abs(along)/hl));
  if(sideEnvelope>.001){
   float n=f09Noise(p*2.7+vec2(f09Seconds*.12,0.))*.65+f09Noise(p*7.5)*.35;
   float tips=mix(.22,1.,smoothstep(.18,.84,abs(along)/hl));float phase=outer*6.6+along*.21+n*2.6;
   slope+=right*sign(cross)*(.11*cos(phase))*sideEnvelope*shape.y;
   sideFoam=sideEnvelope*exp(-max(0.,outer)*2.1)*tips*smoothstep(.42,.70,n)*.65*shape.y;
  }
  // Recover the nearest actual segment of the past stern trajectory.
  float best=1.e12,dist=-1.,signedSide=0.,pastPower=0.;vec2 tdir=axis, ndir=right;
  for(int j=0;j<12;j++){
   int k=i*13+j;vec4 a=f09Trail[k],q=f09Trail[k+1];if(q.z<0.)continue;
   vec2 d=q.xy-a.xy;float l2=max(dot(d,d),.000001);float u=clamp(dot(p-a.xy,d)/l2,0.,1.);vec2 r=p-(a.xy+u*d);float rr=dot(r,r);
   if(rr<best){best=rr;dist=mix(a.z,q.z,u);pastPower=mix(a.w,q.w,u);tdir=d*inversesqrt(l2);ndir=vec2(tdir.y,-tdir.x);signedSide=dot(r,ndir);}
  }
  // Exclude forward-of-stern and beyond final segment caps. A short
  // smooth connected fade across the first 0.6m avoids a painted cut line.
  if(dist>=0.&&pastPower>.001&&best<1500.){
   vec4 end=f09Trail[i*13],first=f09Trail[i*13+1];
   vec2 atStart=p-end.xy, trailAxis=normalize(first.xy-end.xy+vec2(.000001,0.));
   int lastIndex=i*13+int(meta.z)-1;vec4 last=f09Trail[lastIndex],prev=f09Trail[lastIndex-1];
   vec2 tailDir=normalize(last.xy-prev.xy+vec2(.000001,0.));
   float cap=smoothstep(-.75,.65,dot(atStart,trailAxis))*(1.-smoothstep(-2.,1.5,dot(p-last.xy,tailDir)));
   float x=abs(signedSide),fade=1.-smoothstep(51.,71.5,dist);
   float outerW=hb*.72+shape.z*dist;
   if(x<outerW+5.&&cap*fade>.0001){
    // Turbulent core suppresses short ambient waves. Two real-scale
    // disordered, interwoven white strands at stern merge and disperse.
    float n0=f09Noise(p*.82+vec2(f09Seconds*.08,-f09Seconds*.04));
    float n1=f09Noise(p*3.0+vec2(f09Seconds*.31,f09Seconds*.17));
    float n2=f09Noise(p*8.6+vec2(-f09Seconds*.08,f09Seconds*.2));
    float n=mix(n0,n1,.48);
    float strand=hb*(.35+.10*sin(dist*.54+n0*5.))+dist*.024;
    float w=hb*.26+.045*dist;
    float twin=exp(-pow((signedSide-strand)/(w+.001),2.))+exp(-pow((signedSide+strand)/(w+.001),2.));
    float broad=exp(-pow(x/(hb*.65+dist*.034),2.));
    float ragged=sin(dist*2.3+signedSide*1.6+n0*8.5)+.46*sin(dist*4.5-signedSide*2.3+n1*6.);
    float fil=exp(-abs(ragged)*4.3);
    float breakup=smoothstep(.36,.79,.64*n+.36*n2);
    float near=exp(-dist*.061),trail=exp(-dist*.036);
    float mixFoam=min(.92,(.44*twin+ .20*broad)*near*(.60+.40*breakup) + .47*broad*trail*fil*breakup);
    float coreDamping=.70*trail;
    if(i==0){
      // The contemporary ferry photo shows two irregular merging streams
      // of white aeration, curving and breaking into smaller lace-like
      // filaments. Avoid changing the independently accepted cargo wake.
      float twist=.52*sin(dist*.91+n0*4.4)+.27*sin(dist*.37+n1*3.4);
      float center=hb*(.35+.09*sin(dist*.42+n0*4.))+dist*.022;
      float narrow=.35+dist*.015;
      float leftRidge=exp(-pow((signedSide+center-twist)/narrow,2.));
      float rightRidge=exp(-pow((signedSide-center+twist*.73)/narrow,2.));
      float leftFork=exp(-pow((signedSide+center*.44+.48*sin(dist*1.14+n0*4.))/(narrow*.65+.12),2.));
      float rightFork=exp(-pow((signedSide-center*.48-.47*sin(dist*.96+n0*3.6))/(narrow*.62+.12),2.));
      float winding=max(max(leftRidge,rightRidge),.66*max(leftFork,rightFork));
      float structure=sin(dist*1.91+signedSide*1.42+n0*8.3)+.53*sin(dist*3.37-signedSide*2.48+n1*4.8);
      float lace=exp(-abs(structure)*1.76);
      float holes=smoothstep(.22,.62,.56*n0+.27*n1+.17*n2);
      float density=.12*broad*near+.13*twin*near*(.3+.7*breakup);
      // Discrete brighter foam strands surrounded by dark water gaps. They
      // merge near stern, then decay considerably sooner than wave crests.
      mixFoam=min(.92,density+.78*winding*near*(.56+.44*holes)+.51*broad*trail*lace*holes*exp(-dist*.026));
      coreDamping=(.38+.19*n0)*trail;
    }
    foam=cap*fade*pastPower*shape.x*mixFoam;
    damp=cap*fade*pastPower*broad*coreDamping;
    // Outer crest packet: coherent, nonwhite warped V, real reflection
    // responds to surface-normal perturbation rather than pasted foam.
    float c=x-outerW;
    float edge=exp(-pow(c/(.8+dist*.045),2.));
    float inner=exp(-pow((x-(outerW*.66))/(1.3+dist*.024),2.));
    float phase=dist*1.38+x*.86+n0*1.4-f09Seconds*.24;
    float wave=cap*fade*pastPower*(edge*.19+inner*.065)*sin(phase);
    slope+=ndir*sign(signedSide)*wave+tdir*(.055*edge*cap*fade*pastPower*cos(phase*.92));
    // Turbulence adds fine locally realistic curl slopes, but not broad
    // background reflection noise.
    slope+=cap*fade*pastPower*broad*trail*(ndir*(n1-.50)*.20+tdir*(n2-.50)*.14);
   }
  }
  float actWeight=meta.w;ret.xy+=slope*actWeight;ret.z=max(ret.z,max(foam,sideFoam)*actWeight);ret.w=max(ret.w,damp*actWeight);
 }
 ret.xy=clamp(ret.xy,vec2(-.36),vec2(.36));ret.z=clamp(ret.z,0.,.86);ret.w=clamp(ret.w,0.,.76);return ret;
}
`;
const normal=/vec3\s+surfaceNormal\s*=\s*normalize\([^;]+\)\s*;/;
const outgoing=/vec3\s+outgoingLight\s*=\s*albedo\s*;/;
export function installF09WakeV2(water,{enabled=true,traffic=true}={}){
 const mat=water?.material??water;if(!mat?.isShaderMaterial||typeof mat.fragmentShader!=='string')throw Error('F09 requires Three Water shader material');
 const original=mat.fragmentShader;
 if(original.includes('f09WakeField'))throw Error('F09 is already installed');
 if(!normal.test(original)||!outgoing.test(original)||!original.includes('varying vec4 worldPosition;')||!original.includes('void main()'))throw Error('F09 incompatible water shader; original kept');
 const bounds=F09.actors.map(()=>new T.Vector4()),pose=F09.actors.map(()=>new T.Vector4()),meta=F09.actors.map(()=>new T.Vector4()),shape=F09.actors.map(()=>new T.Vector4()),trail=Array.from({length:39},()=>new T.Vector4());
 const uniforms={f09Enable:{value:enabled?1:0},f09Seconds:{value:0},f09Bounds:{value:bounds},f09Pose:{value:pose},f09Meta:{value:meta},f09Shape:{value:shape},f09Trail:{value:trail}};
 for(let name of Object.keys(uniforms))if(mat.uniforms[name])throw Error('F09 uniform collision; original kept');
 let patched=original.replace('void main()',functions+'\nvoid main()').replace(normal,m=>m+`
 vec4 f09Effect=f09WakeField(worldPosition.xz);
 if(abs(f09Effect.x)+abs(f09Effect.y)+f09Effect.w>.00001){
  surfaceNormal=normalize(vec3(surfaceNormal.x*(1.-f09Effect.w)+f09Effect.x,surfaceNormal.y,surfaceNormal.z*(1.-f09Effect.w)+f09Effect.y));
 }`).replace(outgoing,m=>m+`
 // Foam is a rough aerated water surface, not a second translucent object.
 // Ambient reflected sky and local sunlight tint the water's foam.
 if(f09Effect.z>.00001){vec3 tint=vec3(.62,.67,.64)*(.30+.54*clamp(max(max(sunColor.r,sunColor.g),sunColor.b),0.,1.))+reflectionSample*.16;outgoingLight=mix(outgoingLight,tint,f09Effect.z);}
 `);
 Object.assign(mat.uniforms,uniforms);mat.fragmentShader=patched;mat.needsUpdate=true;
 function update(seconds,{traffic:includeTraffic=traffic}={}){
  const state=wakeState(seconds,includeTraffic);uniforms.f09Seconds.value=seconds;
  for(let i=0;i<state.length;i++){
   let s=state[i],v=s.v;bounds[i].fromArray(s.bounds);pose[i].set(s.p.x,s.p.z,Math.sin(s.p.yaw),Math.cos(s.p.yaw));meta[i].set(v.beam/2,v.length/2,s.count,s.active);shape[i].set(v.foam,v.side,v.spread,v.range);
   s.points.forEach((q,j)=>trail[i*13+j].set(q.xz[0],q.xz[1],q.d,q.power));
  }
  return state;
 }
 function setEnabled(v){uniforms.f09Enable.value=v?1:0;}
 function restore(){mat.fragmentShader=original;for(let key of Object.keys(uniforms))delete mat.uniforms[key];mat.needsUpdate=true;}
 update(0);return {update,setEnabled,restore,audit:domainAudit,uniforms};
}
