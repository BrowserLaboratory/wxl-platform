// Throwaway prototype of "Asking git" (T-0094 stage 5, step 2). Not shipped.
import { spawnSync } from 'node:child_process'
import { lstatSync, statSync, realpathSync } from 'node:fs'
import * as path from 'node:path'
const isIn=(p,base,x)=>{const r=p.relative(base,x);return r===''||(r!=='..'&&!r.startsWith('..'+p.sep)&&!p.isAbsolute(r))}
export function findGit({env,root,platform=process.platform,p=path,isFile=f=>{try{return statSync(f).isFile()}catch{return false}},real=f=>{try{return realpathSync.native(f)}catch{return undefined}}}){
  const key=Object.keys(env).find(k=>k.toUpperCase()==='PATH'); const rr=real(root)??root
  for(const e of (env[key]??'').split(p.delimiter)){
    if(e===''||!p.isAbsolute(e))continue
    if(platform==='win32'&&!/^([A-Za-z]:[\\/]|[\\/]{2}[^\\/])/.test(e))continue
    const d=real(e); if(d===undefined||isIn(p,rr,d))continue
    const c=p.join(d,platform==='win32'?'git.exe':'git'); if(!isFile(c))continue
    const rc=real(c); if(rc===undefined||isIn(p,rr,rc))continue
    return c }
}
const lines=s=>s.split('\n')
export function ask(root,paths,{env=process.env,limit=10000}={}){
  const git=findGit({env,root}); if(!git)return{state:'not checked',reason:'git was not found',calls:0}
  let calls=0
  const run=(args,input)=>{calls++;return spawnSync(git,['-c','core.fsmonitor=false',...args],{cwd:root,input,env:{...env,LC_ALL:'C'},timeout:limit,killSignal:'SIGKILL',maxBuffer:64<<20})}
  const dot=()=>{try{const s=lstatSync(path.join(root,'.git'));return s.isFile()?'file':'other'}catch(e){return e.code==='ENOENT'?'absent':'unknown'}}
  const fail=r=>{const err=String(r.stderr??'')
    if(r.error?.code==='ETIMEDOUT')return{state:'failed',text:'git did not answer within 10 seconds; run the command again'}
    if(r.signal)return{state:'failed',text:`git was ended by ${r.signal}`}
    if(r.error&&!(r.error.code==='EPIPE'&&r.status>1))return{state:'failed',text:r.error.code}
    if(r.status===128&&lines(err).some(l=>l.startsWith('fatal: not a git repository (or any')))return dot()==='absent'?{state:'not checked',reason:'git says this folder is in no repository'}:{state:'failed',damaged:true}
    if(dot()==='file'&&lines(err).some(l=>l.startsWith('fatal: not a git repository: ')))return{state:'failed',damaged:true}
    return{state:'failed',text:err.trim(),status:r.status}}
  const r=run(['check-ignore','-v','-z','--stdin'],paths.map(x=>x+'\0').join(''))
  if(r.error||r.signal||![0,1].includes(r.status))return{...fail(r),calls}
  if(r.status===1)return{state:'clear',calls,stderr:String(r.stderr).trim()}
  const f=String(r.stdout).split('\0'),rec=[]
  for(let i=0;i+3<f.length;i+=4)if(!f[i+2].startsWith('!'))rec.push({source:f[i],line:f[i+1],pattern:f[i+2],path:f[i+3]})
  if(!rec.length)return{state:'clear',negated:true,calls}
  const t=run(['rev-parse','--show-toplevel','--git-common-dir']); if(t.error||t.signal||t.status!==0)return{...fail(t),calls}
  const [top,common]=String(t.stdout).split('\n')
  return{state:'ignored',rec,top,common,calls}
}
