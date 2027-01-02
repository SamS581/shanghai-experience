// Architecturally grounded historic lower retail frontage. Source N11/N12
// primary street photographs only as reference, no site pixels or protected
// campaign art: shallow display geometry, independently typeset visible name.
import * as T from 'three';
import glyphs from './reference/palace-retail-v41-glyphs.json' with {type:'json'};
export function createPalaceRetailV41(make,{surveyV76=false}={}){
 const brass=make(0xa17e4b,.34,.68),bronze=make(0x51402b,.40,.60),dark=make(0x1f211e,.78),
  frame=make(0x3d3125,.52,.50),wall=make(0x53483a,.78),warm=make(0xc9ad7c,.51,0,{emissive:0xffdbab,emissiveIntensity:0}),
  strip=make(0xe4d2ad,.36,0,{emissive:0xffdbab,emissiveIntensity:0}),paper=make(0xbdb9a8,.61,0,{emissive:0xe9e1c5,emissiveIntensity:0}),
  steel=make(0x9da5a6,.23,.76),face=make(0xd9d9d3,.40,.10),black=make(0x242524,.47,.18),
  red=make(0x8f1716,.45,.03,{emissive:0xff211d,emissiveIntensity:0});
 const mats={brass,bronze,dark,frame,wall,warm,strip,paper,steel,face,black,red};let records=[];const surveyTransom=surveyV76?make(0xc9a66a,.68,0,{emissive:0xffd18c,emissiveIntensity:0}):null;
 function setMode(mode){const f=mode==='day'?0:mode==='night'?1:.78;warm.emissiveIntensity=.17*f;strip.emissiveIntensity=1.35*f;paper.emissiveIntensity=(surveyV76?1.12:.34)*f;red.emissiveIntensity=1.42*f;if(surveyTransom)surveyTransom.emissiveIntensity=1.25*f;}
 function geom(f,append,g,mat,x,y,z,angle=0){const matrix=f.basis.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),angle),new T.Vector3(1,1,1)));append(mat,g,matrix);}
 function rectHole(cx,cy,w,h,r){return [[cx-w/2+r,cy-h/2],[cx+w/2-r,cy-h/2],[cx+w/2,cy-h/2+r],[cx+w/2,cy+h/2-r],[cx+w/2-r,cy+h/2],[cx-w/2+r,cy+h/2],[cx-w/2,cy+h/2-r],[cx-w/2,cy-h/2+r]].map(x=>new T.Vector2(...x))}
 function emit(f,o,{box,append,glyphSign,glass}){
  const {x,w,lo,hi}=o,H=hi-lo,d=.46;
  const y=(q)=>lo+H*q;
  const zSurvey=z=>!surveyV76||z>=-.50?z:-.50+(z+.50)*.51;
  const b=(m,xx,yy,zz,ww,hh,dd)=>{if(!surveyV76){box(f,m,xx,yy,zz,ww,hh,dd);return;}const a=zSurvey(zz-dd/2),c=zSurvey(zz+dd/2);box(f,m,xx,yy,(a+c)/2,ww,hh,c-a);};
  const addSurvey=(a,ap,g,m,x,y,z,rot=0)=>geom(a,ap,g,m,x,y,zSurvey(z),rot);
  // Source actual shop window: large display below horizontal rail, smoked
  // transom zone, then shallow six pierced rectangular bronze compartments.
  b(wall,x,y(.5),-1.04,w+.05,H,.09);
  b(dark,x,y(.74),-.94,w-.03,H*.48,.06);
  b(brass,x,y(.516),-.40,w+.035,.075,.105);
  b(brass,x,y(.790),-.39,w+.035,.068,.085);
  b(brass,x,y(.97),-.40,w+.025,.075,.10);
  for(const k of [-1,1])b(frame,x+k*(w/2-.045),y(.50),-.39,.09,H,.105);
  b(frame,x,y(.016),-.39,w,.09,.115);
  const n=6,ww=w*.95,hh=H*.19,cy=y(.875);
  const S=new T.Shape([new T.Vector2(-ww/2,-hh/2),new T.Vector2(ww/2,-hh/2),new T.Vector2(ww/2,hh/2),new T.Vector2(-ww/2,hh/2)]);
  for(let j=0;j<n;j++){const xx=-ww/2+(j+.5)*ww/n;S.holes.push(new T.Path(rectHole(xx,0,ww/n*.62,hh*.72,.021)));}
  addSurvey(f,append,new T.ExtrudeGeometry(S,{depth:.024,bevelEnabled:false}),brass,x,cy,-.38);
  if(surveyTransom)for(let j=0;j<n;j++){const xx=x-ww/2+(j+.5)*ww/n;
   b(surveyTransom,xx,cy,-.70,ww/n*.77,hh*.81,.025);
   b(dark,xx,cy,-.65,ww/n*.27,hh*.46,.028);
  }
  // Three larger lower panes; thin warm metal shelf and interior luminaires.
  for(const k of [-1,1])b(brass,x+k*w*.17,y(.27),-.39,.045,H*.50,.075);
  b(bronze,x,y(.075),-.82,w-.12,.25,.42);
  b(strip,x,y(.49),-.84,w*.94,.038,.065);
  for(const k of [-1,1])b(strip,x+k*w*.44,y(.28),-.76,.028,H*.37,.055);
  if(o.omega){
   // Placeholder generic watch-like illustration is ORIGINAL geometry, not
   // the protected product photograph visible in source. No factual claims
   // about model or campaign. A cream rectangular display panel, generic
   // silvery circular bezel/watch face and straight dark strap behind glass.
   const bw=w*.53,bh=H*.43,r=Math.min(bw*.30,bh*.23),yy=y(.27);
   b(paper,x,yy,-.88,bw,bh,.035);
   b(black,x,yy+r*.96,-.851,r*.77,bh*.23,.009);
   b(black,x,yy-r*.96,-.851,r*.77,bh*.23,.009);
   addSurvey(f,append,new T.TorusGeometry(r,.024,8,40),steel,x,yy,-.839);
   addSurvey(f,append,new T.CircleGeometry(r*.94,40),face,x,yy,-.832);
   for(let j=0;j<12;j++){const a=j*Math.PI/6;addSurvey(f,append,new T.BoxGeometry(.020,r*.15,.007),black,x+Math.sin(a)*r*.75,yy+Math.cos(a)*r*.75,-.824,-a);}
   addSurvey(f,append,new T.BoxGeometry(.026,r*.54,.008),black,x-r*.13,yy+r*.24,-.821,.48);
   addSurvey(f,append,new T.BoxGeometry(.019,r*.70,.008),black,x+r*.20,yy+r*.27,-.82,-.64);
   glyphSign(f,glyphs.omega,red,x,y(.743),-.33,w*.23,H*.104,.012);
   glyphSign(f,glyphs.letters,red,x,y(.630),-.33,w*.77,H*.100,.013);
  }else{
   // Recessed neutral display panels and gold-edged cases, no invented
   // store-specific branding. Product detail stays small and abstract.
   for(let j=-1;j<=1;j++){
    const xx=x+j*w*.285;
    b(paper,xx,y(.255),-.90,w*.235,H*.37,.038);
    b(bronze,xx,y(.098),-.74,w*.22,.15,.30);
    for(const k of [-1,1])b(brass,xx+k*w*.111,y(.26),-.80,.025,H*.33,.052);
    b(strip,xx,y(.42),-.79,w*.20,.027,.054);
    for(let n=0;n<3;n++){const xi=xx+(n-1)*w*.06;b(dark,xi,y(.148),-.68,.07,.095,.07);addSurvey(f,append,new T.TorusGeometry(.023,.006,5,14),steel,xi,y(.168),-.64);}
   }
  }
  // Source HDR directional reflectance plus restrained transmitted interiors;
  // opaque/native existing aperture geometry remains outside this recess.
  b(glass,x,y(.5),-d,w-.085,H-.085,.028);
  records.push({x,w,lo,hi,omega:!!o.omega,upperGrilleHoles:n,recessM:d,transomFraction:.52});
 }
 return {emit,setMode,audit:()=>({retail:records.length,signs:records.filter(r=>r.omega).length,grilleHoles:records.reduce((n,r)=>n+r.upperGrilleHoles,0),records,limits:'Primary source N11/N12 lower frontage ratios; native aperture plan kept. Generic original display geometry, no exact interiors or copied advertisements.'})};
}
