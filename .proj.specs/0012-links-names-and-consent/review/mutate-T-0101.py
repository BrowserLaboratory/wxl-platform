#!/usr/bin/env python3
"""The mutations of T-0101: each breaks the code on purpose, runs the tests that should notice, and puts it back.

usage: mutate-T-0101.py <copy of the repository, with node_modules> [<copy> ...]
ONLY=<regular expression> runs the mutations whose name it matches. The copies share the work. Never run it on a checkout. Every copy is first run as it is, and has to be green.
"""
import os, re, subprocess, sys, threading

U,K,T,C='scripts/challenge-utils.ts','scripts/challenge-keygen.ts','scripts/challenge-retype.ts','scripts/create-challenge.ts'
Q='tests/unit/scripts/'
u=[Q+'write-path.test.ts']; c=[Q+'write-path-commands.test.ts']; r=[Q+'challenge-retype-errors.test.ts']; n=[Q+'create-challenge-run.test.ts']
LOOK="      stats = lstatSync(path, { throwIfNoEntry: false })\n    } catch (err) {\n      return `${shown} could"
APPLOOK="""    const appFault = faultOf(appFileFor(args.backend))
    const faults = [...(appFault === undefined ? [] : [appFault]), ...keygenWriteFaults(root, args.slug)]
    if (faults.length > 0) return refused(faults)

"""
DECLLOOK="  const yamlFault = faultOf('challenge.yaml')\n  if (yamlFault !== undefined) return refused([yamlFault])\n\n"
TEMPLATELOOK="""  const templateFaults = templateWriteFaults(root)
  if (templateFaults.length > 0) {
    for (const fault of templateFaults) console.error(fault)
    process.exit(1)
  }
"""
CREATELOOK="""  const faults = keygenWriteFaults(root, slug)
  if (faults.length > 0) {
    err(`${faults.map((fault) => `Error: ${fault}\\n`).join('')}Nothing was written.\\n`)
    return 1
  }
"""
# name, file, [(old, new), ...], tests
M=[
 ('stat for lstat',U,[(LOOK,LOOK.replace('lstatSync','statSync'))],u),
 ('a slash at the end of the path looked at',U,[(LOOK,LOOK.replace('lstatSync(path,','lstatSync(`${path}/`,'))],u),
 ('only the last step looked at',U,[("  let path = root\n  for (const [i, step] of steps.entries()) {\n    path = join(path, step)\n    const shown","  let path = root\n  for (const [i, step] of steps.entries()) {\n    path = join(path, step)\n    if (i < steps.length - 1) continue\n    const shown")],u),
 ('the first step not looked at',U,[("    if (stats === undefined) return undefined\n    if (stats.isSymbolicLink()) {\n      const begin","    if (stats === undefined) return undefined\n    if (i > 0 && stats.isSymbolicLink()) {\n      const begin")],u),
 ('the root looked at too',U,[("  let path = root\n  for (const [i, step] of steps.entries()) {","  let path = root\n  if (lstatSync(root).isSymbolicLink()) return 'the root is a symbolic link'\n  for (const [i, step] of steps.entries()) {")],u+c),
 ('what cannot be looked at is not there',U,[("      return `${shown} could not be checked: the system answered ${errorCode(err)}. This command did not write there. Put that right, then run the command again.`","      return undefined")],u),
 ('a file in a folder\'s place goes on',U,[("      if (stats.isDirectory()) continue\n","      if (!stats.isFIFO()) continue\n")],u),
 ("the source's text for a made file and the other way round",U,[("i === steps.length - 1 && source === undefined\n","i === steps.length - 1 && source !== undefined\n")],u),
 ('WP2 for a folder above a made file',U,[("i === steps.length - 1 && source === undefined\n","source === undefined\n")],u),
 ('WP4 for a source file',U,[("      return source === undefined\n        ? `${shown} is not a regular","      return true\n        ? `${shown} is not a regular")],u),
 ('a FIFO or folder in a file\'s place is let through',U,[("    if (!stats.isFile()) {\n      return source","    if (stats.isSocket()) {\n      return source")],u),
 ('the inner link is named',U,[("    const shown = plainForm(steps.slice(0, i + 1).join('/'))","    const shown = plainForm(steps.join('/'))")],u),
 ('the path printed raw',U,[("plainForm(steps.slice(0, i + 1).join('/'))","steps.slice(0, i + 1).join('/')")],u),
 ('name: backslash let through',U,[("!/[/\\\\\\0]|","!/[/\\0]|")],u),
 ('name: NUL let through',U,[("!/[/\\\\\\0]|","!/[/\\\\]|")],u),
 ('name: drive letter let through',U,[("|^[A-Za-z]:/.test(name)","/.test(name)")],u),
 ('name: drive letter in upper case only',U,[("|^[A-Za-z]:/.test(name)","|^[A-Z]:/.test(name)")],u),
 ('name: a colon anywhere refused',U,[("|^[A-Za-z]:/.test(name)","|:/.test(name)")],u),
 ('name: .. let through',U,[("name !== '..' && ","")],u),
 ('name: empty let through',U,[("name !== '' && ","")],u),
 ('.opt not looked at',U,[("[TEMPLATE_STEPS, optimised].map","[TEMPLATE_STEPS].map")],c),
 ('template.wasm not looked at',U,[("[TEMPLATE_STEPS, optimised].map","[optimised].map")],c),
 ('the folder above both said twice',U,[("return [...new Set(faults)]","return faults")],c),
 ('keygen: template looked at after wasm-pack\'s output is asked for',K,[(TEMPLATELOOK,""),("  // Prepare template WASM: strip",TEMPLATELOOK+"\n  // Prepare template WASM: strip")],c),
 ('keygen: template looked at only with --force',K,[("  if (templateFaults.length > 0) {","  if (force && templateFaults.length > 0) {")],c),
 ('keygen: module not looked at',K,[("  if (moduleFault !== undefined) faults.push(moduleFault)\n","")],c),
 ('keygen: module looked at after [skip]',K,[("  const moduleFault = moduleWriteFault(root, slug)\n  if (moduleFault !== undefined) faults.push(moduleFault)\n",""),("  // ─── Resolve app source and FS entries","  const moduleFault = moduleWriteFault(root, slug)\n  if (moduleFault !== undefined) refuseChallenge(slug, [moduleFault])\n  // ─── Resolve app source and FS entries")],c),
 ('keygen: module looked at after the declaration is written',K,[("  const moduleFault = moduleWriteFault(root, slug)\n  if (moduleFault !== undefined) faults.push(moduleFault)\n",""),("    mkdirSync(dirname(outputWasmPath)","    if (moduleWriteFault(root, slug) !== undefined) refuseChallenge(slug, [moduleWriteFault(root, slug)!])\n    mkdirSync(dirname(outputWasmPath)")],c),
 ('keygen: module looked at after its folder is made',K,[("  const moduleFault = moduleWriteFault(root, slug)\n","  mkdirSync(dirname(resolve(root, ...moduleSteps(slug))), { recursive: true })\n  const moduleFault = moduleWriteFault(root, slug)\n")],c),
 ('keygen: goes on after a refusal',K,[("  process.exit(1)\n}\n\nasync function processChallenge","}\n\nasync function processChallenge")],c),
 ('keygen: declaration followed as before',K,[("  writeFault(root, ['platform', 'challenge', slug, 'challenge.yaml'], 'challenge.yaml')","  openedFileFault(resolve(root, 'platform', 'challenge', slug, 'challenge.yaml'), 'challenge.yaml')")],c),
 ('keygen: a dangling declaration passed over',K,[("    return lstatSync(join(folder, 'challenge.yaml'), { throwIfNoEntry: false }) !== undefined","    return existsSync(join(folder, 'challenge.yaml'))")],c),
 ('keygen: a folder that cannot be looked into passed over',K,[("  } catch {\n    return true\n  }","  } catch {\n    return false\n  }")],c),
 ('keygen: the first loop reads through a link',K,[("if (declarationFault(root, slug) !== undefined) continue","if (false) continue")],c),
 ('keygen: a last line',K,[("  for (const fault of faults) console.error(`[${plainForm(slug)}] ${fault}`)\n","  for (const fault of faults) console.error(`[${plainForm(slug)}] ${fault}`)\n  console.error('Nothing was changed.')\n")],c),
 ('retype: name not looked at',T,[("  if (nameFault !== undefined) return refused([nameFault])\n","")],r+c),
 ('retype: declaration looked at last, after both writes',T,[(DECLLOOK,""),("  // ── Keygen rerun on backend change",DECLLOOK+"  // ── Keygen rerun on backend change")],c),
 ('retype: declaration looked at after the app is written',T,[(DECLLOOK,""),("  // ── Declaration-only mutations",DECLLOOK+"  // ── Declaration-only mutations")],c),
 ('retype: app looked at after it is written',T,[(APPLOOK,""),("    writeFileSync(newAppFile, rewritten, 'utf8')\n","    writeFileSync(newAppFile, rewritten, 'utf8')\n"+APPLOOK)],c),
 ('retype: app not looked at',T,[("[...(appFault === undefined ? [] : [appFault]), ...keygenWriteFaults(root, args.slug)]","keygenWriteFaults(root, args.slug)")],c),
 ("retype: keygen's files not looked at",T,[(", ...keygenWriteFaults(root, args.slug)]","]")],c),
 ("retype: keygen's files looked at for --difficulty too",T,[(DECLLOOK,DECLLOOK+"  if (keygenWriteFaults(root, args.slug).length > 0) return refused(keygenWriteFaults(root, args.slug))\n")],c),
 ('retype: only the template of keygen\'s files',U,[("...(module === undefined ? [] : [module])","")],c),
 ('retype: only the module of keygen\'s files',U,[("return [...templateWriteFaults(root), ...(module","return [...(module")],c),
 ('retype: no last line',T,[("[...faults, 'Nothing was changed.'].join","[...faults].join")],c),
 ('retype: the last line also when keygen fails',T,[("message: `keygen failed for ${args.slug}: ${(err as Error).message}`","message: `keygen failed for ${args.slug}: ${(err as Error).message}\\nNothing was changed.`")],c),
 ('retype: exit status 3',T,[("const refused = (faults: readonly string[]): RetypeResult => ({\n  exitCode: 1,","const refused = (faults: readonly string[]): RetypeResult => ({\n  exitCode: 3,")],c),
 ('create: looked at after the files are written',C,[(CREATELOOK,""),("  // ── 7. Auto-run keygen",CREATELOOK+"  // ── 7. Auto-run keygen")],c),
 ('create: not looked at',C,[(CREATELOOK,"")],c),
 ('create: looked at after git',C,[(CREATELOOK,""),("  // The number is assigned here",CREATELOOK+"  // The number is assigned here")],n),
 ('create: without Error:',C,[("`Error: ${fault}\\n`","`${fault}\\n`")],c),
 ('create: looked at before the layout check',C,[(CREATELOOK,""),("  let primary: Locale\n","  let primary: Locale\n"+CREATELOOK.replace('root, slug','root, args.slug'))],c),
 ('K4 by itself: module looked at after [skip]',K,[("  const moduleFault = moduleWriteFault(root, slug)\n  if (moduleFault !== undefined) faults.push(moduleFault)\n",""),("  // ─── Resolve app source and FS entries","  const moduleFault = moduleWriteFault(root, slug)\n  if (moduleFault !== undefined) refuseChallenge(slug, [moduleFault])\n  // ─── Resolve app source and FS entries")],c+['-t','K4']),
 ('keygen: the refusals of a challenge one at a time',K,[("  if (moduleFault !== undefined) faults.push(moduleFault)\n","  if (moduleFault !== undefined && faults.length === 0) faults.push(moduleFault)\n")],c),
 ('keygen: module not looked at with --force',K,[("  const moduleFault = moduleWriteFault(root, slug)\n","  const moduleFault = force ? undefined : moduleWriteFault(root, slug)\n")],c),
 ('keygen: module not looked at for a challenge that is named',K,[("  const moduleFault = moduleWriteFault(root, slug)\n","  const moduleFault = process.argv.includes(slug) ? undefined : moduleWriteFault(root, slug)\n")],c),
 ('keygen: wasm-pack\'s folders not looked at before the advice',K,[("    if (faults.length > 0) {\n      for (const fault of faults) console.error(fault)","    if (false) {\n      for (const fault of faults) console.error(fault)")],c),
 ('keygen: only virtual-fs looked at before the advice',K,[("WASM_PACK_MODULES.map((path)","WASM_PACK_MODULES.slice(0, 1).map((path)")],c),
 ('keygen: the folders themselves taken for files',K,[("WASM_PACK_MODULES.map((path)","WASM_PACK_OUT_DIRS.map((path)")],c),
 ('retype: nothing refused from fastapi to flask',T,[("    if (faults.length > 0) return refused(faults)\n","    if (faults.length > 0 && args.backend !== 'flask') return refused(faults)\n")],c),
 ('retype: nothing refused with --difficulty beside it',T,[("    if (faults.length > 0) return refused(faults)\n","    if (faults.length > 0 && args.difficulty === undefined) return refused(faults)\n")],c),
 ('retype: keygen started where the script lies',T,[("    cwd: root,","    cwd: PROJECT_ROOT,")],c+['-t','keygen is started']),
 ('keygen: goes on after the template is refused',K,[("    for (const fault of templateFaults) console.error(fault)\n    process.exit(1)\n","    for (const fault of templateFaults) console.error(fault)\n")],c),
 ('create: looked at before the collision',C,[(CREATELOOK,""),("  // ── 3. Collision detection",CREATELOOK+"  // ── 3. Collision detection")],c),
]

def run(root,tests):
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    p=subprocess.run(['node_modules/.bin/vitest','run','--bail','1',*tests],cwd=root,env=env,capture_output=True,text=True)
    out=re.sub(r'\x1b\[[0-9;]*m','',p.stdout+p.stderr); m=re.search(r'FAIL\s+(\S+) > (.*)',out)
    return p.returncode,(f"{os.path.basename(m[1])}: {m[2].split(' > ')[-1]}" if m else '?')

results=[None]*len(M); left=[i for i,m in enumerate(M) if re.search(os.environ.get('ONLY',''),m[0])]; lock=threading.Lock(); bad=[]
def work(root):
    code,first=run(root,u+c+r+n)
    if code!=0: bad.append(f'{root} is not green as it is: {first}'); return
    while True:
        with lock:
            if not left: return
            i=left.pop(0)
        name,file,subs,tests=M[i]; path=os.path.join(root,file); src=open(path).read(); s=src
        for a,b in subs:
            if s.count(a)!=1: results[i]=('NOT APPLIED',a[:50]); break
            s=s.replace(a,b)
        else:
            open(path,'w').write(s); assert open(path).read()!=src
            code,first=run(root,tests); results[i]=('red' if code else 'SURVIVED',first if code else '')
            open(path,'w').write(src)
ts=[threading.Thread(target=work,args=(os.path.abspath(p),)) for p in sys.argv[1:]]
[t.start() for t in ts]; [t.join() for t in ts]
print('\n'.join(bad) or f'green as it is: {len(ts)} copies')
for i,(m,res) in enumerate(zip(M,results),1):
    if res: print(f"| {i} | {m[0]} | {res and res[0]} | {res and res[1]} |")
