// Architectural studies, not a directory of actual tenants.
// World positions use x east across the road, y up and s along the route.
export const businesses=[
 ['弄堂花房','FLOWERS',0x375143],['书间','BOOKS',0x723226],
 ['梧桐咖啡','COFFEE',0x2d483b],['晨光面包','BAKERY',0x8e482f],
 ['一盏茶','TEA',0x52654e],['光影','PHOTO',0x344351],
 ['木香','HOME',0x856249],['东里杂货','GROCERY',0x75463b]
]
export function shops({box,pole,oval,beam,face,leaf,signs,lime,apricot,glaze,glow,backlit,shades}){
 let seed=910
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const black=0x20201f,bronze=0xad8251,oak=0x885735,cream=0xe6d9bb
 const foliageColors=[0x47612e,0x617a35,0x243627,0x7d8f46]
 function planter(x,s,k){
 const clay=k%2?0x974d35:0x80766b
 pole(clay,x,.26,s,.51,.46,.51)
 pole(clay,x,.469,s,.585,.1,.585)
 pole(0x28251d,x,.523,s,.48,.03,.48)
 for(let j=0;j<21;j++){
 const a=j*2.39,r=rand()*.36
 leaf(foliageColors[j%4],x+Math.cos(a)*r,.63+rand()*.39,s+Math.sin(a)*r,.22,.52,.25,a,-.3-rand()*.86)
 }
 }
 function furniture(x,s){
 pole(black,x,.41,s,.064,.74,.064)
 pole(black,x,.084,s,.46,.07,.46)
 pole(oak,x,.8,s,.84,.065,.84)
 pole(cream,x,.897,s,.088,.133,.088)
 for(const dz of [-.7,.7]){
 const z=s+dz
 box(oak,x,.465,z,.41,.054,.4)
 for(let dx of [-.18,.18])for(let q of [-1,1]){
 const high=q*dz>0
 box(black,x+dx,high?.49:.25,z+q*.17,.032,high?.88:.44,.032)
 }
 for(let h of [.72,.85])box(oak,x,h,z+Math.sign(dz)*.17,.429,.083,.05)
 }
 }
 const products=[0xe9c277,0xab4430,0x635350,0xf6e3c5,0x53432e,0x88a093,0x805034,0xe1b26d]
 function shop(s,i,far){
 const kind=(i+8)%8,theme=businesses[kind][2]
 const floors=[2,2,2,3,2,3,2,2][kind],h=4+3.36*floors
 const finish=i%3===0?apricot:lime
 // Front at 11 m with open ground floor and four metres of visible room depth.
 box(finish,14.4,(h+4)/2,s,6.8,h-4,6)
 box(finish,15.46,2,s,1,4,6)
 box(0x715946,13,.08,s,4.27,.14,6)
 box(0x463222,12.95,3.54,s,4.3,.16,6)
 face(backlit,14.923,1.8,s,5.84,3.33)
 for(let side of [-1,1]){
 box(finish,13,1.98,s+side*2.9,4.5,4,.2)
 box(cream,10.94,1.9,s+side*2.85,.49,3.79,.32)
 box(0x6a6259,10.85,.38,s+side*2.85,.59,.63,.36)
 }
 for(let y of [4.08,h-.24,h])box(cream,10.96,y,s,.55,.18,6)
 for(let j=0;j<floors;j++)for(let k of [-1,1]){
 const z=s+k*1.35,y=5.81+j*3.36
 box(0x52493f,10.95,y,z,.16,2.14,1.58)
 box(shades[Math.floor(rand()*4)],10.847,y,z,.068,1.94,1.39)
 for(const off of [-.76,.76])box(cream,10.77,y,z+off,.21,2.12,.121)
 box(black,10.773,y,z,.08,1.94,.054)
 box(cream,10.76,y-1.08,z,.47,.136,1.84)
 box(cream,10.78,y+1.08,z,.3,.11,1.85)
 if(j===0&&kind%3===2){
 box(cream,10.35,4.56,z,1.32,.19,2.14)
 for(let n=0;n<12;n++)box(black,9.78,5.08,z-.975+n*.177,.029,.89,.029)
 box(black,9.78,5.54,z,.062,.07,2.07)
 for(let side of [-1,1])box(black,10.38,5.54,z+side*.98,1.24,.07,.058)
 }
 }
 box(theme,11.02,3.3,s,.19,.63,5.66)
 for(let k=0;k<=8;k++)box(black,11.12,1.61,s-2.67+k*.6675,.114,2.92,.066)
 for(let y of [.23,2.48,2.99])box(black,11.08,y,s,.151,.093,5.44)
 face(glaze,11.05,1.61,s,5.26,2.74)
 for(let z of [s-.09,s+.09])box(bronze,10.99,1.21,z,.07,.48,.042)
 const awning=kind%3!==1
 if(awning){
 for(let k=0;k<19;k++){
 const color=kind===2||kind===0?k%2?cream:theme:kind===3?0xc6ac88:theme
 box(color,10.24,3.34,s-2.61+k*.29,1.72,.062,.292,0,.303)
 box(color,9.425,2.983,s-2.61+k*.29,.054,.218,.292)
 }
 for(let side of [-1,1])beam(black,[11,2.5,-s+side*2.53],[9.46,3.03,-s+side*2.53],.032)
 }
 const ySign=awning?3.856:3.37
 box(theme,10.803,ySign,s,.21,.65,3.56)
 face(signs[kind],10.691,ySign,s,3.52,.62)
 if(!far){
 for(let level=0;level<4;level++){
 const y=.67+level*.5
 box(oak,14.57,y,s,.65,.063,5.32)
 for(let j=0;j<22;j++){
 const height=.14+rand()*.27
 box(products[Math.floor(rand()*8)],14.45,y+height/2+.033,s-2.46+j*.23,.21,height,.115+rand()*.088)
 }
 }
 for(let side of [-1,1]){
 const z=s+side*1.65
 box(oak,11.88,.55,z,.76,.81,1.87)
 box(cream,11.86,1,z,.91,.108,1.96)
 for(let n=-2;n<=2;n++){
 if(kind===3) oval(0xd99447,11.71,1.155,z+n*.31,.31,.149,.206)
 else box(products[(n+kind+3)%8],11.7,1.18,z+n*.31,.23,.248,.18)
 }
 for(let zz of [z-.82,z+.82])box(bronze,11.6,1.279,zz,.04,.47,.04)
 box(cream,11.87,1.52,z,.74,.044,1.73)
 }
 for(let dz of [-1.87,0,1.87]){
 pole(black,12.25,2.98,s+dz,.023,.93,.023)
 oval(glow,12.25,2.398,s+dz,.28,.31,.28)
 pole(bronze,12.25,2.524,s+dz,.33,.109,.33)
 }
 if(i%2===0){furniture(8.7,s-1.53);furniture(8.72,s+1.53)}
 planter(9.56,s+2.55,i)
 if(kind===0||kind===2)planter(9.12,s-2.58,i+1)
 }
 }
 box(0x998e7c,9.13,-.038,34,4.32,.15,113)
 for(let i=-3;i<=15;i++)shop(i*6,i,i<0||i>7)
}
