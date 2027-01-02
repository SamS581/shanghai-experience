// Source-model-derived material atlas. Fetch only during explicit optional review.
// Private generated atlas; content pinned; fail closed to native geometry.
export const WEST_TERMINUS_ATLAS_PIN=Object.freeze({
 path:'reference/west-terminus-lod-atlas.json',
 bytes:782431,
 sha256:'ff130c9db32b0654cd48a526ed8aa6c11c6223a452fd65330f293cf45a5aee8a',
 schema:1,sourceTriangles:246880,width:2048,height:1080,faces:23
});
export async function fetchWestTerminusAtlas({base,fetcher=globalThis.fetch,subtle=globalThis.crypto?.subtle,pin=WEST_TERMINUS_ATLAS_PIN}={}){
 if(!base||!fetcher||!subtle)throw Error('Missing local verified atlas loader');
 const url=new URL(pin.path,base);
 if(url.origin!==new URL(base).origin)throw Error('Atlas origin differs from scene');
 const response=await fetcher(url.href,{redirect:'error',cache:'default'});
 if(!response.ok)throw Error('Atlas HTTP '+response.status);
 const data=await response.arrayBuffer();
 if(data.byteLength!==pin.bytes)throw Error('Atlas byte count mismatch');
 const digest=Array.from(new Uint8Array(await subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
 if(digest!==pin.sha256)throw Error('Atlas SHA256 mismatch');
 const atlas=JSON.parse(new TextDecoder().decode(data));
 if(atlas.schema!==pin.schema||atlas.sourceTriangles!==pin.sourceTriangles||atlas.width!==pin.width||atlas.height!==pin.height||atlas.faces?.length!==pin.faces)throw Error('Atlas schema mismatch');
 return atlas;
}
