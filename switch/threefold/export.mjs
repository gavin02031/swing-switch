import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { randomBytes } from 'node:crypto'
import { mkdir,rename,rm,readFile,stat } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root=fileURLToPath(new URL('../../',import.meta.url))
const destination=path.join(root,'switch/threefold/generated')
const pending=destination+'.pending'
const token=randomBytes(24).toString('hex')
await rm(pending,{recursive:true,force:true})
await mkdir(pending,{recursive:true})
const received=new Set()
const server=await createServer({root,configFile:false,resolve:{dedupe:['three']},define:{__CAPTURE__:false},
  server:{host:'127.0.0.1',port:0,strictPort:true},
  plugins:[{name:'local-city-export',configureServer(server){
    server.middlewares.use(async(req,res,next)=>{
      const prefix='/__swing_export/'+token+'/'
      if(!req.url?.startsWith(prefix))return next()
      const name=req.url.slice(prefix.length)
      if(req.method!=='POST'||!(/^(city-\d{4,}\.glb|collision\.json|motor-reference\.json|manifest\.json)$/.test(name))||received.has(name)){
        res.statusCode=400;return res.end('Invalid artifact')
      }
      received.add(name)
      try{await pipeline(req,createWriteStream(path.join(pending,name),{flags:'wx'}));res.end('ok')}
      catch(error){res.statusCode=500;res.end(String(error))}
    })
  }}]
})
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.text())})
  page.on('pageerror',error=>console.error(error))
  page.on('crash',()=>console.error('Authoring browser crashed'))
  const base=server.resolvedUrls.local[0]
  await page.goto(base+'switch/threefold/capture.html?workers=0&token='+token,{timeout:120000})
  await page.waitForFunction(()=>!!window.swingExport,{},{timeout:120000})
  const result=await page.evaluate(()=>window.swingExport)
  if(result.error)throw Error(result.error)
  const {report}=result
  for(const name of ['collision.json','motor-reference.json','manifest.json',...report.parts.map(p=>p.name)]){
    if(!received.has(name)||(await stat(path.join(pending,name))).size===0)throw Error('Missing export '+name)
  }
  const manifest=JSON.parse(await readFile(path.join(pending,'manifest.json'),'utf8'))
  if(manifest.parts.length!==report.parts.length)throw Error('Manifest mismatch')
  // Keep previous successful capture until the new one is complete.
  await rm(destination,{recursive:true,force:true})
  await rename(pending,destination)
  console.log('Original city:',report.parts.length,'GLBs;',report.shapes,'collision shapes;',report.omitted.length,'omitted meshes')
}finally{
  await browser?.close()
  await server.close()
}
