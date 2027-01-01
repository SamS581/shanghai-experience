// Module-loader foundation only. No renderer/scene starts on import; caller must use readiness coordinator.
export {createRoamController,headingVector,EYE_HEIGHT_M,WALK_SPEED_MPS} from './unified-roam-v25.js';
export {toWorld,fromWorld,bundFrame} from './bund-frame.js';
export {createBundleCoordinator,validateManifest} from './streaming-bundle-coordinator.js';
// Explicit dynamic imports are separate esbuild chunks. Visible scene entry is gated by external adapters.
export const loadSkylineModules=()=>import('./streaming-skyline-modules.js');
export const loadWestModules=()=>import('./streaming-west-modules.js');
export const loadFerryModules=()=>import('./streaming-ferry-modules.js');
export const loadPeopleModules=()=>import('./streaming-people-modules.js');
