#!/usr/bin/env python3
"""The mutations of T-0099: each breaks the code on purpose, runs the tests that should notice, and puts it back.

usage: mutate-T-0099.py <copy of the repository, with node_modules and .vitepress/wasm> [<first> <last>]
Never run it on a checkout: the hook's tests compare the real repository. Two need a file system that tells letter case
apart (TMPDIR on a case-sensitive image; marked CASE). STRICT stands for a file system that tells NFC and NFD apart, as
Linux's do: it makes the mutated line fail where the name is not listed as it is spelled.
"""
import os, re, subprocess, sys

R = os.path.abspath(sys.argv[1]) + '/'
# N35 validates upstream's own challenges in a fresh clone of the repository, which a copy is not: it fails there with
# nothing broken, and would pass for a mutation that was noticed.
ONLY = ['-t', '^(?!.*N35)']
U,V,A,K,N,Q='scripts/challenge-utils.ts','scripts/challenge-validate.ts','scripts/challenge-analyze.ts','scripts/challenge-keygen.ts','scripts/challenge-numbers.ts','tests/unit/scripts/'
u=[Q+'source-ref.test.ts']; v=['tests/challenge-validate.test.ts']; a=['tests/challenge-analyze.test.ts']; c=[Q+'source-ref-commands.test.ts']; l=[Q+'challenge-verify-L1.test.ts']; w=['tests/challenge-utils.test.ts']; n=[Q+'challenge-numbers.test.ts']
def STRICT(path): return "readFileSync(((p: string): string => { if (!readdirSync(dirname(p)).includes(p.slice(dirname(p).length + 1))) throw new Error('ENOENT, strictly'); return p })(%s), 'utf-8')" % path
M=[
 ('win32-only absolute: drive letter needs a slash',U,"|[A-Za-z]:)/","|[A-Za-z]:[\\\\/])/",u),
 ('single backslash is AF1',U,"|\\\\\\\\|[A-Za-z]:)","|\\\\|[A-Za-z]:)",u),
 ('AF2 by prefix',U,"if (steps[0] === '..')","if (simple.startsWith('..'))",u),
 ('AF2 by includes',U,"if (steps[0] === '..')","if (ref.includes('..'))",u),
 ('AF3 after AF2',U,"if (simple === '.' || ref.endsWith('/')) return","if (simple === '.' || (ref.endsWith('/') && !simple.startsWith('..'))) return",u),
 ('stat for lstat',U,"      stats = lstatSync(path, { throwIfNoEntry: false })\n    } catch (err) {\n      if (isNotThere","      stats = statSync(path, { throwIfNoEntry: false })\n    } catch (err) {\n      if (isNotThere",u),
 ('src not looked at',U,"    if (stats.isSymbolicLink()) {\n      return refused(","    if (i > 0 && stats.isSymbolicLink()) {\n      return refused(",u),
 ('unlisted folder is absent',U,"        names = readdirSync(path)\n      } catch (err) {\n        return unchecked(name, err)","        names = readdirSync(path)\n      } catch (err) {\n        return { state: 'absent' }",u),
 ('CASE: first candidate taken',U,"found.length === 1 ? found[0]","found.length >= 1 ? found[0]",u),
 ('declared spelling returned',U,"      path = join(path, found)","      path = join(path, step)",u),
 ('AF7 before AF6',U,"    } else if (!stats.isFile()) {\n      return refused(`names","    } else if (!stats.isFile() && !isOtherCase) {\n      return refused(`names",u),
 ('CASE: NFC not taken',U,"return only(nfc) ??","return",u),
 ('STRICT: validation opens the flag by its declared spelling',V,"readFileSync(files.flag.at.path, 'utf-8')",STRICT('join(srcDir, files.flag.ref)'),v),
 ('validate gives git the declared name',V,"if (ref.state === 'file') named.push(ref.name)","if (ref.state === 'file') named.push(ref === app ? 'caf\\u00e9.py' : ref.name)",v),
 ('link on the way not named',V,"else if (ref.state === 'refused' && ref.link !== undefined) links.add(ref.link)","",v),
 ('looks above the root',V,"stateOf(join(root, folder)) === 'link'\n  const first","stateOf(join(root, folder)) === 'link' || stateOf(root) === 'link'\n  const first",v),
 ('only its own folder',V,"foldersDownTo(tree, slug).find(isLink)","foldersDownTo(tree, slug).slice(-1).find(isLink)",v+l),
 ('isDeclarationLinked old',V,"  return [...folders, `platform","  return [...folders.slice(-1), `platform",l),
 ('brief not asked',V,"  if (fault !== undefined) return { label, passed: false, message: fault }","",v),
 ('analysis dedups by declared name',A,"  const { name, path } = app\n","  const { path } = app\n  const name = 'caf\u00e9.py'\n",a),
 ('src by existsSync in the analysis',A,"stateOf(srcDir) === 'absent'","!existsSync(srcDir)",a),
 ('default not told',U,"(declaration[key] ?? undefined) === undefined","false",a),
 ('analysis skips .fsignore',A,"  if (ignoreFault !== undefined) errors.push(ignoreFault)","",a),
 ('.fsignore link refused outright',U,"    stats = statSync(path, { throwIfNoEntry: false })\n  } catch (err) {\n    if (isNotThere(err)) return undefined","    stats = lstatSync(path, { throwIfNoEntry: false })\n  } catch (err) {\n    if (isNotThere(err)) return undefined",a),

 ('numbers wait',N,"statSync(yamlPath).isFile() ? readFileSync(yamlPath, 'utf-8') : undefined","readFileSync(yamlPath, 'utf-8')",c),
 ('keygen judges after [skip]',K,"  if (faults.length > 0) refuseChallenge(slug, faults)\n\n  // Check","  // Check",c),
 ('keygen prints and goes on',K,"  process.exit(1)\n}\n\nasync function processChallenge","}\n\nasync function processChallenge",c),
 ('keygen stops in the first loop',K,"!== undefined) continue\n    const declaration","!== undefined) process.exit(1)\n    const declaration",c),
 ('keygen dedups by declared name',K,"f.virtualPath !== `/${appAt.name}`","f.virtualPath !== `/${app.ref}`",c),
 ('keygen falls back to existsSync',K,"    if (appAt.state !== 'file') {\n      console","    if (appAt.state !== 'file' && !existsSync(resolve(srcDir, app.ref))) {\n      console",c),
 ('NUL not looked for',U,"  if (ref.includes('\\0')) return { state: 'absent' }\n","",u),
 ('a link found under another spelling is passed over',U,"    if (stats.isSymbolicLink()) {","    if (stats.isSymbolicLink() && (i === 0 || name.split('/')[i - 1] === steps[i - 1])) {",u),
 ('a backslash is a folder in the path that is opened',U,"      const absolutePath = join(dir, entry)","      const absolutePath = join(dir, entry.replaceAll('\\\\', '/'))",w),
 ('an empty flag: is no default',U,"(declaration[key] ?? undefined) === undefined","declaration[key] === undefined",c),
 ('analysis by itself: flag not judged',A,"app.state === 'refused' || flag.state === 'refused' ||","app.state === 'refused' ||",a),
 ('analysis by itself: scans although refused',A,"app.state === 'refused' || flag.state === 'refused' ||","",a),
 ('analysis: returns at once without src/',A,"  const { app, flag } = declaredFiles(declaration, srcDir)\n","  if (isMissing) return [...errors, `src/ directory not found: ${srcDir}`]\n  const { app, flag } = declaredFiles(declaration, srcDir)\n",a),
 ('numbering says of an unread declaration that it has no number',V,".filter((entry) => !entry.isUnread)","",c),
 ('an unread declaration is not marked',N,"...(text === undefined ? { isUnread: true as const } : {}), ","",n),
 ('M1: keygen asks the disk again for a flag that is not there',K,"    if (flag.at.state !== 'file') {","    if (flag.at.state !== 'file' && existsSync(resolve(srcDir, flag.ref))) flag.at = { state: 'file', name: flag.ref, path: resolve(srcDir, flag.ref) }\n    if (flag.at.state !== 'file') {",c),
 ('M2, STRICT: keygen opens the flag by its declared spelling',K,"readFileSync(flag.at.path, 'utf-8')",STRICT('resolve(srcDir, flag.ref)'),c),
 ('STRICT: keygen opens the app by its declared spelling',K,"readFileSync(appAt.path, 'utf-8')",STRICT('resolve(srcDir, app.ref)'),c),
 ('CONTROL, STRICT: keygen opens the flag by the name of the disk (must survive)',K,"readFileSync(flag.at.path, 'utf-8')",STRICT('flag.at.path'),c),
 ('M3: validation reads a flag that is not there',V,"  if (files.flag.at.state === 'file') {\n    const flagValue = readFileSync(files.flag.at.path,","  if (files.flag.at.state !== 'refused' && existsSync(join(srcDir, files.flag.ref))) {\n    const flagValue = readFileSync(join(srcDir, files.flag.ref),",c),
 ('keygen reads the link and then refuses it',K,"  const faults = [app.at, flag.at]","  if (existsSync(resolve(srcDir, app.ref))) readFileSync(resolve(srcDir, app.ref))\n  const faults = [app.at, flag.at]",c),
 ('isDeclarationLinked old, hook',V,"  return [...folders, `platform","  return [...folders.slice(-1), `platform",c),
]

env={k:x for k,x in os.environ.items() if k!='NODE_OPTIONS'}
def tests(files):
    return subprocess.run(['npx','vitest','run','--bail','1',*ONLY,*files],cwd=R,env=env,capture_output=True,text=True,timeout=300)
first,last=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (1,len(M))
# Nothing is broken yet: every file that is asked below must be green, or a red one proves nothing.
for files in sorted({tuple(m[4]) for i,m in enumerate(M,1) if first<=i<=last}):
    r=tests(files); print(f"| — | nothing broken: {', '.join(map(os.path.basename,files))} | {'NOT GREEN' if r.returncode else 'green'} | |",flush=True)
    if r.returncode: sys.exit(1)
for i,(name,f,x,y,t) in enumerate(M,1):
    if not first<=i<=last: continue
    s=open(R+f).read()
    if s.count(x)!=1: print(f'| {i} | {name} | NOT APPLIED ({s.count(x)}) | |',flush=True); continue
    open(R+f,'w').write(s.replace(x,y))
    try:
        r=tests(t)
        out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); m=re.search(r'FAIL\s+(\S+) > (.*)',out)
        print(f"| {i} | {name} | {'red' if r.returncode else 'SURVIVED'} | {(os.path.basename(m.group(1))+': '+m.group(2).split(' > ')[-1]) if m else ''} |",flush=True)
    finally: open(R+f,'w').write(s)
