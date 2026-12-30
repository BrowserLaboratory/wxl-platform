"""T-0101: what keygen, challenge:retype and create:challenge do at a path that is a link, a FIFO or a folder.

usage: python3 measure-T-0101.py <lab> keygen|retype|create
<lab>/range is a throwaway clone with node_modules/ and .vitepress/wasm/ in it. Every target stays below <lab>.
WASM_OPT is a folder that holds wasm-opt, for the cases marked [opt]; LIMIT is the time limit in seconds (8).
"""
import os,shutil,stat,subprocess,sys,hashlib
B=os.path.realpath(sys.argv[1]); SRC=f'{B}/range'; C=f'{B}/'+'case-'+sys.argv[2]; R=f'{C}/r'; O=f'{C}/outside'
WOPT=os.environ.get('WASM_OPT','')
def snap(d):
    out={}
    for p,ds,fs in os.walk(d):
        for n in ds+fs:
            f=os.path.join(p,n); s=os.lstat(f); r=os.path.relpath(f,d)
            if r.split('/')[0] in('node_modules',): continue
            k=stat.S_IFMT(s.st_mode); v=os.readlink(f) if stat.S_ISLNK(k) else hashlib.sha1(open(f,'rb').read()).hexdigest()[:8] if stat.S_ISREG(k) else ''
            out[r]=(oct(s.st_mode),v)
    return out
def diff(a,b): return [f"{'+' if k not in a else '-' if k not in b else '~'}{k}" for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
def fresh():
    shutil.rmtree(C,ignore_errors=True); os.makedirs(O); os.makedirs(R)
    for d in('package.json','scripts','.vitepress'):
        subprocess.run(['cp','-Rc',f'{SRC}/{d}',f'{R}/{d}'],check=True)
    os.symlink(f'{SRC}/node_modules',f'{R}/node_modules')
    put('platform/zh-TW/index.md','# Home\n')
    for i,s in enumerate(('a','x','z')): chal(s,i+1)
    open(f'{O}/file','w').write('OUTSIDE\n'); os.chmod(f'{O}/file',0o600); os.mkdir(f'{O}/dir'); open(f'{O}/dir/keep','w').write('k')
def put(p,t):
    f=f'{R}/{p}'; os.makedirs(os.path.dirname(f),exist_ok=True); open(f,'w').write(t)
def chal(s,n):
    put(f'platform/challenge/{s}/challenge.yaml',f'number: {n}\nbackend: flask\ndifficulty: easy\ntags: [ a ]\napp: app.py\n')
    put(f'platform/challenge/{s}/src/app.py','from flask import Flask, request\napp = Flask(__name__)\n'); put(f'platform/challenge/{s}/src/flag.txt','FLAG{long_enough}\n')
    put(f'platform/zh-TW/challenge/{s}/index.md','---\ntitle: T\nlayout: challenge\n---\n')
def rm(p):
    f=f'{R}/{p}'
    if os.path.islink(f) or os.path.isfile(f): os.unlink(f)
    elif os.path.isdir(f): shutil.rmtree(f)
def link(p,t):
    rm(p); f=f'{R}/{p}'; os.makedirs(os.path.dirname(f),exist_ok=True); os.symlink(t,f)
def move(p,name):  # the folder itself goes outside, a link stays
    f=f'{R}/{p}'; os.makedirs(f,exist_ok=True); os.rename(f,f'{O}/{name}'); os.symlink(f'{O}/{name}',f)
def fifo(p): rm(p); os.makedirs(os.path.dirname(f'{R}/{p}'),exist_ok=True); os.mkfifo(f'{R}/{p}')
def run(cmd,tools='',t=int(os.environ.get('LIMIT','8'))):
    path=os.environ['PATH']
    if tools=='opt' and WOPT: path=WOPT+':'+path
    if tools=='none': path=':'.join(p for p in path.split(':') if not os.path.exists(p+'/wasm-tools'))
    env={k:v for k,v in os.environ.items() if not k.startswith(('GIT_','LC_','WXL_','GITHUB_')) and k!='NODE_OPTIONS'}; env.update(PATH=path,NODE_NO_WARNINGS='1')
    try:
        r=subprocess.run(cmd,cwd=R,env=env,capture_output=True,text=True,timeout=t); return r.returncode,(r.stdout+r.stderr).strip().split('\n')
    except subprocess.TimeoutExpired as e: return 'WAITS',((e.stdout or b'')+(e.stderr or b'')).decode().strip().split('\n')
N=['node','--experimental-strip-types']
KG=lambda *a:N+['scripts/challenge-keygen.ts',*a]
RT=lambda *a:['node',f'{SRC}/node_modules/tsx/dist/cli.mjs','scripts/challenge-retype.ts',*a]
def case(name,setup,cmd,tools=''):
    fresh(); setup(); a,b=snap(R),snap(O); code,out=run(cmd,tools); c,d=diff(a,snap(R)),diff(b,snap(O))
    print(f'## {name}\n exit={code}  outside={d}\n range={c}\n said={[l for l in out if l][:1]} … {[l for l in out if l][-2:]}',flush=True)

if sys.argv[2]=='keygen':
    W='platform/public/challenge/x/runtime.wasm'; T='.vitepress/wasm/template.wasm'; D='platform/challenge/dist'
    case('plain, all',lambda:None,KG())
    for n,t in(('existing file',O+'/file'),('missing name',O+'/new'),('missing folder',O+'/no/new'),('folder',O+'/dir')):
        case(f'runtime.wasm -> {n}',lambda:link(W,t),KG())
    case('runtime.wasm fifo',lambda:fifo(W),KG()); case('runtime.wasm folder',lambda:os.makedirs(f'{R}/{W}'),KG())
    case('runtime.wasm -> inside the range',lambda:(put('inside','i'),link(W,R+'/inside')),KG())
    for p in('platform/public/challenge/x','platform/public/challenge','platform/public'):
        case(f'{p} link',lambda:move(p,'moved'),KG())
    case('public/challenge/x dangling',lambda:link('platform/public/challenge/x',O+'/newdir'),KG())
    case('public/challenge/x is a file',lambda:put('platform/public/challenge/x','f'),KG())
    case('public/challenge/x fifo',lambda:fifo('platform/public/challenge/x'),KG())
    for tools in('','none','opt'):
        for n,t in(('existing file',O+'/file'),('missing name',O+'/new')):
            case(f'template -> {n} [{tools or "wasm-tools"}]',lambda:link(T,t),KG('--force'),tools)
    case('template fifo',lambda:fifo(T),KG('--force')); case('template fifo, no force',lambda:fifo(T),KG()); case('template fifo [none]',lambda:fifo(T),KG('--force'),'none')
    case('template folder',lambda:(rm(T),os.makedirs(f'{R}/{T}')),KG('--force'))
    case('.vitepress/wasm link',lambda:move('.vitepress/wasm','moved'),KG('--force'))
    case('.vitepress link',lambda:move('.vitepress','moved'),KG('--force'))
    for n,t in(('existing file',O+'/file'),('missing name',O+'/new')):
        case(f'.opt -> {n}',lambda:link(T+'.opt',t),KG('--force'),'opt')
    case('.opt fifo',lambda:fifo(T+'.opt'),KG('--force'),'opt'); case('.opt folder',lambda:os.makedirs(f'{R}/{T}.opt'),KG('--force'),'opt')
    case('.opt regular leftover',lambda:put(T+'.opt','left'),KG('--force'),'opt')
    def dist(): chal('dist',9); os.rename(f'{R}/{D}/challenge.yaml',f'{O}/decl.yaml'); os.symlink(f'{O}/decl.yaml',f'{R}/{D}/challenge.yaml')
    case('dist declaration link',dist,KG())
    case('dist folder link',lambda:(chal('dist',9),move(D,'moved')),KG())
    case('x declaration link',lambda:(os.rename(f'{R}/platform/challenge/x/challenge.yaml',f'{O}/d'),os.symlink(f'{O}/d',f'{R}/platform/challenge/x/challenge.yaml')),KG())

if sys.argv[2]=='retype':
    A='platform/challenge/x/src/app.py'; Y='platform/challenge/x/challenge.yaml'; X='platform/challenge/x'
    def out(p,n): os.rename(f'{R}/{p}',f'{O}/{n}'); os.symlink(f'{O}/{n}',f'{R}/{p}')
    BK=RT('x','--backend','fastapi'); DF=RT('x','--difficulty','hard')
    case('plain backend',lambda:None,BK)
    case('app link',lambda:out(A,'app'),BK); case('decl link, difficulty',lambda:out(Y,'d'),DF); case('decl link, backend',lambda:out(Y,'d'),BK)
    case('app dangling',lambda:link(A,O+'/new'),BK); case('decl dangling',lambda:link(Y,O+'/new'),DF)
    for p in('platform/challenge/x/src',X,'platform/challenge','platform'): case(f'{p} link, backend',lambda:move(p,'moved'),BK)
    case('src link, difficulty only',lambda:move('platform/challenge/x/src','moved'),DF)
    case('app fifo',lambda:fifo(A),BK); case('decl fifo',lambda:fifo(Y),DF); case('app fifo, difficulty',lambda:fifo(A),DF)
    case('app folder',lambda:(rm(A),os.makedirs(f'{R}/{A}')),BK); case('decl folder',lambda:(rm(Y),os.makedirs(f'{R}/{Y}')),DF)
    case('retype backend, runtime.wasm link',lambda:link('platform/public/challenge/x/runtime.wasm',O+'/file'),BK)
    def otherapp(): put(Y,'number: 2\nbackend: flask\ndifficulty: easy\napp: other.py\n'); put('platform/challenge/x/src/other.py','from flask import Flask\napp = Flask(__name__)\n'); link(A,O+'/file')
    case('app: other.py, src/app.py a link',otherapp,BK)
    case('php app missing',lambda:(put(Y,'number: 2\nbackend: php\napp: index.php\n')),RT('x','--backend','php'))
    case('slug ../../../outside',lambda:put('../outside/challenge.yaml','number: 2\nbackend: flask\n'),RT('../../../outside','--difficulty','hard'))

if sys.argv[2]=='create':
    CC=lambda s='new':N+['scripts/create-challenge.ts','--name',s,'--backend','flask','--difficulty','easy','--flag','FLAG{long_enough}']
    case('create plain',lambda:None,CC())
    case('create, runtime.wasm link',lambda:link('platform/public/challenge/new/runtime.wasm',O+'/file'),CC())
    case('create, public/challenge link',lambda:move('platform/public/challenge','moved'),CC())
    case('create, public link',lambda:move('platform/public','moved'),CC())
    case('create, template link, stale',lambda:link('.vitepress/wasm/template.wasm',O+'/new'),CC())
    case('create, challenge/new dangling',lambda:link('platform/challenge/new',O+'/new'),CC())
    case('create, brief folder dangling',lambda:link('platform/zh-TW/challenge/new',O+'/new'),CC())
    case('create, _redirects link',lambda:link('platform/public/_redirects',O+'/file'),CC())
    def rootlink():
        fresh(); os.rename(R,f'{C}/real'); os.symlink(f'{C}/real',R)
    rootlink(); print('## range root itself a link, keygen', run(KG())[0], os.path.exists(f'{R}/platform/public/challenge/x/runtime.wasm'))
    rootlink(); print('## range root itself a link, retype', run(RT('x','--difficulty','hard'))[0])
