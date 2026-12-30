// Spec 0012 N52, N53 (AC-26) on the commands themselves, in a copy of the tooling: keygen, create:challenge and
// challenge:retype refuse in the words of "Canonical strings" before they write through a link, or wait for a FIFO.
// Nothing of the machine decides an answer: the module template is made here, wasm-tools, wasm-opt and pnpm are scripts
// of the lab, and so is `which`; PATH holds nothing else, and what a command puts into the temporary folder stays in the lab.
// A command that waits ends with no exit status, long before the time limit of its case.
import { execFileSync, spawnSync } from 'node:child_process'
import {
  chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, renameSync, rmSync, symlinkSync, utimesSync, writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { NO_MODES, makeLab, type Lab } from '../../__helpers__/rangeGit'

const REPO_ROOT = resolve(import.meta.dirname, '../../..')
const WAITING = 10_000

/** The texts of the committee's twenty-second resolution, written out here and not taken from the code. */
const WP1 = (path: string) => `${path} is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.`
const WP2 = (path: string) => `${path} is a symbolic link, and this command does not write through it. Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.`
const WP3 = (path: string) => `${path} is not a folder, and this command needs a folder there. Move what is there somewhere else, put a folder in its place, then run the command again.`
const WP4 = (path: string) => `${path} is not a regular file, and the range's own tools keep a file at this path. Move what is there somewhere else, then run the command again.`
const WP5 = (path: string, code: string) => `${path} could not be checked: the system answered ${code}. This command did not write there. Put that right, then run the command again.`

const MODULE = (slug = 'x') => `platform/public/challenge/${slug}/runtime.wasm`
const YAML = (slug = 'x') => `platform/challenge/${slug}/challenge.yaml`
const APP = (slug = 'x') => `platform/challenge/${slug}/src/app.py`
const TEMPLATE = '.vitepress/wasm/template.wasm'
const WASM_PACK = '.vitepress/wasm/virtual-fs/virtual_fs_bg.wasm'

/** A module with nothing in it but a custom section, large enough for keygen's look at its size. */
const EMPTY_MODULE = Buffer.concat([Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, 0, 102, 1, 0x70]), Buffer.alloc(100, 7)])

describe.skipIf(process.platform === 'win32')('0012 N52, N53: the commands', { timeout: 120_000 }, () => {
  let lab: Lab
  let root: string
  let env: NodeJS.ProcessEnv

  beforeAll(() => {
    lab = makeLab('wxl-write-path-cmd-')
    root = join(lab.base, 'range')
    mkdirSync(join(lab.base, 'tmp'))
    env = { ...lab.env, NODE_NO_WARNINGS: '1', PATH: join(lab.base, 'bin'), TMPDIR: join(lab.base, 'tmp') }
    for (const key of Object.keys(env)) if (/^(WXL_|GITHUB_)/.test(key)) delete env[key]
  })
  afterAll(() => lab.remove())
  beforeEach(() => {
    mkdirSync(root)
    for (const rel of ['package.json', 'scripts', '.vitepress']) {
      cpSync(join(REPO_ROOT, rel), join(root, rel), {
        recursive: true,
        filter: (path) => !['dist', 'cache', '.temp', 'wasm'].includes(relative(join(REPO_ROOT, '.vitepress'), path).split(sep)[0]),
      })
    }
    symlinkSync(join(REPO_ROOT, 'node_modules'), join(root, 'node_modules'))
    put(WASM_PACK, EMPTY_MODULE)
    put(TEMPLATE, EMPTY_MODULE)
    put('platform/zh-TW/index.md', '# Home\n')
    for (const [i, slug] of ['a', 'x', 'z'].entries()) challenge(slug, i + 1)
    mkdirSync(join(lab.base, 'outside/folder'), { recursive: true })
    writeFileSync(outside('file'), 'OUTSIDE\n')
    // Both follow a link at the file they write, as the real ones do (measure-T-0101.md).
    lab.script('bin/which', 'IFS=:; for d in $PATH; do [ -x "$d/$1" ] && exit 0; done; exit 1')
    tool('wasm-tools', 'in="$2"; while [ $# -gt 1 ]; do [ "$1" = -o ] && out="$2"; shift; done; /bin/cat "$in" > "$out"')
    tool('pnpm', `exec ${JSON.stringify(process.execPath)} --experimental-strip-types scripts/challenge-keygen.ts "\${@: -1}"`)
  })
  afterEach(() => {
    // The working folder of a keygen that was refused, or that failed, is gone as well.
    expect(readdirSync(join(lab.base, 'tmp')).filter((name) => name.startsWith('wxl-keygen-'))).toEqual([])
    for (const name of ['range', 'outside', 'bin', 'ran']) rmSync(join(lab.base, name), { recursive: true, force: true })
  })

  const outside = (name: string): string => join(lab.base, 'outside', name)
  function put(rel: string, text: string | Buffer): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    writeFileSync(join(root, rel), text)
  }
  function challenge(slug: string, number: number): void {
    put(YAML(slug), `number: ${number}\nbackend: flask\ndifficulty: easy\napp: app.py\n`)
    put(APP(slug), 'from flask import Flask, request\napp = Flask(__name__)\n')
    put(`platform/challenge/${slug}/src/flag.txt`, 'FLAG{long_enough}\n')
    put(`platform/zh-TW/challenge/${slug}/index.md`, '---\ntitle: T\nlayout: challenge\n---\n')
  }
  /** A link at `rel`, in the place of what is there. */
  function link(rel: string, target: string): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    rmSync(join(root, rel), { recursive: true, force: true })
    symlinkSync(target, join(root, rel))
  }
  /** What is at `rel` goes outside, and a link to it stays. */
  function moveOut(rel: string): void {
    renameSync(join(root, rel), outside('moved'))
    symlinkSync(outside('moved'), join(root, rel))
  }
  function fifo(rel: string): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    rmSync(join(root, rel), { recursive: true, force: true })
    execFileSync('mkfifo', [join(root, rel)])
  }
  /** A program of the lab that leaves a mark when it runs. */
  function tool(name: string, text: string): void {
    lab.script(`bin/${name}`, `/bin/mkdir -p '${join(lab.base, 'ran')}'; : > '${join(lab.base, 'ran', name)}'\n${text}`)
  }
  const ran = (): string[] => (existsSync(join(lab.base, 'ran')) ? readdirSync(join(lab.base, 'ran')).sort() : [])

  interface Ran { status: number | null; stdout: string[]; stderr: string[] }
  const lines = (text: string): string[] => text.split('\n').filter((l) => l !== '')
  function node(args: string[]): Ran {
    const r = spawnSync(process.execPath, args, { cwd: root, env, encoding: 'utf8', timeout: WAITING, killSignal: 'SIGKILL' })
    return { status: r.status, stdout: lines(r.stdout), stderr: lines(r.stderr) }
  }
  const keygen = (...args: string[]): Ran => node(['--experimental-strip-types', 'scripts/challenge-keygen.ts', ...args])

  /** Every entry below `dir`, by `lstat`: type and mode, inode, time of the last change, and a link's target or a file's bytes. */
  function snapshot(dir: string, below = ''): string[] {
    return readdirSync(join(dir, below)).sort().flatMap((name) => {
      const rel = join(below, name)
      const s = lstatSync(join(dir, rel), { bigint: true })
      const held = s.isSymbolicLink() ? readlinkSync(join(dir, rel)) : s.isFile() ? readFileSync(join(dir, rel)).toString('base64') : ''
      return [`${rel} ${s.mode.toString(8)} ${s.ino} ${s.mtimeNs} ${held}`, ...(s.isDirectory() ? snapshot(dir, rel) : [])]
    })
  }
  const outsideNow = (): string[] => snapshot(join(lab.base, 'outside'))
  /** A challenge's sources and what is published of it. */
  const ofChallenge = (slug: string): string[] => snapshot(join(root, 'platform')).filter((l) => l.split(' ')[0].split('/').includes(slug))

  /** Keygen stops at `x` with `texts`: `a` is done, `x` and `z` are as they were, and so is what is outside. */
  function keygenStopsAtX(texts: string[], ...args: string[]): void {
    const before = [ofChallenge('x'), ofChallenge('z'), outsideNow()]
    const r = keygen(...args)
    expect([r.status, r.stderr.filter((l) => !l.startsWith('[warn]'))]).toEqual([1, texts.map((t) => `[x] ${t}`)])
    expect([ofChallenge('x'), ofChallenge('z'), outsideNow()]).toEqual(before)
    expect(existsSync(join(root, MODULE('a')))).toBe(true)
  }

  it('without a link keygen builds all three', () => {
    expect(keygen().status).toBe(0)
    for (const slug of ['a', 'x', 'z']) {
      expect(readFileSync(join(root, YAML(slug)), 'utf8')).toContain(`wasmModule: /challenge/${slug}/runtime.wasm`)
      expect(existsSync(join(root, MODULE(slug)))).toBe(true)
    }
  })

  // ── K1: what a challenge publishes ────────────────────────────────────────
  it('K1: runtime.wasm a link to a file outside', () => {
    link(MODULE(), outside('file'))
    keygenStopsAtX([WP2(MODULE())])
  })
  it('K1: the same with --force', () => {
    link(MODULE(), outside('file'))
    keygenStopsAtX([WP2(MODULE())], '--force')
  })
  it.each([[['x']], [['--force', 'x']]])('K1: the same with the challenge named: %j; the others are not touched', (args) => {
    link(MODULE(), outside('file'))
    const before = [snapshot(join(root, 'platform')), outsideNow()]
    const r = keygen(...args)
    expect([r.status, r.stderr.filter((l) => !l.startsWith('[warn]'))]).toEqual([1, [`[x] ${WP2(MODULE())}`]])
    expect([snapshot(join(root, 'platform')), outsideNow()]).toEqual(before)
  })
  it('K1: a wasmModule that names another place does not lead the write there', () => {
    put(YAML(), `${readFileSync(join(root, YAML()), 'utf8')}wasmModule: /../../../outside/file\n`)
    const before = outsideNow()
    expect(keygen('x').status).toBe(0)
    expect(outsideNow()).toEqual(before)
    expect(existsSync(join(root, MODULE()))).toBe(true)
    expect(readFileSync(join(root, YAML()), 'utf8')).toContain('wasmModule: /challenge/x/runtime.wasm\n')
  })
  it.each([
    ['to a name outside that is not there', () => outside('new')],
    ['to nothing', () => outside('no/folder/f')],
    ['into the range', () => join(root, 'platform/zh-TW/index.md')],
  ])('K1: runtime.wasm a link %s', (_where, target) => {
    link(MODULE(), target())
    keygenStopsAtX([WP2(MODULE())])
    expect(readFileSync(join(root, 'platform/zh-TW/index.md'), 'utf8')).toBe('# Home\n')
  })
  it.each(['to a folder', 'to nothing'])('K1: the challenge\'s public folder a link %s: no empty folder is made either', (where) => {
    link('platform/public/challenge/x', where === 'to nothing' ? outside('gone') : outside('folder'))
    keygenStopsAtX([WP1('platform/public/challenge/x')])
  })
  it.each(['platform/public/challenge', 'platform/public'])('K1: %s a link: the first challenge stops, nothing is made outside', (folder) => {
    for (const target of [outside('folder'), outside('gone')]) {
      link(folder, target)
      const before = [snapshot(join(root, 'platform')), outsideNow()]
      const r = keygen()
      expect([r.status, r.stderr]).toEqual([1, [`[a] ${WP1(folder)}`]])
      expect([snapshot(join(root, 'platform')), outsideNow()]).toEqual(before)
    }
  })

  // ── K2: other things in the way, and no waiting ───────────────────────────
  it.each([
    ['runtime.wasm a FIFO', () => fifo(MODULE()), WP4(MODULE())],
    ['runtime.wasm a folder', () => mkdirSync(join(root, MODULE()), { recursive: true }), WP4(MODULE())],
    ['the public folder a file', () => put('platform/public/challenge/x', 'mine'), WP3('platform/public/challenge/x')],
    ['the public folder a FIFO', () => fifo('platform/public/challenge/x'), WP3('platform/public/challenge/x')],
  ])('K2: %s', (_state, make, text) => {
    make()
    keygenStopsAtX([text])
  })

  // ── K3: several challenges, several texts ─────────────────────────────────
  it('K3: a text for the app and one for the module; no last line; another challenge by its name is built', () => {
    link(MODULE(), outside('file'))
    put(YAML(), 'number: 2\nbackend: flask\napp: ../x.py\n')
    keygenStopsAtX([
      'app in challenge.yaml leads out of src/: "../x.py". Name a file inside the challenge\'s own src/ folder, by its path from there, such as app.py.',
      WP2(MODULE()),
    ])
    rmSync(join(root, MODULE('a')))
    expect(keygen('a').status).toBe(0)
    expect(existsSync(join(root, MODULE('a')))).toBe(true)
  })

  // ── K4: before [skip] ─────────────────────────────────────────────────────
  it('K4: a link to a module that is newer than everything', () => {
    put(YAML(), `${readFileSync(join(root, YAML()), 'utf8')}wasmModule: /challenge/x/runtime.wasm\n`)
    link(MODULE(), outside('file'))
    utimesSync(outside('file'), new Date(Date.now() + 60_000), new Date(Date.now() + 60_000))
    keygenStopsAtX([WP2(MODULE())])
  })

  // ── K5: the template's two files, before anything else is asked or started ─
  /** Keygen stops with `text` before any challenge; no program was started, and nothing changed. */
  function keygenStopsAtTemplate(text: string | string[], ...args: string[]): void {
    const before = [snapshot(root), outsideNow()]
    const r = keygen(...args)
    expect(r).toEqual({ status: 1, stdout: [], stderr: [text].flat() })
    expect(ran()).toEqual([])
    expect([snapshot(root), outsideNow()]).toEqual(before)
  }
  const OPT = `${TEMPLATE}.opt`
  /** Keygen's `wasm-opt`; without this call there is none, which the case checks. */
  const withWasmOpt = (): void => tool('wasm-opt', 'in="$3"; while [ $# -gt 1 ]; do [ "$1" = -o ] && out="$2"; shift; done; /bin/cat "$in" > "$out"')
  const isThere = (name: string): boolean => spawnSync('which', [name], { env }).status === 0

  it.each([['with wasm-tools', true], ['without it', false]])('K5: template.wasm a link, %s', (_case, hasTools) => {
    if (!hasTools) rmSync(join(lab.base, 'bin/wasm-tools'))
    expect(isThere('wasm-tools')).toBe(hasTools)
    for (const target of [outside('file'), outside('new')]) {
      link(TEMPLATE, target)
      keygenStopsAtTemplate(WP2(TEMPLATE), '--force')
    }
  })
  it('K5: template.wasm a link to one that is newer, without --force', () => {
    moveOut(TEMPLATE)
    utimesSync(outside('moved'), new Date(Date.now() + 60_000), new Date(Date.now() + 60_000))
    keygenStopsAtTemplate(WP2(TEMPLATE))
  })
  it.each([['with wasm-opt', true], ['without it', false]])('K5: template.wasm.opt a link, %s', (_case, hasTool) => {
    if (hasTool) withWasmOpt()
    expect(isThere('wasm-opt')).toBe(hasTool)
    link(OPT, outside('file'))
    keygenStopsAtTemplate(WP2(OPT), '--force')
    keygenStopsAtTemplate(WP2(OPT))
  })
  it.each([
    ['a whole one', () => moveOut('.vitepress/wasm')],
    ['an empty folder', () => link('.vitepress/wasm', outside('folder'))],
    ['nothing', () => link('.vitepress/wasm', outside('gone'))],
  ])('K5: .vitepress/wasm a link to %s: named once, and no advice to build through it', (_where, make) => {
    make()
    keygenStopsAtTemplate(WP1('.vitepress/wasm'))
  })
  it.each([
    ['a FIFO', fifo],
    ['a folder', (rel: string) => { rmSync(join(root, rel), { force: true }); mkdirSync(join(root, rel)) }],
  ])('K5: %s in the place of either file', (_state, make) => {
    withWasmOpt()
    make(TEMPLATE)
    keygenStopsAtTemplate(WP4(TEMPLATE))
    rmSync(join(root, TEMPLATE), { recursive: true })
    put(TEMPLATE, EMPTY_MODULE)
    make(OPT)
    keygenStopsAtTemplate(WP4(OPT))
  })
  it('K5: both files: a text each', () => {
    link(TEMPLATE, outside('file'))
    link(OPT, outside('file'))
    keygenStopsAtTemplate([WP2(TEMPLATE), WP2(OPT)])
  })
  it('K5: a template.wasm.opt left by an earlier run is no reason to stop', () => {
    withWasmOpt()
    put(OPT, 'left')
    expect(keygen('--force').status).toBe(0)
    expect([ran(), existsSync(join(root, OPT))]).toEqual([['wasm-opt', 'wasm-tools'], false])
  })
  it('K5: with no link, a missing output of wasm-pack is said as before', () => {
    const advice = { status: 1, stdout: [], stderr: [`Template WASM not found: ${join(root, WASM_PACK)}`, 'Run `pnpm wasm:build` first.'] }
    rmSync(join(root, WASM_PACK))
    mkdirSync(join(root, '.vitepress/wasm/asgi-bridge'))
    expect(keygen()).toEqual(advice)
    rmSync(join(root, '.vitepress/wasm'), { recursive: true })
    expect(keygen()).toEqual(advice)
  })
  const VIRTUAL_FS = '.vitepress/wasm/virtual-fs'
  const ASGI_BRIDGE = '.vitepress/wasm/asgi-bridge'
  it.each([
    ['virtual-fs a link to an empty folder', () => link(VIRTUAL_FS, outside('folder')), [WP1(VIRTUAL_FS)]],
    ['virtual-fs a link to nothing', () => link(VIRTUAL_FS, outside('gone')), [WP1(VIRTUAL_FS)]],
    ['virtual-fs a file', () => { rmSync(join(root, VIRTUAL_FS), { recursive: true }); put(VIRTUAL_FS, 'mine') }, [WP3(VIRTUAL_FS)]],
    ['its module a link to nothing', () => link(WASM_PACK, outside('gone')), [WP2(WASM_PACK)]],
    ['asgi-bridge a link, and no virtual-fs yet', () => { rmSync(join(root, VIRTUAL_FS), { recursive: true }); link(ASGI_BRIDGE, outside('folder')) }, [WP1(ASGI_BRIDGE)]],
    ['both', () => { link(VIRTUAL_FS, outside('folder')); link(ASGI_BRIDGE, outside('folder')) }, [WP1(VIRTUAL_FS), WP1(ASGI_BRIDGE)]],
  ])('K5: where wasm-pack would write, %s: no advice to build through it', (_state, make, texts) => {
    make()
    keygenStopsAtTemplate(texts)
  })

  // ── K6: a declaration that the layout check passes over ───────────────────
  describe('K6: the challenge.yaml of a folder named dist', () => {
    /** Keygen stops at `dist`: `a` is done, `x` and `z` are as they were, and so is what is outside. */
    function stopsAtDist(text: string, ...args: string[]): void {
      const before = [ofChallenge('dist'), ofChallenge('x'), ofChallenge('z'), outsideNow()]
      const r = keygen(...args)
      expect([r.status, r.stderr.filter((l) => !l.startsWith('[warn]  '))]).toEqual([1, [`[dist] ${text}`]])
      expect([ofChallenge('dist'), ofChallenge('x'), ofChallenge('z'), outsideNow()]).toEqual(before)
      expect(existsSync(join(root, MODULE('a')))).toBe(args.length === 0)
    }
    beforeEach(() => challenge('dist', 9))

    it('a link to a declaration outside, with an old field that is not spoken of', () => {
      put(YAML('dist'), `${readFileSync(join(root, YAML('dist')), 'utf8')}flag_verifier: old\n`)
      moveOut(YAML('dist'))
      stopsAtDist(WP1(YAML('dist')))
    })
    it('a link to nothing: not passed over, by its name either', () => {
      link(YAML('dist'), outside('gone'))
      stopsAtDist(WP1(YAML('dist')), 'dist')
      stopsAtDist(WP1(YAML('dist')))
    })
    it('a link to a FIFO is a link; a FIFO itself is IR1, as before', () => {
      execFileSync('mkfifo', [outside('fifo')])
      link(YAML('dist'), outside('fifo'))
      const linked = keygen('dist')
      expect([linked.status, linked.stderr]).toEqual([1, [`[dist] ${WP1(YAML('dist'))}`]])
      rmSync(outside('fifo'))
      fifo(YAML('dist'))
      const itself = keygen('dist')
      expect([itself.status, itself.stderr]).toEqual([1, ['[dist] challenge.yaml is not, and does not lead to, a regular file. Put a regular file there.']])
    })
    it.skipIf(NO_MODES)('a folder that may not be looked into: not passed over', () => {
      chmodSync(join(root, 'platform/challenge/dist'), 0o000)
      try {
        const r = keygen('dist')
        expect([r.status, r.stderr]).toEqual([1, [`[dist] ${WP5(YAML('dist'), 'EACCES')}`]])
      } finally {
        chmodSync(join(root, 'platform/challenge/dist'), 0o755)
      }
    })
    it('without a challenge.yaml, or itself a link, it is no challenge, as before', () => {
      rmSync(join(root, YAML('dist')))
      const notFound = { status: 1, stdout: [], stderr: ['Challenge not found: dist'] }
      expect(keygen('dist')).toEqual(notFound)
      challenge('dist', 9)
      moveOut('platform/challenge/dist')
      expect(keygen('dist')).toEqual(notFound)
    })
  })
  it('K6: under any other name the layout check stops it first', () => {
    moveOut(YAML())
    const before = [snapshot(root), outsideNow()]
    const r = keygen()
    expect([r.status, r.stderr[0].slice(0, 7), r.stderr[1]]).toEqual([1, 'PL-E07:', `  "${YAML()}"`])
    expect([snapshot(root), outsideNow()]).toEqual(before)
  })

  // ── K7: an ordinary range ─────────────────────────────────────────────────
  it('K7: a range below a link, or itself reached by one: built, and the second run has nothing to do', () => {
    symlinkSync(lab.base, outside('up'))
    symlinkSync(join(outside('up'), 'range'), outside('range'))
    for (const cwd of [join(outside('up'), 'range'), outside('range')]) {
      rmSync(join(root, 'platform/public'), { recursive: true, force: true })
      const run = (): string[] => {
        const r = spawnSync(process.execPath, ['--preserve-symlinks-main', '--preserve-symlinks', '--experimental-strip-types', join(cwd, 'scripts/challenge-keygen.ts')], { cwd, env, encoding: 'utf8', timeout: WAITING, killSignal: 'SIGKILL' })
        return [String(r.status), ...lines(r.stdout).filter((l) => /^\[(done|skip|stale)\]/.test(l)).map((l) => l.slice(0, 10))]
      }
      expect(run()).toEqual(['0', '[done]  a', '[done]  x', '[done]  z'])
      expect(run()).toEqual(['0', '[skip] a: ', '[skip] x: ', '[skip] z: '])
    }
  })

  // ── challenge:retype ──────────────────────────────────────────────────────
  // tsx by its loader: its command opens a socket in the temporary folder, whose path is too long for one in the lab.
  const TSX = pathToFileURL(join(REPO_ROOT, 'node_modules/tsx/dist/loader.mjs')).href
  const retype = (...args: string[]): Ran => node(['--import', TSX, 'scripts/challenge-retype.ts', ...args])
  const DIFFICULTY = ['x', '--difficulty', 'hard']
  const BACKEND = ['x', '--backend', 'fastapi']
  const IR1 = (file: string) => `${file} is not, and does not lead to, a regular file. Put a regular file there.`
  /** The whole range and what is outside stay as they were, and keygen is not started. */
  function retypeRefuses(args: string[], texts: string[]): void {
    const before = [snapshot(root), outsideNow()]
    expect(retype(...args)).toEqual({ status: 1, stdout: [], stderr: [...texts, 'Nothing was changed.'] })
    expect([snapshot(root), outsideNow()]).toEqual(before)
    expect(ran()).toEqual([])
  }

  it('without a link challenge:retype changes the declaration, and with --backend the app and the module too', () => {
    expect(retype(...DIFFICULTY).status).toBe(0)
    expect(readFileSync(join(root, YAML()), 'utf8')).toContain('difficulty: hard')
    expect(ran()).toEqual([])
    expect(retype(...BACKEND).status).toBe(0)
    expect(readFileSync(join(root, YAML()), 'utf8')).toContain('backend: fastapi')
    expect(readFileSync(join(root, APP()), 'utf8')).toContain('from fastapi import')
    expect([ran().includes('pnpm'), existsSync(join(root, MODULE()))]).toEqual([true, true])
  })

  it.each([['--difficulty', DIFFICULTY], ['--backend', BACKEND]])('T1: %s with a linked challenge.yaml, to a declaration outside and to nothing', (_flag, args) => {
    moveOut(YAML())
    retypeRefuses(args, [WP1(YAML())])
    rmSync(outside('moved'))
    retypeRefuses(args, [WP1(YAML())])
  })
  it.each(['platform/challenge/x', 'platform/challenge', 'platform'])('T1: %s a link', (folder) => {
    moveOut(folder)
    retypeRefuses(DIFFICULTY, [WP1(folder)])
  })
  it("T1: the challenge's folder a link to an empty one, or a file", () => {
    link('platform/challenge/x', outside('folder'))
    retypeRefuses(DIFFICULTY, [WP1('platform/challenge/x')])
    rmSync(join(root, 'platform/challenge/x'))
    put('platform/challenge/x', 'mine')
    retypeRefuses(DIFFICULTY, [WP3('platform/challenge/x')])
  })

  it('T2: a linked app, or src: neither file is changed; --difficulty alone does not ask', () => {
    moveOut(APP())
    retypeRefuses(BACKEND, [WP1(APP())])
    rmSync(outside('moved'))
    retypeRefuses(BACKEND, [WP1(APP())])
    const before = outsideNow()
    expect(retype(...DIFFICULTY).status).toBe(0)
    expect(retype('x', '--backend', 'flask').status).toBe(0)
    expect(outsideNow()).toEqual(before)
    rmSync(join(root, 'platform/challenge/x'), { recursive: true })
    challenge('x', 2)
    moveOut('platform/challenge/x/src')
    retypeRefuses(BACKEND, [WP1('platform/challenge/x/src')])
  })

  it.each([
    ['runtime.wasm a link', () => link(MODULE(), outside('file')), [WP2(MODULE())]],
    ['template.wasm a link', () => link(TEMPLATE, outside('file')), [WP2(TEMPLATE)]],
    ['template.wasm.opt a link', () => link(OPT, outside('file')), [WP2(OPT)]],
    ['platform/public a file', () => put('platform/public', 'mine'), [WP3('platform/public')]],
    ['the app and runtime.wasm', () => { moveOut(APP()); link(MODULE(), outside('file')) }, [WP1(APP()), WP2(MODULE())]],
  ])('T3: %s: --backend stops before the app is changed', (_state, make, texts) => {
    make()
    retypeRefuses(BACKEND, texts)
    expect(retype(...DIFFICULTY).status).toBe(0)
  })
  it('T3: from fastapi to flask, and with --difficulty beside --backend, the same', () => {
    link(MODULE(), outside('file'))
    retypeRefuses([...DIFFICULTY, '--backend', 'fastapi'], [WP2(MODULE())])
    put(YAML(), 'number: 2\nbackend: fastapi\ndifficulty: easy\napp: app.py\n')
    put(APP(), 'from fastapi import FastAPI, Request\napp = FastAPI()\n')
    retypeRefuses(['x', '--backend', 'flask'], [WP2(MODULE())])
    moveOut(APP())
    retypeRefuses(['x', '--backend', 'flask'], [WP1(APP()), WP2(MODULE())])
  })
  it('T3: keygen is started in the range that was looked at, not in the one the script lies in', () => {
    // The script is this repository's; `pnpm` only says where it was started, so that nothing is built there.
    tool('pnpm', `pwd -P > '${outside('where')}'`)
    const script = pathToFileURL(join(REPO_ROOT, 'scripts/challenge-retype.ts')).href
    const r = node(['--import', TSX, '--input-type=module', '-e', `import { retypeChallenge } from ${JSON.stringify(script)}
      process.exitCode = retypeChallenge({ slug: 'x', backend: 'fastapi' }, { projectRoot: ${JSON.stringify(root)} }).exitCode`])
    expect([r.status, r.stderr]).toEqual([0, []])
    expect(readFileSync(outside('where'), 'utf8')).toBe(`${root}\n`)
  })
  it('T3: another language is still refused first; keygen failing for another reason does not say that nothing was changed', () => {
    link(MODULE(), outside('file'))
    const php = retype('x', '--backend', 'php')
    expect([php.status, php.stderr[0].slice(0, 22), php.stderr.length]).toEqual([2, 'manual retype required', 1])
    rmSync(join(root, MODULE()))
    link('platform/challenge/x/src/flag.txt', outside('file'))
    const r = retype(...BACKEND)
    expect([r.status, r.stderr.at(-1)]).toEqual([3, 'keygen failed for x: Command failed: pnpm challenge:keygen x'])
    expect(readFileSync(join(root, YAML()), 'utf8')).toContain('backend: fastapi')
  })

  it.each([
    ['challenge.yaml', YAML(), DIFFICULTY],
    ['src/app.py', APP(), BACKEND],
  ])('T4: %s a FIFO or a folder: IR1, without waiting', (name, path, args) => {
    fifo(path)
    retypeRefuses(args, [IR1(name)])
    rmSync(join(root, path))
    mkdirSync(join(root, path))
    retypeRefuses(args, [IR1(name)])
  })
  it('T4: a challenge.yaml that leads to a FIFO is a link', () => {
    execFileSync('mkfifo', [outside('fifo')])
    link(YAML(), outside('fifo'))
    // A FIFO outside is not in the snapshot's bytes, and nothing opens it.
    retypeRefuses(DIFFICULTY, [WP1(YAML())])
  })
  it('T4: a name that leads elsewhere, or is more than a name', () => {
    writeFileSync(outside('challenge.yaml'), readFileSync(join(root, YAML())))
    for (const [name, quoted] of [['../../../outside', '"../../../outside"'], ['x/', '"x/"'], ['..', '".."'], ['a/../x', '"a/../x"'], ['a\\b', '"a\\\\b"'], ['C:foo', '"C:foo"']]) {
      retypeRefuses([name, '--difficulty', 'hard'], [`${quoted} is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.`])
    }
  })

  // ── U1: a regular file that may not be read is no part of the look ────────
  it.skipIf(NO_MODES)('U1: mode 000: retype changes nothing; keygen has written the declaration when the module fails', () => {
    for (const [path, args] of [[YAML(), DIFFICULTY], [APP(), BACKEND]] as const) {
      const before = snapshot(join(root, 'platform'))
      chmodSync(join(root, path), 0o000)
      const r = retype(...args)
      chmodSync(join(root, path), 0o644)
      expect([r.status, r.stderr[0].startsWith('  | Error: EACCES')]).toEqual([3, true])
      expect(snapshot(join(root, 'platform'))).toEqual(before)
      expect(ran()).toEqual([])
    }
    put(MODULE(), 'an earlier module')
    chmodSync(join(root, MODULE()), 0o000)
    const r = keygen('x')
    expect([r.status, r.stderr.some((l) => l.startsWith('  | Error: [x] EACCES'))]).toEqual([1, true])
    expect(readFileSync(join(root, YAML()), 'utf8')).toContain('wasmModule:')
  })

  // ── C1: create:challenge ──────────────────────────────────────────────────
  const create = (name = 'new'): Ran => node(['--experimental-strip-types', 'scripts/create-challenge.ts', '--name', name, '--backend', 'flask', '--difficulty', 'easy', '--flag', 'FLAG{long_enough}'])
  function createRefuses(texts: string[]): void {
    const before = [snapshot(root), outsideNow()]
    expect(create()).toEqual({ status: 1, stdout: [], stderr: [...texts.map((t) => `Error: ${t}`), 'Nothing was written.'] })
    expect([snapshot(root), outsideNow()]).toEqual(before)
    expect(ran()).toEqual([])
  }
  it('without a link create:challenge writes the challenge and its module', () => {
    expect(create().status).toBe(0)
    expect([YAML('new'), APP('new'), MODULE('new')].map((p) => existsSync(join(root, p)))).toEqual([true, true, true])
  })
  it.each([
    ["the new challenge's runtime.wasm a link", () => link(MODULE('new'), outside('file')), [WP2(MODULE('new'))]],
    ['platform/public/challenge a link', () => link('platform/public/challenge', outside('folder')), [WP1('platform/public/challenge')]],
    ['platform/public a file', () => put('platform/public', 'mine'), [WP3('platform/public')]],
    ['.vitepress/wasm a link to nothing', () => link('.vitepress/wasm', outside('gone')), [WP1('.vitepress/wasm')]],
    ['template.wasm.opt a link', () => link(OPT, outside('file')), [WP2(OPT)]],
    ['template.wasm a FIFO', () => fifo(TEMPLATE), [WP4(TEMPLATE)]],
    ['template.wasm and runtime.wasm', () => { link(TEMPLATE, outside('file')); link(MODULE('new'), outside('file')) }, [WP2(TEMPLATE), WP2(MODULE('new'))]],
  ])('C1: %s: nothing is written', (_state, make, texts) => {
    make()
    createRefuses(texts)
  })
  it('C1: a name that is taken, and the layout, are said first', () => {
    link(MODULE(), outside('file'))
    expect(create('x').stderr[0]).toMatch(/^Error: .*x/)
    expect(create('x').stderr).not.toContain('Nothing was written.')
    link(MODULE('new'), outside('file'))
    link('platform/zh-TW/linked.md', outside('file'))
    expect(create().stderr[0].slice(0, 7)).toBe('PL-E07:')
  })
})
