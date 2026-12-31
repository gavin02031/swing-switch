// Runs at authoring time only. No browser is shipped to the console.
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { makeStage } from '../../src/render/index.js'
import { city } from '../../src/world.js'
import { createMotor, PHYSICS_VERSION } from '../../src/game/motor.js'
import { createQuality } from '../../src/quality.js'
import { portableMesh } from './mesh.js'

const status=document.querySelector('#status')
const token=new URLSearchParams(location.search).get('token')
async function write(name,body){
  const response=await fetch('/__swing_export/'+token+'/'+name,{method:'POST',body})
  if(!response.ok)throw Error('Could not save '+name+': '+await response.text())
}
const json=(name,value)=>write(name,JSON.stringify(value,null,2))
async function painting(name){
  const texture=new T.Texture()
  const response=await fetch('/art/'+name+'.webp')
  if(!response.ok)throw Error('Missing local painting '+name)
  texture.image=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'})
  texture.flipY=false
  texture.colorSpace=T.NoColorSpace
  texture.needsUpdate=true
  return texture
}
// These are reference traces from the untouched motor, not native simulations.
function motorTrace(ctx){
  const motor=createMotor(ctx), runs=[]
  for(const [name,position] of [['street',[-1.5,0,13.5]],['summit',[94,460,294]]]){
    motor.reset(position,Math.PI,0)
    const frames=[]
    for(let frame=1;frame<=360;frame++){
      const input={x:0,y:1,run:frame<=90,jump:frame===91,jumpDown:frame===91,
        grip:frame>=120&&frame<240,gripDown:frame===120,gripUp:frame===240,dive:frame>=300}
      motor.step(frame/60,1/60,input,0,.25)
      const p=motor.position.toArray(),v=motor.velocity.toArray()
      if(![...p,...v].every(Number.isFinite))throw Error('Unstable original motor in '+name+' at '+frame)
      frames.push({frame,input,position:p,velocity:v,mode:motor.action.mode,move:motor.action.move})
    }
    runs.push({name,position,yaw:Math.PI,viewYaw:0,viewPitch:.25,frames})
  }
  return {physicsVersion:PHYSICS_VERSION,step:1/60,runs}
}
async function capture(){
  const [sky,east,flight]=await Promise.all(['sundown','east','flight'].map(painting))
  const ctx=makeStage(document.querySelector('#scene'),{sky,art:{east,flight},low:true,quality:createQuality({tier:'low',pin:3})})
  const setup=new Set(ctx.scene.children)
  await city(ctx,p=>{status.textContent='Building original districts '+Math.round(p*100)+'%'},{portable:true})
  ctx.scene.updateMatrixWorld(true)
  await json('collision.json',{physicsVersion:PHYSICS_VERSION,units:'meters',up:'Y',shapes:ctx.shapes})
  await json('motor-reference.json',motorTrace(ctx))
  const exporter=new GLTFExporter(),report={schema:1,physicsVersion:PHYSICS_VERSION,shapes:ctx.shapes.length,parts:[],omitted:[],approximated:0}
  const root=new T.Group()
  let vertices=0,triangles=0,serial=0
  async function flush(){
    if(!root.children.length)return
    const name='city-'+String(serial++).padStart(4,'0')+'.glb'
    status.textContent='Writing '+name
    const bytes=await exporter.parseAsync(root,{binary:true,onlyVisible:false,maxTextureSize:2048})
    await write(name,bytes)
    report.parts.push({name,vertices,triangles,bytes:bytes.byteLength})
    // Do not dispose shared source buffers or textures here.
    root.clear();vertices=triangles=0
  }
  const candidates=[]
  for(const child of ctx.scene.children)if(!setup.has(child))child.traverse(o=>{if(o.geometry)candidates.push(o)})
  for(const source of candidates){
    const result=portableMesh(source)
    if(result.reason){report.omitted.push({name:source.name,type:source.type,reason:result.reason});continue}
    const mesh=result.mesh,n=mesh.geometry.attributes.position.count
    if(vertices&&vertices+n>250000)await flush()
    root.add(mesh)
    vertices+=n
    triangles+=(mesh.geometry.index?.count??n)/3
    if(result.approximation)report.approximated++
  }
  await flush()
  if(!report.parts.length||!report.shapes)throw Error('No city geometry or collision was exported')
  await json('manifest.json',report)
  status.textContent='Finished '+report.parts.length+' city parts'
  return report
}
window.swingExport=capture().then(report=>({report}),error=>{
  status.textContent=String(error.stack??error)
  return {error:status.textContent}
})
