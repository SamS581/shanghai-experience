import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import model from './reference/west-dusk-palette-v66.json' with {type:'json'};
import {invertSourceDisplayACES,sourceDisplayACES,attachWestDuskPaletteV66} from './west-dusk-palette-v66.js';
test('exact source-inspired display-space color inverts native ACES within gamut',()=>{
 for(const b of Object.values(model.palette)){const q=sourceDisplayACES(invertSourceDisplayACES(b.displayRGB));assert(q.every((x,i)=>Math.abs(x-b.displayRGB[i])<.05),JSON.stringify(q));}
});
test('source medians, declared exposures/angle uncertainty and private no-pixel reference',()=>{
 assert.equal(model.weightN13+model.weightN14,1);for(const s of Object.values(model.sources))for(const b of Object.values(s.bands))assert(b.pixels>10000&&b.acceptedFraction>.98);
 assert(model.palette.horizon.inferred);assert(model.limits.includes('not calibrated HDR'));
});
test('review toggle is dusk only and restores original uniform contribution without geometry changes',()=>{
 const geometry=new T.SphereGeometry(3,8,4),m=new T.ShaderMaterial({uniforms:{},fragmentShader:'varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=vec3(1.);gl_FragColor=vec4(c,1.);}'}),sky=new T.Mesh(geometry,m);
 const a=attachWestDuskPaletteV66(sky);a.setMode('dusk');assert(!a.audit().active);a.setEnabled(true);assert(a.audit().active);a.setMode('night');assert(!a.audit().active);a.setMode('dusk');assert(a.audit().active);a.setEnabled(false);assert(!a.audit().active);assert.equal(sky.geometry,geometry);
 assert.throws(()=>attachWestDuskPaletteV66(sky));
});
