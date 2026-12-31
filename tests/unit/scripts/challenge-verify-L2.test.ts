import { mkdtempSync, mkdirSync, writeFileSync, rmSync, chmodSync, symlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { join } from 'node:path'
import { tmpdir, platform } from 'node:os'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { NO_LINKS } from '../../__helpers__/rangeGit'
import { makeDefaultRunners, formatHuman, formatJson, runVerify, parseVerifyArgs } from '../../../scripts/challenge-verify'

const DECLARATION = [
  'difficulty: easy',
  'category: web',
  'backend: fastapi',
  'app: app.py',
  'packages: []',
  'source_visible: false',
  '',
].join('\n')

const BRIEF = [
  '---',
  'title: "Door Is Open"',
  'layout: challenge',
  '---',
  '',
  '# Door',
].join('\n')

// Messages as in 5a's Y36 table (the text is `.vitepress/primary-locale.ts`'s own).
const RANGE_FAULTS: Array<[string, (path: string) => void, string]> = [
  ['PL-E01 range.json is a folder', (p) => mkdirSync(p), 'PL-E01: range.json is not a regular file; the build reads "primaryLocale" from range.json at the repository root and does not follow a symbolic link.'],
  ['PL-E03 not valid JSON', (p) => writeFileSync(p, '{'), 'PL-E03: range.json is not valid JSON.'],
  ['PL-E04 not an object', (p) => writeFileSync(p, '[]'), 'PL-E04: range.json does not hold a JSON object.'],
  ['PL-E05 not a string', (p) => writeFileSync(p, '{"primaryLocale":7}'), 'PL-E05: "primaryLocale" in range.json is not a string: 7.'],
  ['PL-E06 not on the list', (p) => writeFileSync(p, '{"primaryLocale":"ja"}'), 'PL-E06: "primaryLocale" in range.json is "ja", which is not on the locale list: en, zh-TW.'],
]
const E02: [string, (path: string) => void, string] = [
  'PL-E02 mode 000',
  (p) => { writeFileSync(p, '{}'); chmodSync(p, 0o000) },
  'PL-E02: range.json could not be read (EACCES).',
]

const FASTAPI_APP = `"""Door is open."""
from fastapi import FastAPI
app = FastAPI()
flag = open('/flag.txt').read().strip()
`

/** VA1 and VA2 (spec 0012), written out. */
const va1 = (app: string, line: number, call: string): string =>
  `${app} line ${line} calls ${call}…), which starts a server. A challenge runs inside the browser, where no server can start: ` +
  'if that line runs, the challenge does not. Remove the call, and the import of uvicorn if there is one.'
const va2 = (file: string): string =>
  `${file} mentions localhost, 127.0.0.1 or 0.0.0.0. Nothing is wrong when that is part of the challenge; the app itself has no host to call.`

interface FakeSpawnCall { cmd: string; args: string[]; cwd?: unknown }

function makeFakeSpawn(plan: { [key: string]: { status: number; stdout?: string; stderr?: string } }) {
  const calls: FakeSpawnCall[] = []
  const spawn = (cmd: string, args: string[], opts?: { cwd?: unknown }) => {
    calls.push({ cmd, args, cwd: opts?.cwd })
    const key = args[0] ?? ''
    const outcome = plan[key] ?? { status: 0, stdout: '', stderr: '' }
    return {
      status: outcome.status,
      stdout: outcome.stdout ?? '',
      stderr: outcome.stderr ?? '',
    }
  }
  return { spawn, calls }
}

describe('L2 layer (task 4.3)', () => {
  let projectRoot: string

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'cv-L2-'))
    const slugDir = join(projectRoot, 'platform', 'challenge', 'door-is-open', 'src')
    mkdirSync(slugDir, { recursive: true })
    writeFileSync(join(projectRoot, 'platform', 'challenge', 'door-is-open', 'challenge.yaml'), DECLARATION)
    mkdirSync(join(projectRoot, 'platform', 'zh-TW', 'challenge', 'door-is-open'), { recursive: true })
    writeFileSync(join(projectRoot, 'platform', 'zh-TW', 'challenge', 'door-is-open', 'index.md'), BRIEF)
    writeFileSync(join(slugDir, 'app.py'), FASTAPI_APP)
    writeFileSync(join(slugDir, 'flag.txt'), 'FLAG{test}')
  })

  afterEach(() => {
    try { chmodSync(join(projectRoot, 'range.json'), 0o600) } catch { /* absent or a folder */ }
    rmSync(projectRoot, { recursive: true, force: true })
  })

  it('0012 N49: an app outside src/, a file that is there: the words of the rule, keygen never spawned', async () => {
    writeFileSync(join(projectRoot, 'platform/outside.py'), 'x = 1\n')
    writeFileSync(join(projectRoot, 'platform/challenge/door-is-open/challenge.yaml'), DECLARATION.replace('app: app.py', 'app: ../../../outside.py'))
    const { spawn, calls } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), makeDefaultRunners({ projectRoot, spawn }))
    expect(result.results[0]).toEqual({
      layer: 'L2',
      status: 'fail',
      reason: "analyze errors: app in challenge.yaml leads out of src/: \"../../../outside.py\". Name a file inside the challenge's own src/ folder, by its path from there, such as app.py.",
      isRelayed: true,
    })
    expect(calls).toEqual([])
  })

  it('Y87: challenge.yaml absent → VF1, keygen never spawned', async () => {
    rmSync(join(projectRoot, 'platform', 'challenge', 'door-is-open', 'challenge.yaml'))
    const { spawn, calls } = makeFakeSpawn({})
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toBe(
      `challenge.yaml not found: ${join(projectRoot, 'platform', 'challenge', 'door-is-open', 'challenge.yaml')}`,
    )
    expect(calls).toEqual([])
  })

  it('passes when keygen exits 0 and wasm-tools validate exits 0', async () => {
    const { spawn, calls } = makeFakeSpawn({
      'challenge:keygen': { status: 0 },
      'validate': { status: 0 },
    })
    const runners = makeDefaultRunners({ projectRoot, spawn })
    // Pre-write runtime.wasm so the existence check after keygen passes.
    mkdirSync(join(projectRoot, 'platform', 'public', 'challenge', 'door-is-open'), { recursive: true })
    writeFileSync(join(projectRoot, 'platform', 'public', 'challenge', 'door-is-open', 'runtime.wasm'), 'WASM')

    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('pass')
    expect(formatHuman(result)).toContain('✓ L2 passed')
    // The challenge and the module too, not the commands' names alone (T-0104, M5).
    expect(calls).toEqual([
      { cmd: 'pnpm', args: ['challenge:keygen', 'door-is-open'], cwd: projectRoot },
      { cmd: 'wasm-tools', args: ['validate', join(projectRoot, 'platform/public/challenge/door-is-open/runtime.wasm')], cwd: projectRoot },
    ])
  })

  it('fails with explicit reason when keygen exits non-zero', async () => {
    const { spawn } = makeFakeSpawn({
      'challenge:keygen': { status: 7, stderr: 'keygen broke' },
    })
    const runners = makeDefaultRunners({ projectRoot, spawn })

    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toContain('keygen exit 7')
    expect(formatHuman(result).some((l) => l.startsWith('✗ L2 failed:'))).toBe(true)
  })

  it('fails when wasm-tools validate exits non-zero', async () => {
    const { spawn } = makeFakeSpawn({
      'challenge:keygen': { status: 0 },
      'validate': { status: 1, stderr: 'invalid wasm' },
    })
    const runners = makeDefaultRunners({ projectRoot, spawn })
    mkdirSync(join(projectRoot, 'platform', 'public', 'challenge', 'door-is-open'), { recursive: true })
    writeFileSync(join(projectRoot, 'platform', 'public', 'challenge', 'door-is-open', 'runtime.wasm'), 'WASM')

    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toContain('wasm-tools validate exit 1')
  })

  const app = () => join(projectRoot, 'platform/challenge/door-is-open/src/app.py')
  const wasm = () => {
    mkdirSync(join(projectRoot, 'platform/public/challenge/door-is-open'), { recursive: true })
    writeFileSync(join(projectRoot, 'platform/public/challenge/door-is-open/runtime.wasm'), 'WASM')
  }

  it('V1, V2 (0012): a server start fails L2 with VA1, and keygen does not run', async () => {
    writeFileSync(app(), `${FASTAPI_APP}\nuvicorn.run(app)\n`)
    const { spawn, calls } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), makeDefaultRunners({ projectRoot, spawn }))
    expect(result.results).toEqual([{ layer: 'L2', status: 'fail', reason: `analyze: ${va1('app.py', 6, 'uvicorn.run(')}` }])
    expect([result.exitCode, calls]).toEqual([1, []])
    expect(formatHuman(result)[0]).toBe(`✗ L2 failed: analyze: ${va1('app.py', 6, 'uvicorn.run(')}`)
  })

  it('V1 (0012): L2 by itself goes by the declaration, not by the extension: flask with server.txt', async () => {
    const dir = join(projectRoot, 'platform/challenge/door-is-open')
    writeFileSync(join(dir, 'challenge.yaml'), DECLARATION.replace('backend: fastapi', 'backend: flask').replace('app: app.py', 'app: server.txt'))
    writeFileSync(join(dir, 'src/server.txt'), 'app.run()\n')
    const { spawn, calls } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), makeDefaultRunners({ projectRoot, spawn }))
    expect(result.results).toEqual([{ layer: 'L2', status: 'fail', reason: `analyze: ${va1('server.txt', 1, 'app.run(')}` }])
    expect(calls).toEqual([])
  })

  it('V5 (0012): a hint is printed after the layer and L2 passes', async () => {
    writeFileSync(app(), `${FASTAPI_APP}\nBLOCK = ['localhost']\n`)
    wasm()
    const { spawn } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), makeDefaultRunners({ projectRoot, spawn }))
    expect(result.exitCode).toBe(0)
    expect(formatHuman(result)).toEqual(['✓ L2 passed', `  hint: ${va2('app.py')}`, 'verified: door-is-open (L2)'])
  })

  it('V6 (0012): a problem and a hint: both printed, L2 fails', async () => {
    writeFileSync(app(), "app.run(host='0.0.0.0')\n")
    const { spawn } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), makeDefaultRunners({ projectRoot, spawn }))
    expect(result.exitCode).toBe(1)
    expect(formatHuman(result)).toEqual([
      `✗ L2 failed: analyze: ${va1('app.py', 1, 'app.run(')}`, `  hint: ${va2('app.py')}`, 'failed: door-is-open at L2',
    ])
  })

  it('V5 (0012): the hint is printed when keygen fails, and none when the challenge was not analysed', async () => {
    writeFileSync(app(), "H = 'localhost'\n")
    const { spawn } = makeFakeSpawn({ 'challenge:keygen': { status: 7, stderr: 'keygen broke' } })
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const args = parseVerifyArgs(['door-is-open', '--layers', 'L2'])
    expect(formatHuman(await runVerify(args, runners)).slice(0, 2)).toEqual(['✗ L2 failed: keygen exit 7: keygen broke', `  hint: ${va2('app.py')}`])
    rmSync(join(projectRoot, 'platform/challenge/door-is-open/src/flag.txt'))
    const lines = formatHuman(await runVerify(args, runners))
    expect(lines[0]).toMatch(/^✗ L2 failed: analyze errors: Flag file not found/)
    expect(lines).toHaveLength(2)
  })

  it.skipIf(NO_LINKS)('V5, TQ14 (0012): L1 refuses a link, and the analysis behind it does not run', async () => {
    symlinkSync(join(projectRoot, 'elsewhere.txt'), join(projectRoot, 'platform/challenge/door-is-open/src/link.txt'))
    writeFileSync(join(projectRoot, 'elsewhere.txt'), 'localhost')
    const { spawn, calls } = makeFakeSpawn({})
    const runners = makeDefaultRunners({ projectRoot, spawn, git: () => ({ state: 'clear' }) })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L1,L2']), runners)
    expect(result.results.map((r) => [r.layer, r.status, r.hints])).toEqual([['L1', 'fail', undefined]])
    expect(calls).toEqual([])
  })

  it('TQ16 (0012): what the analysis says is in plain form; what a child or the YAML library said is relayed, whatever it begins with', () => {
    const shown = (layer: 'L2' | 'L4', reason: string, extra: { hints?: string[]; isRelayed?: true } = {}, status: 'fail' | 'inconclusive' = 'fail'): string[] =>
      formatHuman({ slug: 's', layersRun: [layer], results: [{ layer, status, reason, ...extra }], summary: 'failed', failedAt: layer, exitCode: 1 }).slice(0, -1)
    const raw = 'a\nb\u001bc.py'
    expect(shown('L2', `analyze: ${va1(raw, 1, 'app.run(')}`, { hints: [va2(raw)] })).toEqual([
      `✗ L2 failed: analyze: ${va1('a\\nb\\u001bc.py', 1, 'app.run(')}`, `  hint: ${va2('a\\nb\\u001bc.py')}`,
    ])
    for (const [reason, text] of [['keygen exit 1: one\ntwo\u001b[0m', 'keygen exit 1: one\n  | two\\u001b[0m'], ['analyze errors: one\ntwo', 'analyze errors: one\n  | two']]) {
      expect(shown('L2', reason, { isRelayed: true })).toEqual([`✗ L2 failed: ${text}`])
    }
    expect(shown('L4', 'analyze: one\ntwo\u001b', { isRelayed: true })).toEqual(['✗ L4 failed: analyze: one\n  | two\\u001b'])
    expect(shown('L4', 'one\n[pre-commit] ✓ demo', { isRelayed: true }, 'inconclusive')).toEqual(['? L4 inconclusive: one\n  | [pre-commit] ✓ demo'])
    expect(shown('L2', 'runtime.wasm not produced at /a\nb')).toEqual(['✗ L2 failed: runtime.wasm not produced at /a\\nb'])
  })

  it.skipIf(platform() === 'win32')('V11 (0012): the runner keeps the names as they are, and --json gives them back', async () => {
    const name = 'a\nb\u001b.py'
    writeFileSync(join(projectRoot, 'platform/challenge/door-is-open/challenge.yaml'), DECLARATION.replace('app: app.py', `app: ${JSON.stringify(name)}`))
    writeFileSync(join(projectRoot, 'platform/challenge/door-is-open/src', name), "app.run(host='localhost')\n")
    const { spawn } = makeFakeSpawn({})
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2', '--json']), makeDefaultRunners({ projectRoot, spawn }))
    expect(JSON.parse(JSON.stringify(formatJson(result))).results).toEqual([
      { layer: 'L2', status: 'fail', reason: `analyze: ${va1(name, 1, 'app.run(')}`, hints: [va2(name)] },
    ])
  })

  it.each(RANGE_FAULTS)('Y109: %s → L2 fails with the PL line, keygen never spawned', async (_label, make, line) => {
    make(join(projectRoot, 'range.json'))
    const { spawn, calls } = makeFakeSpawn({})
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toBe(line)
    expect(calls).toEqual([])
  })

  it('Y109 (D123): range.json unusable and no challenge.yaml → the PL line, not VF1, keygen never spawned', async () => {
    rmSync(join(projectRoot, 'platform', 'challenge', 'door-is-open', 'challenge.yaml'))
    const [, make, line] = RANGE_FAULTS.find(([label]) => label.startsWith('PL-E03'))!
    make(join(projectRoot, 'range.json'))
    const { spawn, calls } = makeFakeSpawn({})
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toBe('PL-E03: range.json is not valid JSON.')
    expect(line).toBe('PL-E03: range.json is not valid JSON.')
    expect(calls).toEqual([])
  })

  it.skipIf(platform() === 'win32' || process.getuid?.() === 0)('Y109: PL-E02 mode 000 → L2 fails with the PL line, keygen never spawned', async () => {
    E02[1](join(projectRoot, 'range.json'))
    const { spawn, calls } = makeFakeSpawn({})
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L2']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toBe(E02[2])
    expect(calls).toEqual([])
  })
})
