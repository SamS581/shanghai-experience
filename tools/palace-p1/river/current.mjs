// Keep the existing planar camera and world-space dispersion spectrum.
// Reproject outgoing directions with that camera's texture matrix.
export function riverTrial(water){
 const m=water.material
 if(!m.uniforms.textureMatrix||!m.uniforms.riverV4Phase)throw Error('Expected V52 water')
 const active=m.uniforms.currentR3={value:0}
 const token='vec3 outgoingLight = albedo;'
 if(m.fragmentShader.split(token).length!==2)throw Error('Unexpected water shader')
 m.fragmentShader='uniform float currentR3; uniform mat4 textureMatrix;\n'+m.fragmentShader.replace(token,`
 if(currentR3>.5 && riverOvercast<.5){
   vec2 axis=normalize(-eyeDirection.xz), tangent=vec2(axis.y,-axis.x);
   float grazing=eyeDirection.y;
   vec2 p=worldPosition.xz;
   // Filtered long-wave packet, advected independently of the shorter chop.
   vec2 packet=waveSlope(p,vec2(.56,.82),13.7,.018,1.4)
              +waveSlope(p,vec2(.94,-.36),9.1,.022,4.9)
              +waveSlope(p,vec2(.04,.99),4.45,.012,5.8);
   vec2 resolved=packet*.81+.094*slope;
   // Suppress unresolved cross-pixel changes at grazing angles.
   float footprintR=max(length(dFdx(p)),length(dFdy(p)));
   float fineR=1.-smoothstep(.45,5.,footprintR);
   resolved*=mix(.3,1.,fineR);
   float face=dot(axis,resolved);
   float spread=dot(tangent,resolved);
   float patchR=chopNoise(p*.081+vec2(.074,-.041)*time);
   float sigma=(.035+.019*mix(.5,patchR,fineR))*mix(.75,1.,smoothstep(0.,.07,grazing));
   float wsum=0.;
   vec3 avg=vec3(0.);
   // Deterministic, stratified samples of a distribution of unresolved facets.
   for(int i=0;i<23;i++){
     float u=(float(i)+.5)/23.;
     float v=fract((float(i)+.5)*.61803399);
     float a=face-.24*grazing+(u-.5)*4.6*sigma;
     float b=spread*.7+(v-.5)*4.6*sigma;
     vec2 tilt=a*axis+b*tangent;
     vec3 N=normalize(vec3(-tilt.x,1.,-tilt.y));
     vec3 D=reflect(-eyeDirection,N);
     vec4 uvq=textureMatrix*vec4(D,0.);
     vec2 uv=uvq.xy/max(.001,uvq.w);
     float edgeR=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
     float maskR=smoothstep(0.,.017,edgeR)*smoothstep(.001,.035,D.y)*step(.001,uvq.w);
     float cosR=max(0.,dot(eyeDirection,N));
     float F=.0204+.9796*pow(1.-cosR,5.);
     float weightR=exp(-10.58*dot(vec2(u,v)-.5,vec2(u,v)-.5))*cosR;
     // Integrate a small elliptical footprint without modifying the source
     // reflection texture, its mip levels or the fallback renderer.
     vec2 radiusR=vec2(.0017,.0041)*(1.35-.5*fineR);
     vec3 radiance=.25*(
       texture2D(mirrorSampler,uv+radiusR*vec2(.38,1.)).rgb+
       texture2D(mirrorSampler,uv+radiusR*vec2(-.38,-1.)).rgb+
       texture2D(mirrorSampler,uv+radiusR*vec2(-1.,.38)).rgb+
       texture2D(mirrorSampler,uv+radiusR*vec2(1.,-.38)).rgb);
     // Missing directions outside the mirror frustum carry low confidence.
     weightR*=.17+.83*maskR;
     radiance/=1.+.10*max(max(radiance.r,radiance.g),radiance.b);
     avg+=weightR*mix(waterColor*.14,radiance,F*maskR);
     wsum+=weightR;
   }
   avg/=max(.001,wsum);
   float Y=dot(avg,vec3(.2126,.7152,.0722));
   float boost=mix(1.26,2.95,riverV4Phase);
   vec3 response=max(vec3(0.),mix(vec3(Y),avg,1.+.23*riverV4Phase))*(boost/(1.+.44*Y))+waterColor*.045;
   albedo=mix(albedo,response,mix(.72,.88,riverV4Phase));
 }
 vec3 outgoingLight = albedo;`)
 return active
}
