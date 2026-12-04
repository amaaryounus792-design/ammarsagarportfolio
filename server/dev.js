import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const port=process.env.API_PORT||'3001'
let api
let web
let stopping=false

function stop(code=0){
  if(stopping)return
  stopping=true
  if(web&&!web.killed)web.kill()
  if(api&&!api.killed)api.kill()
  process.exitCode=code
}

for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>stop(0))

api=spawn(process.execPath,['server/index.js'],{cwd:root,stdio:'inherit',env:process.env})
api.on('error',error=>{console.error(`Could not start API: ${error.message}`);stop(1)})
api.on('exit',code=>{if(!stopping){console.error(`API exited before or while Vite was running (code ${code}).`);stop(code||1)}})

let ready=false
const deadline=Date.now()+60000
while(Date.now()<deadline&&!stopping){
  try{
    const response=await fetch(`http://127.0.0.1:${port}/api/health`,{signal:AbortSignal.timeout(1000)})
    if(response.ok){ready=true;break}
  }catch{}
  await new Promise(resolve=>setTimeout(resolve,300))
}

if(!ready){
  if(!stopping)console.error(`PostgreSQL API did not become ready on port ${port}.`)
  stop(1)
}else{
  web=spawn(process.execPath,['node_modules/vite/bin/vite.js'],{cwd:root,stdio:'inherit',env:process.env})
  web.on('error',error=>{console.error(`Could not start Vite: ${error.message}`);stop(1)})
  web.on('exit',code=>stop(code||0))
}

await new Promise(resolve=>{
  if(stopping){resolve();return}
  const check=setInterval(()=>{if(stopping){clearInterval(check);resolve()}},100)
})
