// Coordinates use +s along the walk. The ferry target is on the far bank.
export const beats=[
 {range:[0,28],target:[-18.25,12,28],lines:[
  'Look up at that curved corner.',
  'László Hudec designed these apartments in 1924.',
  'Down at street level, the shop windows sit well back from the arches.',
  'See how that gives you a sheltered pavement right under the building?']},
 {range:[104,132],target:[-12,5,126],lines:[
  'Follow the rail to the next bend.',
  'Each turn gives you a slightly different view across the pond.',
  'Pick out the edge of the roof above the water.',
  'As the daylight fades, the lights trace out the curve of its eaves.']},
 {range:[321,383],target:[15.45,42,388],lines:[
  'Can you see the clock above the waterfront?',
  'From down here you can count the columns and pick out individual windows.',
  'Keep that scale in mind for the crossing.',
  'From the river, the whole street will fit into one view.']},
 {range:[481,505],target:[-92,130,1150],lines:[
  'Pick a tower and watch it against the railing.',
  'As we cross, the buildings seem to slide past each other.',
  'Take a look back when you feel like it.',
  'The Bund is beginning to flatten into one long line of stone.']},
 {range:[510,596],target:[0,145,1264],lines:[
  'Look up from the walkway and trace the edges of the towers.',
  'It gets harder to compare their heights the closer you stand to them.',
  'Soon we’ll see this same stretch of river from the hundred and eighteenth floor.']}
]
export const cueSeconds=line=>.34+line.trim().split(/\s+/).length/2.42
export function gazeScore(target,view){
 const [x,y,s]=target,dx=x-view.x,dy=y-view.y,ds=s-view.worldS
 const horizontal=Math.cos(view.pitch)
 return (horizontal*(ds*Math.cos(view.yaw)-dx*Math.sin(view.yaw))+dy*Math.sin(view.pitch))/Math.max(.001,Math.hypot(dx,dy,ds))
}
export function narrator(){
 const seen=new Set()
 let active=-1,index=0,elapsed=0,fixation=0,away=0,paused=false,previous=-1
 function reset(){
  active=-1;index=0;elapsed=0;fixation=0;away=0;paused=false
 }
 return function tick(dt,view){
  const i=view.act,beat=beats[i],s=view.s
  const result={caption:'',action:'',beat:i,index:0}
  const [start,end]=beat.range
  if(i!==previous){fixation=0;previous=i}
  if(active>=0&&(i!==active||s<start-5||s>end+23)){
   result.action='cancel';reset();return result
  }
  const score=gazeScore(beat.target,view)
  if(active<0){
   const beforeCrossing=i===3&&view.worldS-s<120
   if(beforeCrossing||seen.has(i)||s<start||s>end||score<.63){fixation=0;return result}
   fixation+=dt
   if(fixation<.45)return result
   active=i;seen.add(i);result.action='speak'
  }
  // A wider cone after activation and a short grace period avoid jitter.
  if(score<.04&&i!==3)away+=dt
  else if(score>.24||i===3)away=0
  if(away>=1.15&&!paused){paused=true;result.action='pause'}
  if(paused&&away===0){paused=false;result.action='resume'}
  if(paused)return result
  elapsed+=dt
  const duration=cueSeconds(beat.lines[index])
  const finished=view.voiceDone===true&&elapsed>1.2
  if(finished||elapsed>=duration+(view.speaking?4:0)){
   elapsed=0;index++
   if(index>=beat.lines.length){reset();result.action='cancel';return result}
   result.action='speak'
  }
  result.index=index;result.caption=beat.lines[index]
  return result
 }
}
