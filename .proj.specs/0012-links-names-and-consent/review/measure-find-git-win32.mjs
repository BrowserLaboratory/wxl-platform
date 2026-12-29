import {findGit} from './prototype-ask-git.mjs'; import {win32} from 'node:path'
const files=new Set(['D:\\git\\git.exe','C:\\range\\git.exe','\\\\host\\share\\git.exe','\\tools\\git.exe','C:\\Program Files\\Git\\cmd\\git.exe','E:\\cmdonly\\git.cmd','F:\\link\\git.exe'].map(s=>s.toLowerCase()))
const links={'g:\\into':'C:\\range\\bin','f:\\link\\git.exe':'C:\\range\\git.exe'}
const t=(want,PATH,env={Path:PATH})=>{const got=findGit({env,root:'c:\\range',platform:'win32',p:win32,isFile:f=>files.has(f.toLowerCase()),real:f=>links[f.toLowerCase()]??f});console.log(got===want?'ok  ':'FAIL',JSON.stringify(env),'->',got)}
const D='D:\\git\\git.exe'
for(const e of ['','.','C:\\range','C:/Range','c:\\RANGE\\sub','\\tools','/tools','C:tools','tools','"C:\\Program Files\\Git\\cmd"','E:\\cmdonly','G:\\into','F:\\link'])t(D,e+';D:\\git')
t('\\\\host\\share\\git.exe','\\\\host\\share;D:\\git'); t(D,'D:/git'); t(D,'','x'&&{pAtH:'D:\\git'}); t(undefined,'C:\\range')
