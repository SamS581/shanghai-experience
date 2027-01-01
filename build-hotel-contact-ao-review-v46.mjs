/** Generate optional sibling entry from exact V46; root default never changed. */
import fs from 'node:fs';import crypto from 'node:crypto';
const source='act34-roam-v46-reversible-seam.js',target='act34-roam-v46-hotel-contact-ao-review.js';
const original=fs.readFileSync(source,'utf8'),sha=crypto.createHash('sha256').update(original).digest('hex');
if(sha!=='834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7')throw Error('wrong V46 source '+sha);
let code=original;
const patch=(a,b)=>{if(code.split(a).length!==2)throw Error('V46 AO patch anchor missing or repeated: '+a.slice(0,100));code=code.replace(a,b);};
patch("import {reverseSeamCrossing,", "import {installHotelContactAO,fetchHotelContactAO} from './hotel-contact-ao.js';\nimport {reverseSeamCrossing,");
const anchor="window.act34BootTrace.push('review exposed');";
patch(anchor,`let hotelContactAO=null,hotelContactAOError=null;
const screenAOActive=()=>!!R.physicalLighting30?.audit()?.ao||!!R.physicalLighting30?.audit()?.options?.ao||(R.composer?.passes??[]).some(p=>p.enabled!==false&&/N8AO|SSAO|GTAO|HBAO/i.test(p.constructor?.name??''));
if(query.get('hotelContactAO')==='review'){
 try{
  if(screenAOActive())throw Error('Contact AO requires screen AO off in the exact V46 pipeline');
  const {manifest,load}=await fetchHotelContactAO({assetRoot:'hotel-contact-ao-assets/',manifestSHA256:'791baa684beb0f875beec2a837aac5a3b97ab35d92aad05cf533e2da35bde768'});
  hotelContactAO=await installHotelContactAO(wgroup,{manifest,load,rootScene:scene,screenAOEnabled:false,strength:0});
  if(R.physicalLighting30){
   const set=R.physicalLighting30.setOptions.bind(R.physicalLighting30);
   R.physicalLighting30.setOptions=options=>{if(options.ao&&hotelContactAO?.audit().installed)throw Error('Do not combine screen and local contact AO');return set(options);};
  }
 }catch(e){hotelContactAOError=String(e);console.warn('Optional contact AO not installed; original V46 retained',e);}
}
window.act34HotelContactAO={status:()=>({requested:query.get('hotelContactAO'),error:hotelContactAOError,screenAOActive:screenAOActive(),controller:hotelContactAO?.audit()??null}),
 setStrength:x=>{if(!hotelContactAO?.audit().installed||screenAOActive())throw Error('Contact AO unavailable or screen AO active');hotelContactAO.setStrength(x);return hotelContactAO.audit();},
 restore:()=>hotelContactAO?.restore()};
`+anchor);
fs.writeFileSync(target,code);
const html=fs.readFileSync('act34-roam-v46-reversible-seam.html','utf8'),next=html.replace('staged-dist/act34-roam-v46-reversible-seam.js','staged-dist/act34-roam-v46-hotel-contact-ao-review.js');if(next===html)throw Error('HTML patch anchor missing');fs.writeFileSync('act34-roam-v46-hotel-contact-ao-review.html',next);
console.log('Generated independent optional V46 AO review from',sha);
