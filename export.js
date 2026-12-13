import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
export function save(name,data,type){
  const a=document.createElement('a');a.href=typeof data==='string'&&data.startsWith('data:')?data:URL.createObjectURL(new Blob([data],{type}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
export const glb=(obj,name)=>new GLTFExporter().parse(obj,r=>save(name+'.glb',r,'model/gltf-binary'),e=>console.error(e),{binary:true});
export const stl=(obj,name)=>save(name+'.stl',new STLExporter().parse(obj,{binary:true}),'model/stl');
export const json=(spec,name)=>save(name+'.json',JSON.stringify(spec,null,2),'application/json');
