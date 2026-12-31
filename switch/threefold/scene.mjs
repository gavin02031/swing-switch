// ThreeFold uses its own Three.js revision. The source game stays on r180;
// standard GLB files are the boundary between them.
import * as T from 'three'
import { loadGLTF } from 'threefold/authoring'
import { readFileSync } from 'node:fs'

export const id='swing_city_conversion'
export const stage=false
export const views={
  street:{eye:[-1.5,3,18],target:[-1.5,2,2],fov:44},
  summit:{eye:[100,475,310],target:[94,445,270],fov:44}
}
export default async function scene(){
  const file=new URL('./generated/manifest.json',import.meta.url)
  const manifest=JSON.parse(readFileSync(file,'utf8'))
  if(manifest.schema!==1||!manifest.parts?.length)throw Error('Run export.mjs first')
  const root=new T.Group()
  for(const part of manifest.parts){
    if(!/^city-\d{4,}\.glb$/.test(part.name))throw Error('Invalid city part '+part.name)
    const gltf=await loadGLTF(new URL('./generated/'+part.name,import.meta.url))
    root.add(gltf.scene)
  }
  root.add(new T.HemisphereLight(0xc9c5ff,0x765566,1.5))
  const sun=new T.DirectionalLight(0xffc099,2)
  sun.position.set(.26,.225,-.94).multiplyScalar(100)
  root.add(sun)
  return root
}
