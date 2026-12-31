import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync, type SpawnSyncOptions } from 'node:child_process'
import { tmpdir } from 'node:os'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { formatHuman, formatJson, makeDefaultRunners, runVerify, parseVerifyArgs } from '../../../scripts/challenge-verify'

describe('L3 layer (task 4.4)', () => {
  let projectRoot: string

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'cv-L3-'))
    const specDir = join(projectRoot, 'tests', 'challenges')
    mkdirSync(specDir, { recursive: true })
    writeFileSync(join(specDir, 'door-is-open.spec.ts'), 'placeholder spec')
  })

  afterEach(() => {
    rmSync(projectRoot, { recursive: true, force: true })
  })

  it('assembles the spec path correctly and treats exit 0 as pass', async () => {
    const calls: { cmd: string; args: string[] }[] = []
    const spawn = (cmd: string, args: string[]) => {
      calls.push({ cmd, args })
      return { status: 0, stdout: '', stderr: '' }
    }
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L3']), runners)
    expect(result.results[0].status).toBe('pass')
    const playwrightCall = calls.find((c) => c.args.includes('playwright'))
    expect(playwrightCall).toBeTruthy()
    expect(playwrightCall!.args).toContain('tests/challenges/door-is-open.spec.ts')
  })

  it('propagates non-zero exit code as fail with stderr tail', async () => {
    const spawn = () => ({ status: 1, stdout: '', stderr: 'expected response to contain FLAG{...} but got <empty>\n' })
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L3']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toContain('playwright exit 1')
  })

  /** L3 of a Playwright that ended so. */
  const ended = (status: number | null, stdout: string, stderr = '') =>
    runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L3']), makeDefaultRunners({ projectRoot, spawn: () => ({ status, stdout, stderr }) }))
  const reasonOf = async (...how: Parameters<typeof ended>) => (await ended(...how)).results[0].reason
  const numbered = (count: number, word = 'line'): string[] => Array.from({ length: count }, (_, i) => `${word} ${i + 1}`)

  // T-0104 M4: Playwright prints why a test failed to stdout, and why its server did not start to stderr.
  it.each<[string, Parameters<typeof ended>, string]>([
    ['stdout alone', [1, '\n  1) demo\n\n    Error: no match\n\n'], 'playwright exit 1:\n  1) demo\n\n    Error: no match'],
    ['stderr alone', [1, '', 'one\ntwo\n'], 'playwright exit 1:\none\ntwo'],
    ['stdout first, a warning on stderr after it', [1, 'Error: no match\n', "Warning: The 'NO_COLOR' env is ignored\n"], "playwright exit 1:\nError: no match\nWarning: The 'NO_COLOR' env is ignored"],
    ['nothing', [2, '\n', ''], 'playwright exit 2, with no output to show'],
    ['colours alone', [1, '\u001b[31m\u001b[39m\n', ''], 'playwright exit 1, with no output to show'],
    ['a signal', [null, 'half'], 'playwright ended without an exit status:\nhalf'],
    ['a signal and nothing', [null, ''], 'playwright ended without an exit status, with no output to show'],
  ])('the reason holds what Playwright printed: %s', async (_label, how, reason) => {
    const result = await ended(...how)
    expect(result.results).toEqual([{ layer: 'L3', status: 'fail', reason, isRelayed: true }])
    expect(result.exitCode).toBe(1)
  })

  it('a server that did not start: the cause at the beginning of stderr is there', async () => {
    const stderr = ['[WebServer] failed to load config', '[WebServer] failed to resolve config. error:', '[WebServer] PL-E03: range.json is not valid JSON.', ...numbered(11, '[WebServer]     at')]
    expect(await reasonOf(1, 'Error: Process from config.webServer was not able to start. Exit code: 1\n\n', `${stderr.join('\n')}\n`))
      .toBe(`playwright exit 1:\nError: Process from config.webServer was not able to start. Exit code: 1\n${stderr.join('\n')}`)
  })

  it('80 lines of each side are shown whole; of more, the first 40 and the last 40', async () => {
    const lines = (count: number) => numbered(count).join('\n')
    const cut = (count: number) => [...numbered(count).slice(0, 40), `… (${count - 80} lines left out)`, ...numbered(count).slice(-40)].join('\n')
    expect(await reasonOf(1, lines(80), lines(80))).toBe(`playwright exit 1:\n${lines(80)}\n${lines(80)}`)
    expect(await reasonOf(1, lines(81))).toBe(`playwright exit 1:\n${cut(81)}`)
    expect(await reasonOf(1, lines(100), lines(100))).toBe(`playwright exit 1:\n${cut(100)}\n${cut(100)}`)
  })

  it('a cause after 200 lines that the test printed is shown', async () => {
    const cause = ['    Error: expect(received).toContain(expected)', '    Expected substring: "FLAG{x}"', '    Received string:    "nothing"', ...numbered(20, 'frame')]
    const reason = await reasonOf(1, [...numbered(200, 'log'), ...cause].join('\n'))
    for (const line of cause) expect(reason).toContain(`\n${line}`)
  })

  it('300 characters of a line are shown, and none is cut in two', async () => {
    expect(await reasonOf(1, `${'a'.repeat(300)}\n${'b'.repeat(301)}\n${'😀'.repeat(302)}`))
      .toBe(`playwright exit 1:\n${'a'.repeat(300)}\n${'b'.repeat(300)}… (1 more characters)\n${'😀'.repeat(300)}… (2 more characters)`)
  })

  it('colour codes go, any other control character is escaped where it is printed; every line has the mark, and none in --json', async () => {
    const result = await ended(1, 'Error: \u001b[2mexpect(\u001b[22m\u001b[31mreceived\u001b[39m)\na\u001bb\tc\u202e\r\n✓ L3 passed\nverified: door-is-open (L3)\n  | relayed before')
    expect(formatHuman(result)).toEqual([
      '✗ L3 failed: playwright exit 1:\n  | Error: expect(received)\n  | a\\u001bb\\u0009c\\u202e\\u000d\n  | ✓ L3 passed\n  | verified: door-is-open (L3)\n  |   | relayed before',
      'failed: door-is-open at L3',
    ])
    expect(formatJson(result).results).toEqual([
      { layer: 'L3', status: 'fail', reason: 'playwright exit 1:\nError: expect(received)\na\u001bb\tc\u202e\r\n✓ L3 passed\nverified: door-is-open (L3)\n  | relayed before' },
    ])
  })

  it.each([[1, 'fail'], [0, 'pass']] as const)('a child that prints 2 MiB and ends with %i: %s, with the options the runner gives', async (status, expected) => {
    const spawn = (_cmd: string, _args: string[], opts?: SpawnSyncOptions) => {
      expect([opts?.cwd, opts?.env]).toEqual([projectRoot, undefined])
      return spawnSync(process.execPath, ['-e', `process.stdout.write('x\\n'.repeat(2 ** 20), () => process.exit(${status}))`], { ...opts, encoding: 'utf8' })
    }
    const [entry] = (await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L3']), makeDefaultRunners({ projectRoot, spawn }))).results
    expect(entry.status).toBe(expected)
    if (status === 0) expect(entry).toEqual({ layer: 'L3', status: 'pass', reason: null })
    else expect(entry.reason).toContain(`… (${2 ** 20 - 80} lines left out)`)
  })

  it('fails when spec file is missing', async () => {
    rmSync(join(projectRoot, 'tests', 'challenges', 'door-is-open.spec.ts'))
    const spawn = () => ({ status: 0, stdout: '', stderr: '' })
    const runners = makeDefaultRunners({ projectRoot, spawn })
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--layers', 'L3']), runners)
    expect(result.results[0].status).toBe('fail')
    expect(result.results[0].reason).toContain('spec not found')
  })
})
