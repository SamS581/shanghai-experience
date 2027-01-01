import * as T from 'three';
// Tool-only visual audit; assign stable ID to each native source material.
// Rendering a material-id pass does not change the live assembled scene.
export function contextMaterialMask(group,renderer,camera){
 const scratch=new T.Scene();scratch.background=new T.Color(0);
 const proxy=group.clone(true);scratch.add(proxy);
 // Inherits transform of source group. Clone has existing local rotation.
 const names=['background'],mats=[new T.MeshBasicMaterial({color:0,toneMapped:false})];
 proxy.traverse(o=>{if(!o.isMesh)return;let name=o.material.name;
  let id=names.indexOf(name);if(id<0){id=names.length;names.push(name);mats.push(new T.MeshBasicMaterial({color:new T.Color().setRGB(id/255,0,0),side:T.DoubleSide,toneMapped:false}));}
  o.material=mats[id];
 });
 const tone=renderer.toneMapping,space=renderer.outputColorSpace;
 renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.LinearSRGBColorSpace;
 renderer.render(scratch,camera);
 renderer.toneMapping=tone;renderer.outputColorSpace=space;
 for(const m of mats)m.dispose();
 return names;
}
