// Exact small native remediator stays in initial skyline code, not deferred ferry.
export {removeMappedDongchangProxy} from './.slice-components-f02/ferry-city-conflict.js';
// Deferred shared skyline runtime. This import starts the existing exact preview; only call with correct flags after loader readiness.
export async function startSkylinePreview(flags){Object.assign(window,flags);await import('./pudong-preview-v31.js');if(!window.pudongReview)throw Error('Missing built skyline review');return window.pudongReview;}
