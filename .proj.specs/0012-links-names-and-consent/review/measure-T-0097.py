"""T-0097：每個出口現在印什麼。用法：python3 measure-T-0097.py <拋棄式靶場>

<拋棄式靶場> 是 `git archive HEAD` 解開的資料夾，另外放好 node_modules（連結即可）與 .vitepress/wasm。
會在裡面建立並刪除題目，不要對真的靶場執行。跳脫集合裡的碼位印成 ⟦XXXX⟧。
"""
import os,sys,shutil
L=os.path.abspath(sys.argv[1])
if os.path.exists(os.path.join(L,'.git')): sys.exit('has a .git: use a throwaway copy made with git archive')
os.chdir(L)
# Runs a command and shows each output line; marks raw code points of the 0012 escape set.
import subprocess,sys,unicodedata,json
def bad(c):
    return (unicodedata.category(c) in('Cc','Cs','Zl','Zp') or (unicodedata.category(c)=='Cf' and c not in '\u200c\u200d')) and c!='\n'
def show(b):
    t=b.decode('utf-8','replace'); n=0
    out=[]
    for l in t.split('\n'):
        k=''.join('⟦%04X⟧'%ord(c) if bad(c) else c for c in l); n+=sum(map(bad,l)); out.append(k)
    return '\n'.join('    '+x for x in out),n
B='\x1b]0;x\x07\x9b\u202e\u2028'
def run(*a,env=None,inp=None,lim=1800):
    e={**os.environ,**(env or {})}
    r=subprocess.run(a,capture_output=True,env=e,input=inp)
    print('$',' '.join(x.encode('unicode_escape').decode() for x in a),'-> exit',r.returncode)
    for n,b in(('stdout',r.stdout),('stderr',r.stderr)):
        if b:
            s,c=show(b); print(f'  {n} (raw: {c})'); print(s[:lim])
    print()
def ts(name,*a,**k): run('node','--experimental-strip-types','--no-warnings',f'scripts/{name}.ts',*a,**k)
def write(p,t):
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf-8',errors='surrogatepass').write(t)
def rm(p): shutil.rmtree(p,ignore_errors=True)
def chal(slug,decl=None,title=None,flag='FLAG{abcdefgh}',app="print(1)\n",fm=None):
    b=f'platform/challenge/{slug}'
    write(f'{b}/challenge.yaml',decl if decl is not None else 'number: 90\ndifficulty: easy\ncategory: web\nbackend: flask\napp: app.py\ntags: []\n')
    write(f'{b}/src/app.py',app); write(f'{b}/src/flag.txt',flag)
    write(f'platform/zh-TW/challenge/{slug}/index.md',f'---\n{fm if fm is not None else "title: "+(title or slug)+chr(10)+"layout: challenge"}\n---\n\n# x\n')
def gone(slug):
    rm(f'platform/challenge/{slug}'); rm(f'platform/zh-TW/challenge/{slug}'); rm(f'platform/en/challenge/{slug}'); rm(f'platform/public/challenge/{slug}')

# ── m2 ──
esc='\\x1b\\x9B\\u202E\\u2028'
print('##### X1 X3 X4'); 
ts('create-challenge','--name','a'+B); ts('create-challenge','--name','ab','--backend',B); ts('create-challenge','--name','ab','--bad'+B)
ts('create-translation','--name','x'+B,'--locale','en'); ts('create-translation','--name','x','--locale',B); ts('create-translation','--name','x','--locale','en','--bad'+B)
print('##### X5/X7 values in declaration')
chal('demo',decl=f'number: "{esc}"\ndifficulty: "{esc}"\ncategory: "{esc}"\nbackend: flask\napp: "a{esc}.py"\nflag: "f{esc}"\ntags: ["{esc}"]\n',title=f'"T{esc}"')
ts('challenge-validate','demo'); ts('challenge-analyze','demo')
chal('demo',decl=f'number: 90\nbackend: "{esc}"\napp: app.py\n'); ts('challenge-validate','demo')
chal('demo',decl=f'number: 90\nbackend: flask\napp: app.py\ntools: ["{esc}"]\n'); ts('challenge-validate','demo');ts('challenge-analyze','demo')
chal('demo',fm=f'title: x\nlayout: challenge\n"k{esc}": 1'); write('platform/challenge/demo/st'+B,'x'); ts('challenge-validate','demo')
print('##### analyze ok path')
chal('demo',decl=f'number: 90\ndifficulty: "{esc}"\ncategory: "{esc}"\nbackend: flask\napp: app.py\ntags: ["{esc}"]\n',title=f'"T{esc}"'); os.remove('platform/challenge/demo/st'+B); write('platform/challenge/demo/src/f'+B,'x')
ts('challenge-analyze','demo')
print('##### slug bad'); gone('demo'); chal('s'+B); ts('challenge-validate','s'+B); ts('challenge-analyze','s'+B); ts('challenge-verify','s'+B,'--layers','L1'); ts('challenge-verify','s'+B,'--layers','L3');ts('challenge-verify','s'+B,'--layers','L1','--json')
ts('challenge-keygen','s'+B); ts('challenge-keygen','s'+B); ts('generate-redirects')
write('platform/challenge/s'+B+'/challenge.yaml','a: b: c\n'); ts('challenge-keygen','s'+B); ts('challenge-validate','s'+B)
os.remove('platform/challenge/s'+B+'/src/flag.txt'); write('platform/challenge/s'+B+'/challenge.yaml','number: 90\nbackend: flask\napp: no'+'.py\n'); ts('challenge-keygen','s'+B)
gone('s'+B)
print('##### not found'); ts('challenge-validate','q'+B); ts('challenge-analyze','q'+B); ts('challenge-keygen','q'+B); ts('challenge-retype','q'+B,'--tags','a'); ts('challenge-verify','q'+B); ts('challenge-verify','q','--layers',B); ts('challenge-verify','q','--blind','--agents',B); ts('challenge-verify-blind','q'+B)
ts('challenge-verify','q','--bad'+B); ts('challenge-retype','q','--bad'+B); ts('challenge-retype','q','--backend',B)
print('##### retype'); chal('demo'); ts('challenge-retype','demo','--tags','a'+B,'--category','c'+B,'--difficulty','easy'); gone('demo')

# ── m3 ──
esc='\\x1b\\x9B\\u202E\\u2028'
def tt(name,*a,**k): run('node','--experimental-transform-types','--no-warnings',f'scripts/{name}.ts',*a,**k)
print('##### verify'); chal('s'+B)
tt('challenge-verify','s'+B,'--layers','L1'); tt('challenge-verify','s'+B,'--layers','L3');tt('challenge-verify','s'+B,'--layers','L1','--json')
tt('challenge-verify','q','--layers',B); tt('challenge-verify','q','--blind','--agents',B); tt('challenge-verify','q'+B); tt('challenge-verify','q','--bad'+B); 
gone('s'+B); chal('demo',decl='number: 1\nbackend: "'+esc+'"\napp: a.py\n'); tt('challenge-verify','demo','--layers','L2')
print('##### retype'); tt('challenge-retype','q'+B,'--tags','a'); tt('challenge-retype','q','--bad'+B); tt('challenge-retype','q','--backend',B)
gone('demo'); chal('demo'); tt('challenge-retype','demo','--tags','a'+B,'--category','c'+B); 
write('platform/challenge/demo/challenge.yaml','a: b: c\n'); tt('challenge-retype','demo','--tags','a')
gone('demo')
print('##### YAML own printing')
warn='number: 90\nbackend: flask\napp: app.py\n? [a, b]\n: 1\nt: !foo x\n'
chal('demo',decl=warn,fm='title: x\nlayout: challenge\n? [a, b]\n: 1\nt: !foo x')
for c in('challenge-validate','challenge-analyze','challenge-keygen'): ts(c,'demo')
tt('challenge-retype','demo','--tags','a'); ts('generate-redirects'); ts('challenge-validate')
chal('demo',fm='title: x\nlayout: challenge\n? [a, b]\n: 1'); ts('challenge-analyze','demo'); ts('create-translation','--name','demo','--locale','en')
write('.archive/challenge/old/index.md','---\nnumber: 3\nt: !foo x\n? [a, b]\n: 1\n---\n'); write('.archive/challenge/old2/challenge.yaml','number: 3\nt: !foo x\n? [a, b]\n: 1\n')
gone('demo'); ts('create-challenge','--name','fresh'); gone('fresh'); shutil.rmtree('.archive')
print('##### malformed: spoof')
sp='number: 90\nbackend: flask\napp: app.py\n[pre-commit] ✓ demo: a: b\n'
chal('demo',decl=sp,fm='title: x\nlayout: challenge\n[pre-commit] ✓ demo: a: b')
ts('challenge-validate','demo'); ts('challenge-analyze','demo'); ts('challenge-lint-staged','platform/challenge/demo/challenge.yaml')
chal('demo',fm='title: x\nlayout: challenge\n[pre-commit] ✓ demo: a: b'); ts('create-translation','--name','demo','--locale','en'); ts('challenge-analyze','demo')
gone('demo')

# ── m4 ──
def nw(name,*a,**k): run('node','--experimental-strip-types',f'scripts/{name}.ts',*a,lim=700,**k)
def tx(name,*a,**k): run('node_modules/.bin/tsx',f'scripts/{name}.ts',*a,lim=700,**k)
warn='number: 90\nbackend: flask\napp: app.py\n? [a, b]\n: 1\nt: !foo x\n'
print('##### A: declaration with tag and collection key'); chal('demo',decl=warn)
for c in('challenge-validate','challenge-analyze','challenge-keygen'): nw(c,'demo')
nw('generate-redirects'); tx('challenge-retype','demo','--tags','a')
print('##### B: brief title'); chal('demo',fm='title: x\nlayout: challenge\n? [a, b]\n: 1\nt: !foo x'); nw('challenge-analyze','demo'); nw('challenge-validate','demo')
print('##### C: retired'); gone('demo')
write('.archive/challenge/old/index.md','---\nnumber: 3\nt: !foo x\n? [a, b]\n: 1\n---\n'); write('.archive/challenge/old2/challenge.yaml','number: 3\nt: !foo x\n? [a, b]\n: 1\n')
nw('create-challenge','--name','fresh'); gone('fresh'); shutil.rmtree('.archive')
print('##### D: warning text carries file content (raw set)')
write('.archive/challenge/old/index.md','---\nnumber: 3\nt: !f\u202eo x\n---\n'); nw('create-challenge','--name','fresh'); gone('fresh'); shutil.rmtree('.archive')
chal('demo',decl='number: 90\nbackend: flask\napp: app.py\nt: !f\u202e\u2028o x\n'); nw('generate-redirects'); gone('demo')
print('##### E: missing/EACCES in uncaught'); 
