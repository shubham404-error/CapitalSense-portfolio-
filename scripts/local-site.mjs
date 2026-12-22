import http from 'node:http'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'

const host = '127.0.0.1'
const apps = [
  ['', 'landing page', '24.22.2', 3100],
  ['stride', 'Stride', '24.22.2', 3101],
  ['paisaan', 'decision-studio', '26.13.0', 3102],
  ['bhavcheck', 'capitalsense-web', '22.23.4', 3103],
]
const children = []
const portFor = req => (apps.find(([name]) => name === req.url.split(/[/?]/)[1]) || apps[0])[3]
const server = http.createServer((req,res) => {
  const upstream = http.request({hostname:host, port:portFor(req), path:req.url, method:req.method, headers:req.headers}, reply => {
    res.writeHead(reply.statusCode,reply.headers)
    reply.pipe(res)
  })
  upstream.on('error', () => {res.writeHead(503); res.end('Local app unavailable. Check the CapitalSense terminal and reload.')})
  req.pipe(upstream)
})
server.on('upgrade',(req,socket,head)=>{
  const target = net.connect(portFor(req),host,()=>{
    target.write([req.method+' '+req.url+' HTTP/1.1',...Object.entries(req.headers).map(([k,v])=>k+': '+v),'',''].join('\r\n'))
    target.write(head)
    socket.pipe(target).pipe(socket)
  })
  target.on('error',()=>socket.destroy())
  socket.on('error',()=>target.destroy())
})
function stop(code=0) {
  for (const child of children) child.kill('SIGTERM')
  process.exit(code)
}
for (const signal of ['SIGINT','SIGTERM','SIGHUP']) process.on(signal,()=>stop())
server.listen(3000,host,()=>{
  for (const [name,dir,version,port] of apps) {
    const bin = process.env.T+'/node-v'+version+'-darwin-arm64/bin'
    const cwd = existsSync(dir+'/apps/web') ? dir+'/apps/web' : dir
    const cli = resolve(dir,'node_modules/next/dist/bin/next')
    if (!existsSync(cli)) {console.error('Missing Next in '+dir); stop(1)}
    const env = {...process.env,PATH:bin+':'+process.env.PATH,NEXT_TELEMETRY_DISABLED:'1'}
    if(name==='stride') Object.assign(env,{APP_BASE_PATH:'/stride'})
    const child = spawn(bin+'/node',[cli,'dev','-H',host,'-p',String(port)],{cwd,env,stdio:'inherit'})
    children.push(child)
    child.on('exit',code=>{console.error(dir+' stopped'); stop(code||1)})
    child.on('error',e=>{console.error(e);stop(1)})
  }
  console.log('CapitalSense starting at http://127.0.0.1:3000/')
})
