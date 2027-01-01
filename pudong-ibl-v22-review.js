// Independent east-only review with the same native city, shader options and
// private assets as the integrated Act34 entry. No western scene/ferry extras;
// this isolates glass appearance and reflection without a memory-heavy root.
import * as T from 'three';
import {removeMappedDongchangProxy} from './.slice-components-f02/ferry-city-conflict.js';
window.PUDONG_CITY_REMEDIATOR=(city,sha)=>removeMappedDongchangProxy(city,T,{apply:true,sourceSHA256:sha});
window.PUDONG_CONTEXT_TRIAL=true;window.PUDONG_RIVER_HEROES=true;window.PUDONG_ATMOSPHERE=true;
window.PUDONG_ARCHITECTURAL_VARIANT=true;window.PUDONG_IFC_LIGHT_TRIAL=true;window.PUDONG_LOCAL_LIGHT_TRIAL=true;window.PUDONG_MULTICHART_TRIAL=true;window.PUDONG_SKY_STUDY=true;window.PUDONG_WATER_STUDY=true;window.PUDONG_DAY_BALANCE=true;window.PUDONG_BLUEHOUR_STUDY=true;
window.PUDONG_CONTEXT_ARCHITECTURE=true;window.PUDONG_CFIC_TRIAL=true;window.PUDONG_RIVER_CHOP=true;window.PUDONG_BANK_LIFE=true;window.PUDONG_RIVER_HERO2=true;
window.PUDONG_PRIVATE_GLB_URL='./private-assets/pudong-architectural-heroes-meshopt.glb';window.PUDONG_NIGHT_PANELS_URL='./private-assets/pudong-night-panels.jpg';window.PUDONG_BANK_PLANTING_URL='./private-assets/bank-tree-components.json';
await import('./pudong-preview-v22.js');
