import {stageSurfaces} from './staged-surfaces-v48.js';
import levels from './v48-private/levels.json' with {type:'json'};
const surfaces=stageSurfaces(levels,{base:location.href});
try{await import('./act34-roam-v47-wet-film.js')}finally{surfaces.detach()}
const review=window.act34Review;
review.surfaceAudit=surfaces.audit;
review.prepareSurfaces=surfaces.upgrade;
addEventListener('pagehide',e=>{if(!e.persisted)surfaces.dispose()});
if(!new URLSearchParams(location.search).has('bootonly')){
 requestAnimationFrame(()=>requestAnimationFrame(()=>void surfaces.upgrade()));
}
