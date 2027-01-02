/** Source engineering north elevation placed within the exact existing mapped edge.
 * Numeric observations only; never embed an image/scan.
 */
import * as T from 'three';
import evidence from './reference/palace-engineering-v76.json' with {type:'json'};
const X=evidence.legacyBandM,Y=evidence.candidateBandM;
const ds=X.slice(1).map((x,i)=>(Y[i+1]-Y[i])/(x-X[i]));
// Positive monotone cubic slopes. Endpoint derivatives identity at ground/parapet,
// so no discontinuity with unchanged ground and retained roof/cupola.
const M=[1,...ds.slice(1).map((s,i)=>2*ds[i]*s/(ds[i]+s)),1];
export const PALACE_SURVEY_V76=evidence;
export function palaceSurveyHeightV76(y){
 if(!Number.isFinite(y))throw Error('Nonfinite Palace height');
 if(y<=X[0]||y>=X.at(-1))return {y,slope:1};
 let i=0;while(i<X.length-2&&y>X[i+1])i++;
 const h=X[i+1]-X[i],t=(y-X[i])/h,t2=t*t,t3=t2*t;
 return {y:(2*t3-3*t2+1)*Y[i]+(t3-2*t2+t)*h*M[i]+(-2*t3+3*t2)*Y[i+1]+(t3-t2)*h*M[i+1],
 slope:((6*t2-6*t)*Y[i]+(3*t2-4*t+1)*h*M[i]+(-6*t2+6*t)*Y[i+1]+(3*t2-2*t)*h*M[i+1])/h};
}
export function warpPalaceGeometryV76(g){
 const p=g.attributes.position,n=g.attributes.normal;if(!p||!n||p.count!==n.count)throw Error('Palace survey requires actual positions/normals');
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),q=palaceSurveyHeightV76(y);if(q.slope<=0)throw Error('Nonmonotone Palace profile');
  if(q.y!==y)p.setY(i,q.y);
  if(q.slope!==1){const x=n.getX(i),v=n.getY(i)/q.slope,z=n.getZ(i),l=Math.hypot(x,v,z);if(l>1e-8)n.setXYZ(i,x/l,v/l,z/l);}
 }
 p.needsUpdate=true;n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function palaceSurveyPlanV76(L){
 if(Math.abs(L-evidence.mappedStraightLengthM)>1e-5)throw Error('Palace survey exact mapped edge changed');
 const [a,b]=evidence.normalizedDrawingStraightX,s=L/(b-a),m=x=>(x-a)*s;
 const ctr=([l,r])=>m((l+r)/2),w=([l,r])=>(r-l)*s;
 const retail=evidence.eastRectangularOpeningsPx.map((v,i)=>({x:ctr(v),w:w(v),lo:.30,hi:4.85,shape:'rect',retail:true,omega:i%2===1,index:i}));
 const flank=evidence.centralFlankingArchesPx.map((v,i)=>({x:ctr(v),w:w(v),lo:.40,hi:4.42,shape:'arch',retail:false,portalFlank:true,index:i+6}));
 const portal={x:ctr(evidence.centralMainArchPx),w:w(evidence.centralMainArchPx),lo:.15,hi:4.98,shape:'arch',portal:true};
 const west=evidence.westLargeArchesPx.map((v,i)=>({x:ctr(v),w:w(v),lo:.22,hi:4.72,shape:'arch',retail:false,westArch:true,index:i+9}));
 const ground=[...retail,...flank,portal,...west].sort((a,b)=>a.x-b.x);
 if(ground.some((g,i)=>g.x-g.w/2<.1||g.x+g.w/2>L-.1||i&&g.x-g.w/2<ground[i-1].x+ground[i-1].w/2+.11))throw Error('Source normalized aperture intervals overlap');
 const bays=evidence.upperBayCentersPx.map((x,i)=>({x:m(x),w:i===6||i===7?1.52:1.75,i,archPair:evidence.upperArcPairIndices.includes(i)}));
 return {bays,retail,portal,ground,west,flank,h:28.7,lo:5.25,lightBands:evidence.candidateBandM.slice(1,-1),survey:true,canopyWidth:4.75,limits:evidence.limits};
}
