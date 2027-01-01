// One renderer owns the shared decoder workers. Dispose only after all consuming loads finish.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const owners=new WeakMap();
export function getStaticLoaders(renderer, decoderRoot='./decoders/') {
  if(owners.has(renderer)) return owners.get(renderer);
  const ktx2=new KTX2Loader().setTranscoderPath(decoderRoot+'basis/');
  ktx2.detectSupport(renderer);
  const draco=new DRACOLoader().setDecoderPath(decoderRoot+'draco/gltf/');
  const gltf=new GLTFLoader().setKTX2Loader(ktx2).setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  const entry={gltf,ktx2,draco,dispose(){ktx2.dispose();draco.dispose();owners.delete(renderer)}};
  owners.set(renderer,entry);return entry;
}
