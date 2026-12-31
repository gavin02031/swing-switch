import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {portableMesh} from './mesh.js'

test('original world positions, full index buffer, and display tint are preserved for portable geometry',()=>{
  const g=new T.BoxGeometry(2,4,6)
  const count=g.attributes.position.count
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(count*3).fill(128),3,true))
  g.setAttribute('normal',new T.BufferAttribute(Int16Array.from(g.attributes.normal.array,x=>x*32767),3,true))
  g.setDrawRange(0,3)
  const source=new T.Mesh(g,new T.ShaderMaterial({vertexColors:true}))
  const parent=new T.Group()
  parent.position.set(12,0,-20);source.position.set(2,3,4);parent.add(source);parent.updateMatrixWorld(true)
  const result=portableMesh(source)
  assert.equal(result.approximation,true)
  assert.equal(result.mesh.geometry.index.count,g.index.count)
  assert.equal(result.mesh.geometry.drawRange.count,Infinity)
  assert.deepEqual(new T.Vector3().setFromMatrixPosition(result.mesh.matrix).toArray(),[14,3,-16])
  assert.ok(Math.abs(result.mesh.geometry.attributes.color.getX(0)-.21586)<.0001)
  assert.equal(g.attributes.color.array[0],128)
  assert.equal(result.mesh.geometry.attributes.normal.array.constructor,Float32Array)
})
test('animated or unsupported items are reported instead of silently substituted',()=>{
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.ShaderMaterial())
  assert.equal(portableMesh(mesh).reason,'unsupported material')
  mesh.userData.dynamic=true
  assert.equal(portableMesh(mesh).reason,'runtime motion pending')
  const instances=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1)
  assert.equal(portableMesh(instances).reason,'rig or instance conversion pending')
})
