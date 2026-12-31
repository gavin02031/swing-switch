import * as T from 'three'
const displayToLinear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
const geometryAttributes=['position','normal','color','uv','uv1','uv2','tangent']
function inherited(source,predicate){
  for(let o=source;o;o=o.parent)if(predicate(o))return true
  return false
}
function surface(source){
  const src=source.material
  if(!src||Array.isArray(src))return null
  if(src.isMeshStandardMaterial||src.isMeshBasicMaterial||src.isMeshPhongMaterial||src.isMeshLambertMaterial)
    return {material:src,approximation:false}
  // Swing's wash shader paints display-space tint x card. The original GLSL
  // remains untouched; only its fallback for the Defold material is created.
  if(!src.isShaderMaterial||!src.vertexColors||!source.geometry.attributes.color)return null
  const map=src.userData.cutoutMap??src.uniforms?.card?.value
  const texture=map?.isTexture&&!map.isDataArrayTexture&&!map.isRenderTargetTexture?map.clone():null
  if(texture)texture.colorSpace=T.SRGBColorSpace
  const material=new T.MeshStandardMaterial({
    name:src.name||'Swing wash fallback',color:0xffffff,vertexColors:true,map:texture,
    roughness:.88,metalness:0,side:src.side,transparent:src.transparent,
    opacity:src.uniforms?.coverage?.value??1,
    alphaTest:texture?(src.userData.cutoff??src.uniforms?.cutoff?.value??0):0,
    depthWrite:src.depthWrite
  })
  return {material,approximation:true}
}
export function portableMesh(source){
  if(!source.isMesh)return {reason:'non-mesh render primitive'}
  if(source.isSkinnedMesh||source.isInstancedMesh||source.geometry.isInstancedBufferGeometry)
    return {reason:'rig or instance conversion pending'}
  if(inherited(source,o=>o.userData.dynamic===true||o.material?.defines?.IN_MOTION))return {reason:'runtime motion pending'}
  if(inherited(source,o=>!o.visible))return {reason:'initially hidden (LOD or effect)'}
  const original=source.geometry
  if(Object.keys(original.morphAttributes).length)return {reason:'morph animation pending'}
  if(!original.attributes.position?.array)return {reason:'CPU geometry missing'}
  const converted=surface(source)
  if(!converted)return {reason:'unsupported material'}
  const g=new T.BufferGeometry()
  // Export complete original geometry, not its current runtime LOD drawRange.
  g.setIndex(original.index)
  for(const name of geometryAttributes){
    const attr=original.attributes[name]
    if(!attr)continue
    if(!attr.array && !attr.isInterleavedBufferAttribute)return {reason:'CPU attribute missing: '+name}
    if(name==='color'&&converted.approximation){
      const data=new Float32Array(attr.count*attr.itemSize)
      for(let i=0;i<attr.count;i++){
        for(let j=0;j<attr.itemSize;j++){
          const value=attr.getComponent(i,j)
          data[i*attr.itemSize+j]=j<3?displayToLinear(value):value
        }
      }
      g.setAttribute(name,new T.BufferAttribute(data,attr.itemSize))
    }else if(name==='normal'&&attr.normalized){
      const values=new Float32Array(attr.count*3),v=new T.Vector3()
      for(let i=0;i<attr.count;i++)v.set(attr.getX(i),attr.getY(i),attr.getZ(i)).normalize().toArray(values,i*3)
      g.setAttribute(name,new T.BufferAttribute(values,3))
    }else g.setAttribute(name,attr)
  }
  if(!g.attributes.normal)g.computeVertexNormals()
  const mesh=new T.Mesh(g,converted.material)
  mesh.name=source.name
  mesh.matrix.copy(source.matrixWorld)
  mesh.matrixAutoUpdate=false
  return {mesh,approximation:converted.approximation}
}
