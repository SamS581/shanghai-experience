import * as T from 'three';
// Appearance-only Kelvin-style wake and turbulent wash. No measured fluid
// simulation, propulsion inference, or fixed photographic decal. Geometry
// lives at river surface rather than following vessel heave.
export function createF04Wake(){
 const group=new T.Group();group.name='F04 waterline wake study';
 const g=new T.PlaneGeometry(66,76,1,1);g.rotateX(-Math.PI/2);g.translate(0,0,43);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:{value:0},amount:{value:0},color:{value:new T.Color(0xcfdfe0)}},
  vertexShader:`varying vec3 local;void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,amount;uniform vec3 color;varying vec3 local;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
  void main(){float z=max(local.z-12.,0.);float x=abs(local.x);float advance=z*.21;
   float fade=smoothstep(0.,2.8,z)*(1.-smoothstep(52.,70.,z));
   // Fine divergent wakes: widened gradually beyond the stern.
   float arm=x-(5.0+advance);float corr=.32+.019*z;
   float thin=exp(-pow(arm/(corr+.12),2.));
   float broad=exp(-pow((arm-1.6)/(corr*2.9+.3),2.));
   float ripple=pow(.5+.5*cos(z*2.04-x*2.27-time*.75),4.);
   float v=n(vec2(local.x*3.1,local.z*1.88+time*.6))*.64+n(vec2(local.x*.72,local.z*.54+time*.2))*.36;
   float center=exp(-pow(local.x/(2.2+z*.055),2.))*exp(-z*.058);
   float propWash=center*smoothstep(.43,.75,v)*(.62+.25*sin(z*.4-time*2.1));
   float a=amount*fade*(thin*(.41+.34*v)+broad*ripple*.21+propWash*.53);
   if(a<.006)discard;gl_FragColor=vec4(color,a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const mesh=new T.Mesh(g,m);mesh.renderOrder=3;mesh.frustumCulled=false;group.add(mesh);
 return {group,update(t,pose,waterY,elapsed=t*82){group.position.set(pose.x,waterY+.018,pose.z);group.rotation.y=pose.yaw;m.uniforms.time.value=elapsed;m.uniforms.amount.value=Math.sin(Math.PI*Math.max(0,Math.min(1,t)))**.6;group.visible=t>.001&&t<.999;}};
}
