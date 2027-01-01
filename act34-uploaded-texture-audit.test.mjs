import test from 'node:test';import assert from 'node:assert/strict';import {auditUploadedTextureHandles} from './tools/act34-uploaded-texture-audit.js';
const texture=(w,h,extras={})=>({isTexture:true,image:{width:w,height:h},generateMipmaps:false,...extras});
test('actual handle dedup independent texture objects and exclude unuploaded refs',()=>{
 const a=texture(8,8,{generateMipmaps:true}),b=texture(8,8,{generateMipmaps:true}),c=texture(32,32),d=texture(4,4);
 const handle={},props=new Map([[a,{__webglTexture:handle}],[b,{__webglTexture:handle}],[d,{__webglTexture:{}}]]);
 const scene={traverse(f){f({material:{map:a,normalMap:b,roughnessMap:c,emissiveMap:d},name:'floor'})}};
 const r=auditUploadedTextureHandles(scene,{properties:props,info:{memory:{textures:3}}});assert.equal(r.uniqueDiscoveredWebGLTextureHandles,2);assert.equal(r.uploadedReferencedTextureObjects,3);assert.equal(r.sharedTextureObjects,1);assert.equal(r.conservativeDiscoveredUploadedBytes,(64+16+4+1)*4+16*4);assert.equal(r.undiscoveredRendererTextureCount,1);
});
test('compressed actual mip payload, unknown size and conflicts explicit',()=>{
 const a=texture(1024,512,{isCompressedTexture:true,mipmaps:[{data:new Uint8Array(128)},{data:new Uint8Array(32)}]}),b=texture(4,4),c={isTexture:true};
 const h={},p=new Map([[a,{__webglTexture:h}],[b,{__webglTexture:h}],[c,{__webglTexture:{}}]]);const scene={traverse(f){f({material:{map:a,normalMap:b,uniforms:{other:{value:c}}}})}};
 const r=auditUploadedTextureHandles(scene,{properties:p,info:{memory:{textures:2}}});assert.equal(r.conservativeDiscoveredUploadedBytes,160);assert.equal(r.conflictingHandleEstimates,1);assert.equal(r.unestimatedTextureObjects,1);
});
