import assert from 'node:assert/strict';
import {sourceRGBToRadiance,radianceToSourceRGB} from './pudong-mirae-hybrid-v92.js';
for(const rgb of [[72,86,100],[80,94,101],[106,127,113],[28,39,45],[128,24,58],[246,137,170],[187,210,170]]){const v=sourceRGBToRadiance(rgb),q=radianceToSourceRGB(v);assert(v.every(x=>Number.isFinite(x)&&x>=0));assert(Math.max(...q.map((x,i)=>Math.abs(x-rgb[i])))<2,JSON.stringify({rgb,v,q}));}
console.log('PASS source display RGB ACES preimage round-trip under preview exposure; not measured absolute radiance');
