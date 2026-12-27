// Setup questions (traceability.md "Setup questions"), steps 3-5 (T-0022). Step 11 (apply) lives
// in engine-apply.test.mjs.

import { describe, it, expect, vi } from 'vitest'
import { readdir, rm, mkdir, writeFile, stat, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { run } from '../src/run.mjs'
import { makeDeps, FIXED_COMMIT } from './helpers/deps.mjs'
import { makeIo } from './helpers/io.mjs'
import { makeFetchArchive } from './helpers/archive.mjs'
import { PRISTINE_FIXTURE, ENGINE_READY_FIXTURE, REDIRECTS_SENTINEL } from './helpers/fixtures.mjs'
import { makeTmpRoot } from './helpers/tmp.mjs'
import { makePromptDriver } from './helpers/prompts.mjs'
import { snapshotTree } from './helpers/snapshot.mjs'
import { attachEventLog } from './helpers/events.mjs'
import { jsonValue } from '../src/text.mjs'
import { en } from '../src/messages.mjs'
import * as engineModule from '../../scripts/fork-init.ts'
import { createRun, recordText, REQUIRED } from './helpers/create-run.mjs'

// T-0022 ticket Notes (7): short per-test timeouts, so a stalled question listener fails fast
// instead of waiting out a long default.
vi.setConfig({ testTimeout: 3000 })

/** The number of times `needle` (a whole prompt/reason line) occurs in `haystack`: a re-asked
 * question's own prompt line occurs once per ask, so counting it pins "asked N times" more
 * precisely than a plain `toContain`. */
function countLines(haystack, needle) {
  return needle === '' ? 0 : haystack.split(needle).length - 1
}

const S7 = "Primary locale, the language at the site's root address: 1) en  2) zh-TW (Enter for zh-TW):"

describe('step 3: directory question', () => {
  it.each([
    ['Enter takes the default', '', 'wxl-range'],
    ['a named answer', 'my-dir', 'my-dir'],
  ])('%s', async (_label, answer, expectedDir) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, [answer])
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['--no-setup'], io, deps)

      expect(exitCode).toBe(0)
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(1)
      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // C04: fetchArchive starts only after the directory answer.
      expect(events.countBeforeEachQuestion('fetchArchive-start')).toEqual([0])

      const names = await readdir(tmpRoot)
      expect(names).toEqual([expectedDir])
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('step 3: directory question, ~ rejected', () => {
  it('rejects an answer starting with ~ and asks again', async () => {
    const tmpRoot = await makeTmpRoot()
    const homeRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, ['~/x', 'd'])
      const deps = makeDeps({ cwd: tmpRoot, env: { HOME: homeRoot }, fetchArchive, checkpoint })

      const exitCode = await run(['--no-setup'], io, deps)

      expect(exitCode).toBe(0)
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(2)
      // C52: the reason is printed before the directory question is asked again.
      const tildeIdx = ioHelper.stdoutText.indexOf(en['Q-DIRECTORY-TILDE']())
      expect(tildeIdx).toBeGreaterThanOrEqual(0)
      const secondPromptIdx = ioHelper.stdoutText.indexOf(en['Q-DIRECTORY'](), tildeIdx + en['Q-DIRECTORY-TILDE']().length)
      expect(secondPromptIdx).toBeGreaterThan(tildeIdx)

      const names = await readdir(tmpRoot)
      expect(names).toEqual(['d'])
      const homeNames = await readdir(homeRoot)
      expect(homeNames).toEqual([])
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
      await rm(homeRoot, { recursive: true, force: true })
    }
  })
})

describe('step 4: interactive re-ask', () => {
  it('(a) re-asks the directory question on CW-E04, then proceeds', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      await mkdir(join(tmpRoot, 'full'))
      await writeFile(join(tmpRoot, 'full', 'keep.txt'), 'kept')
      const before = await stat(join(tmpRoot, 'full', 'keep.txt'))
      const beforeContent = await readFile(join(tmpRoot, 'full', 'keep.txt'))

      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, ['full', 'fresh'])
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['--no-setup'], io, deps)

      expect(exitCode).toBe(0)
      expect(ioHelper.stderrText).toContain('CW-E04')
      expect(ioHelper.stderrText).toContain(jsonValue(join(tmpRoot, 'full')))
      expect(ioHelper.stderrText).toContain('not an empty directory')
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(2)
      const names = await readdir(tmpRoot)
      expect(names.sort()).toEqual(['fresh', 'full'].sort())
      // C64(a): `fresh` IS the range (has its own `range.json`), not just an unrelated directory.
      await stat(join(tmpRoot, 'fresh', 'range.json'))

      const after = await stat(join(tmpRoot, 'full', 'keep.txt'))
      expect(after.size).toBe(before.size)
      expect(after.mtimeMs).toBe(before.mtimeMs)
      const afterContent = await readFile(join(tmpRoot, 'full', 'keep.txt'))
      expect(afterContent.equals(beforeContent)).toBe(true)

      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // C64(a): fetchArchive starts only after the second (accepted) answer.
      expect(events.countBeforeEachQuestion('fetchArchive-start')).toEqual([0, 0])
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(c) ~ after a rejection asks again without re-printing the stale CW-E04', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      await mkdir(join(tmpRoot, 'full'))
      await writeFile(join(tmpRoot, 'full', 'keep.txt'), 'kept')

      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, ['full', '~/x', 'fresh'])
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['--no-setup'], io, deps)

      expect(exitCode).toBe(0)
      const cwE04Count = ioHelper.stderrText.split('CW-E04').length - 1
      expect(cwE04Count).toBe(1)
      expect(ioHelper.stdoutText).toContain(en['Q-DIRECTORY-TILDE']())
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(3)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(b) positional + interactive is still CW-E04, exit 1, no question', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      await mkdir(join(tmpRoot, 'full'))
      await writeFile(join(tmpRoot, 'full', 'keep.txt'), 'kept')
      const before = await snapshotTree(tmpRoot)

      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, [])
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['full', '--no-setup'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E04/m)
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(0)
      expect(fetchArchive).not.toHaveBeenCalled()
      // C64(b): nothing written -- the pre-existing `full/keep.txt` is untouched, and the run
      // created no other entry.
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('step 3: directory question, non-interactive', () => {
  it.each([
    ['--no-setup', ['--no-setup']],
    ['every setup flag given', ['--author', 'Ada', '--repo', 'alice/r', '--host', 'github-pages']],
    ['no flags at all', []],
  ])('%s -> CW-E03, nothing written', async (_label, extraArgv) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: false })
      const { io } = ioHelper
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run([...extraArgv], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E03/m)
      expect(ioHelper.stderrText).toContain('create-wxl <directory>')
      expect(ioHelper.stderrText).not.toContain('CW-E05')

      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)

      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.parseForkInitArgs).not.toHaveBeenCalled()
      expect(deps.checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(0)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('non-interactive: flags', () => {
  it.each([
    [
      'all flags, values with spaces, out of order',
      ['d', '--site-name', ' S8 ', '--host', 'cloudflare-pages', '--origin', 'https://r.pages.dev', '--repo', 'alice/r', '--author', ' Ada '],
      ['--author= Ada ', '--repo=alice/r', '--host=cloudflare-pages', '--origin=https://r.pages.dev', '--site-name= S8 '],
    ],
    [
      'only the required flags',
      ['d', '--author=Ada', '--repo=alice/r', '--host=github-pages'],
      ['--author=Ada', '--repo=alice/r', '--host=github-pages'],
    ],
  ])('%s -> no question, parseForkInitArgs gets exactly that argv', async (_label, argv, expectedArgv) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const { io } = makeIo({ interactive: false })
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })

      const exitCode = await run(argv, io, deps)

      expect(exitCode).toBe(0)
      expect(deps.checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(1)
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual(expectedArgv)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('non-interactive: CW-E06', () => {
  it.each([
    ['bad repo', ['d', '--author', 'Ada', '--repo', 'bad', '--host', 'github-pages']],
    [
      'cloudflare-pages with an http origin',
      ['d', '--author', 'Ada', '--repo', 'alice/r', '--host', 'cloudflare-pages', '--origin', 'http://r.pages.dev'],
    ],
  ])('%s -> CW-E06 with the engine message, nothing written', async (_label, argv) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: false })
      const { io } = ioHelper
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(argv, io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E06/m)
      // Pin the engine message that CW-E06 must carry, not just the code.
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(1)
      const result = deps.engine.parseForkInitArgs.mock.results[0]
      expect(result.type).toBe('throw')
      expect(result.value).toBeInstanceOf(deps.engine.ForkInitArgError)
      expect(ioHelper.stderrText).toContain(jsonValue(result.value.message))
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.runForkInit).not.toHaveBeenCalled()
      expect(deps.checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(0)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('non-interactive: CW-E05', () => {
  it.each([
    ['d', ['d'], ['author', 'repo', 'host']],
    ['d --repo alice/r --host github-pages', ['d', '--repo', 'alice/r', '--host', 'github-pages'], ['author']],
    ['d --author Ada --host github-pages', ['d', '--author', 'Ada', '--host', 'github-pages'], ['repo']],
    ['d --author Ada --repo alice/r', ['d', '--author', 'Ada', '--repo', 'alice/r'], ['host']],
    [
      'd --author Ada --repo alice/r --host cloudflare-pages',
      ['d', '--author', 'Ada', '--repo', 'alice/r', '--host', 'cloudflare-pages'],
      ['origin'],
    ],
  ])('missing %s -> CW-E05 naming %s', async (_label, argv, missing) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: false })
      const { io } = ioHelper
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(argv, io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E05/m)
      // The full message text, not just a substring per missing flag -- so a flag that was
      // actually given cannot also show up in the "missing" list (every given flag already
      // contains its own `--`, so a per-name `toContain` can't tell a false positive from a true
      // one).
      expect(ioHelper.stderrText).toContain(en['CW-E05']({ missing }))
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(deps.engine.parseForkInitArgs).not.toHaveBeenCalled()
      expect(fetchArchive).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('every host flag given but github-pages -> no CW-E05, no --origin, exit 0', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: false })
      const { io } = ioHelper
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })

      const exitCode = await run(['d', '--author', 'Ada', '--repo', 'alice/r', '--host', 'github-pages'], io, deps)

      expect(exitCode).toBe(0)
      expect(ioHelper.stderrText).not.toContain('CW-E05')
      // `.not.toContain('--origin')` on an array compares each element for equality, not
      // substring -- it would still pass even if argv held `'--origin=x'`. Assert the full argv.
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual([
        '--author=Ada',
        '--repo=alice/r',
        '--host=github-pages',
      ])
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('CLOUDFLARE-PAGES (uppercase) flag -> no CW-E05, verbatim to the engine, CW-E06 on rejection', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: false })
      const { io } = ioHelper
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })

      const exitCode = await run(['d', '--author', 'Ada', '--repo', 'alice/r', '--host', 'CLOUDFLARE-PAGES'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).not.toContain('CW-E05')
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual(['--author=Ada', '--repo=alice/r', '--host=CLOUDFLARE-PAGES'])
      expect(ioHelper.stderrText).toMatch(/^CW-E06/m)
      expect(ioHelper.stderrText).toContain(
        jsonValue('--host must be "github-pages" or "cloudflare-pages", got: "CLOUDFLARE-PAGES"'),
      )
      expect(fetchArchive).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: first pass', () => {
  it.each([
    [
      'cloudflare-pages',
      ['  Ada Lovelace  ', ' alice/r ', ' 2 ', ' https://r.pages.dev ', '', '', 'y'],
      ['--author=Ada Lovelace', '--repo=alice/r', '--host=cloudflare-pages', '--origin=https://r.pages.dev'],
    ],
    [
      'github-pages, default host, site name',
      ['Ada', 'alice/r', '', '', ' S8 ', '', 'y'],
      ['--author=Ada', '--repo=alice/r', '--host=github-pages', '--site-name=S8'],
    ],
  ])('%s -> S1-S5 and S7 in order, Enter defaults, mapped host', async (_label, answers, expectedArgv) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      const order = [en.S1(), en.S2(), en.S3(), en.S4(), en.S5(), S7, en.S6()]
      let searchFrom = 0
      for (const line of order) {
        const idx = ioHelper.stdoutText.indexOf(line, searchFrom)
        expect(idx).toBeGreaterThanOrEqual(0)
        searchFrom = idx + line.length
      }
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(7)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(1)
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual(expectedArgv)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: invalid answers', () => {
  it('reprompts on invalid S1/S3/S4/S6, accepting CLOUDFLARE-PAGES and " Y "', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['', 'Ada', 'alice/r', '3', 'CLOUDFLARE-PAGES', '', 'https://r.pages.dev', '', '', 'maybe', ' Y ']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      // C52: S1/S3/S4/S6 asked twice each (with their reason printed first), S2/S5/S7 once each.
      expect(countLines(ioHelper.stdoutText, en.S1())).toBe(2)
      expect(countLines(ioHelper.stdoutText, en.S2())).toBe(1)
      expect(countLines(ioHelper.stdoutText, en.S3())).toBe(2)
      expect(countLines(ioHelper.stdoutText, en.S4())).toBe(2)
      expect(countLines(ioHelper.stdoutText, en.S5())).toBe(1)
      expect(countLines(ioHelper.stdoutText, S7)).toBe(1)
      expect(countLines(ioHelper.stdoutText, en.S6())).toBe(2)
      expect(ioHelper.stdoutText).toContain(en['S1-EMPTY']())
      expect(ioHelper.stdoutText).toContain(en['S3-INVALID']({ value: '3' }))
      expect(ioHelper.stdoutText).toContain(en['S4-REQUIRED']())
      expect(ioHelper.stdoutText).toContain(en['S6-INVALID']())
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(1)
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual([
        '--author=Ada',
        '--repo=alice/r',
        '--host=cloudflare-pages',
        '--origin=https://r.pages.dev',
      ])
      // " Y " is only accepted on S6's second ask; fetchArchive must start after both S6 prompts.
      const fetchArchiveIdx = events.indexOfNth('fetchArchive-start', 1)
      expect(fetchArchiveIdx).toBeGreaterThanOrEqual(0)
      const s6Before = events.log
        .slice(0, fetchArchiveIdx)
        .filter((e) => e.type === 'stdout' && e.text.includes(en.S6())).length
      expect(s6Before).toBe(2)
      expect(fetchArchive).toHaveBeenCalledTimes(1)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: second pass', () => {
  it('(repo bad, typed) engine rejects, second pass re-asks all with current answers, no download before summary', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['Ada', 'bad', '1', '', 'S8', '', '', 'alice/r', '', '', '', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toEqual([
        '--author=Ada',
        '--repo=alice/r',
        '--host=github-pages',
        '--site-name=S8',
      ])
      expect(ioHelper.stdoutText).toContain(
        jsonValue('--repo must be in owner/repo form, got: "bad"'),
      )
      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // C11: no download before the summary is accepted -- `fetchArchive` is 0 at every
      // `question` checkpoint.
      expect(events.countBeforeEachQuestion('fetchArchive-start').every((count) => count === 0)).toBe(true)
      // The engine's rejection skips the summary entirely (S1-S5 and S7 are asked twice, in pass 1 and
      // pass 2, before the single S6 this run ever shows), and the download starts only after it.
      const firstS6Idx = events.log.findIndex((e) => e.type === 'stdout' && e.text.includes(en.S6()))
      expect(firstS6Idx).toBeGreaterThanOrEqual(0)
      const beforeFirstS6 = events.log.slice(0, firstS6Idx)
      for (const line of [en.S1(), en.S2(), en.S3(), en.S4(), en.S5(), S7]) {
        expect(beforeFirstS6.filter((e) => e.type === 'stdout' && e.text.includes(line))).toHaveLength(2)
      }
      const fetchArchiveIdx = events.indexOfNth('fetchArchive-start', 1)
      expect(fetchArchiveIdx).toBeGreaterThan(firstS6Idx)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(--repo bad, flag) first pass asks only unflagged questions; second pass asks all', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['', '', '', '', 'alice/r', '', '', '', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['d', '--author', 'Ada', '--repo', 'bad', '--host', 'github-pages'], io, deps)

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toEqual(['--author=Ada', '--repo=alice/r', '--host=github-pages'])
      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // C11: first pass asks only S4 (origin), S5 (site name) and S7 (primary locale), not S1-S3 (all flagged).
      expect(countLines(ioHelper.stdoutText, en.S1())).toBe(1)
      expect(countLines(ioHelper.stdoutText, en.S2())).toBe(1)
      expect(countLines(ioHelper.stdoutText, en.S3())).toBe(1)
      const firstQuestionIdx = events.indexOfAfter(0, (e) => e.type === 'checkpoint' && e.name === 'question')
      expect(firstQuestionIdx).toBeGreaterThanOrEqual(0)
      const beforeFirstAnswer = events.log.slice(0, firstQuestionIdx + 1)
      expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(en.S1()))).toBe(false)
      expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(en.S2()))).toBe(false)
      expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(en.S3()))).toBe(false)
      // The very first question asked is S4, directly pinning "first pass asks only S4, S5".
      expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(en.S4()))).toBe(true)
      const firstS4Idx = events.log.findIndex((e) => e.type === 'stdout' && e.text.includes(en.S4()))
      const firstS5Idx = events.log.findIndex((e) => e.type === 'stdout' && e.text.includes(en.S5()))
      const firstS1Idx = events.log.findIndex((e) => e.type === 'stdout' && e.text.includes(en.S1()))
      expect(firstS4Idx).toBeGreaterThanOrEqual(0)
      expect(firstS5Idx).toBeGreaterThan(firstS4Idx)
      expect(firstS1Idx).toBeGreaterThan(firstS5Idx)
      expect(
        events.countBeforeEachQuestion('fetchArchive-start').every((count) => count === 0),
      ).toBe(true)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: summary n', () => {
  it('(no flags) summary n -> every question again with current answers as defaults', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['Ada', 'alice/r', '2', 'https://r.pages.dev', 'S8', '', 'n', '', '', '', '', '', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      const expectedArgv = ['--author=Ada', '--repo=alice/r', '--host=cloudflare-pages', '--origin=https://r.pages.dev', '--site-name=S8']
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual(expectedArgv)
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toEqual(expectedArgv)
      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // C13: fetchArchive starts only after the 2nd summary is accepted.
      expect(events.countBeforeEachQuestion('fetchArchive-start').every((count) => count === 0)).toBe(true)
      const fetchArchiveIdx = events.indexOfNth('fetchArchive-start', 1)
      const s6Before = events.log.slice(0, fetchArchiveIdx).filter((e) => e.type === 'stdout' && e.text.includes(en.S6())).length
      expect(s6Before).toBe(2)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(every flag given) no question in the first pass; summary first, n -> ask all', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['n', '', '', '', '', '', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const events = attachEventLog(io, deps)

      const exitCode = await run(
        [
          'd',
          ...['--author', 'Ada', '--repo', 'alice/r', '--host', 'cloudflare-pages', '--origin', 'https://r.pages.dev'],
          ...['--site-name', 'S8', '--primary-locale', 'zh-TW'],
        ],
        io,
        deps,
      )

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      const expectedArgv = ['--author=Ada', '--repo=alice/r', '--host=cloudflare-pages', '--origin=https://r.pages.dev', '--site-name=S8']
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual(expectedArgv)
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toEqual(expectedArgv)
      expect(fetchArchive).toHaveBeenCalledTimes(1)
      // Fixed list "Interactive with every flag given": the first pass asks only S6.
      const firstQuestionIdx = events.indexOfAfter(0, (e) => e.type === 'checkpoint' && e.name === 'question')
      const beforeFirstAnswer = events.log.slice(0, firstQuestionIdx + 1)
      for (const line of [en.S1(), en.S2(), en.S3(), en.S4(), en.S5(), S7]) {
        expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(line))).toBe(false)
      }
      expect(beforeFirstAnswer.some((e) => e.type === 'stdout' && e.text.includes(en.S6()))).toBe(true)
      expect(events.countBeforeEachQuestion('fetchArchive-start').every((count) => count === 0)).toBe(true)
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: EOF', () => {
  it('(a) EOF at the directory question -> CW-E15, nothing written', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(PRISTINE_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, [], { eofAt: 1 })
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(['--no-setup'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E15/m)
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.runForkInit).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(b) EOF at S1 -> CW-E15, nothing written', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const checkpoint = makePromptDriver(io.stdin, [], { eofAt: 1 })
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E15/m)
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.runForkInit).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(c) EOF at the second pass S3 (after summary n) -> CW-E15, nothing written', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      // S1-S5 and S7 (6), S6 n (1), second pass S1 S2 (2 Enters) then EOF at S3 (question #10).
      const answers = ['Ada', 'alice/r', '1', '', 'S8', '', 'n', '', '']
      const checkpoint = makePromptDriver(io.stdin, answers, { eofAt: 10 })
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E15/m)
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.runForkInit).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(d) EOF at S6 -> CW-E15, nothing written', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['Ada', 'alice/r', '1', '', 'S8', '']
      const checkpoint = makePromptDriver(io.stdin, answers, { eofAt: 7 })
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })
      const before = await snapshotTree(tmpRoot)

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^CW-E15/m)
      const after = await snapshotTree(tmpRoot)
      expect(after).toEqual(before)
      expect(fetchArchive).not.toHaveBeenCalled()
      expect(deps.engine.runForkInit).not.toHaveBeenCalled()
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: summary origin', () => {
  it.each([
    ['github-pages user site', 'alice/alice.github.io', '1', '', 'https://alice.github.io', 'https://alice.github.io/alice.github.io'],
    ['github-pages project site, mixed case owner', 'Alice/r', '1', '', 'https://alice.github.io/r', undefined],
    ['github-pages with an explicit origin, hostname lowercased', 'alice/r', '1', 'https://Example.COM', 'https://example.com', undefined],
  ])('%s', async (_label, repoAnswer, hostAnswer, originAnswer, expectedOriginLine, forbidden) => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['Ada', repoAnswer, hostAnswer, originAnswer, '', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      expect(ioHelper.stdoutText).toContain(en['S6-ORIGIN']({ origin: expectedOriginLine }))
      // C63: the forbidden string must not appear anywhere in the output, not only not-wrapped
      // in the S6-ORIGIN line's own formatting.
      if (forbidden !== undefined) {
        expect(ioHelper.stdoutText).not.toContain(forbidden)
      }
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('makeQuestioner: line buffering', () => {
  it('lines arriving in one chunk before the next question is asked are all used', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      // All three answers (S1, S2, S6) arrive in a single stdin chunk before S1's own question is
      // even asked: readline (non-terminal mode) emits all three complete lines synchronously
      // from that one chunk. `ask()`'s `line` listener is only alive for the question it was
      // called for, so without buffering, S2's and S6's lines are dropped and S2's `ask()`
      // never resolves.
      io.stdin.write('Ada\nalice/r\ny\n')
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive })

      const exitCode = await run(
        ['d', '--host', 'cloudflare-pages', '--origin', 'https://r.pages.dev', '--site-name', 'S8', '--primary-locale', 'zh-TW'],
        io,
        deps,
      )

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(1)
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toContain('--author=Ada')
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toContain('--repo=alice/r')
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  }, 2000)
})

describe('interactive: second pass, decision D', () => {
  it('decision D: Cloudflare Pages, S4 answered - asks again (reason shown), then proceeds with the next answer', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = [
        'Ada',
        'alice/r',
        '2',
        'https://a.pages.dev',
        'S8',
        '',
        'n',
        '',
        '',
        '',
        '-',
        'https://b.pages.dev',
        '',
        '',
        'y',
      ]
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      expect(ioHelper.stdoutText).toContain(en['S4-REQUIRED']())
      expect(checkpoint.mock.calls.filter((c) => c[0] === 'question')).toHaveLength(answers.length)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toContain('--origin=https://b.pages.dev')
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('interactive: second pass, clear with -', () => {
  it('S4/S5 answered - clear the current answer', async () => {
    const tmpRoot = await makeTmpRoot()
    try {
      const fetchArchive = makeFetchArchive(ENGINE_READY_FIXTURE, { commit: FIXED_COMMIT })
      const ioHelper = makeIo({ interactive: true })
      const { io } = ioHelper
      const answers = ['Ada', 'alice/r', '2', 'https://a.pages.dev', 'S8', '', 'n', '', '', '1', '-', '-', '', 'y']
      const checkpoint = makePromptDriver(io.stdin, answers)
      const deps = makeDeps({ cwd: tmpRoot, fetchArchive, checkpoint })

      const exitCode = await run(['d'], io, deps)

      expect(exitCode).toBe(0)
      expect(deps.engine.parseForkInitArgs).toHaveBeenCalledTimes(2)
      expect(deps.engine.parseForkInitArgs.mock.calls[0][0]).toEqual([
        '--author=Ada',
        '--repo=alice/r',
        '--host=cloudflare-pages',
        '--origin=https://a.pages.dev',
        '--site-name=S8',
      ])
      expect(deps.engine.parseForkInitArgs.mock.calls[1][0]).toEqual(['--author=Ada', '--repo=alice/r', '--host=github-pages'])
      // The summaries are the two segments split on the shared `  author: "Ada"` line each one
      // starts with; the second must not carry the first summary's derived origin.
      const marker = en['S6-AUTHOR']({ value: 'Ada' })
      const segments = ioHelper.stdoutText.split(marker)
      expect(segments).toHaveLength(3) // text-before-first, first summary, second summary
      const [, firstSummary, secondSummary] = segments
      expect(firstSummary).toContain(en['S6-ORIGIN']({ origin: 'https://a.pages.dev' }))
      expect(secondSummary).toContain(en['S6-ORIGIN']({ origin: 'https://alice.github.io/r' }))
      // C66: the cleared origin must not survive anywhere in the second summary, not only not
      // wrapped in the S6-ORIGIN line's own formatting.
      expect(secondSummary).not.toContain('https://a.pages.dev')
    } finally {
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('deps shape', () => {
  it('deps.engine.ForkInitArgError is the real class engine code throws', () => {
    const deps = makeDeps({ cwd: '/tmp' })
    expect(deps.engine.ForkInitArgError).toBe(engineModule.ForkInitArgError)
  })
})

describe('the primary locale question (spec 0011 W7-W12, W18)', () => {
  // Literals from spec 0011's "Canonical strings" and 0005's, never read from messages.mjs.
  const FIVE = {
    en: ['Author:', 'GitHub repository (owner/name):', 'Host: 1) GitHub Pages  2) Cloudflare Pages:', 'Site address (https://...), empty to derive it when possible:', 'Site name (empty keeps the current name):'],
    'zh-TW': ['作者：', 'GitHub 上的 repository（owner/name）：', '部署目標：1) GitHub Pages  2) Cloudflare Pages：', '網站網址（https://...），可自動推導時直接按 Enter：', '網站名稱（留空保留目前的名稱）：'],
  }
  const S7_LINE = {
    en: (current) => `Primary locale, the language at the site's root address: 1) en  2) zh-TW (Enter for ${current}):`,
    'zh-TW': (current) => `主語系（網站根網址的語言）：1) en  2) zh-TW（直接按 Enter 用 ${current}）：`,
  }
  const APPLY = { en: 'Apply these settings? [Y/n]', 'zh-TW': '要套用這些設定嗎？[Y/n]' }
  const ENV = { en: { LANG: 'en_US.UTF-8' }, 'zh-TW': { LANG: 'zh_TW.UTF-8' } }

  /** The lines up to and including the last summary's own question. */
  const upToApply = (stdout, lang = 'en') => stdout.slice(0, stdout.lastIndexOf(APPLY[lang])).split('\n').slice(0, -1)
  const questionsAsked = (result) => result.deps.checkpoint.mock.calls.filter((c) => c[0] === 'question').length

  it('W7: S7 after S5 and before the summary, whose last line shows it (en)', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', '', '', '', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout, 'en')).toEqual([
      ...FIVE['en'],
      S7_LINE['en']('zh-TW'),
      '  author: "Ada"',
      '  repository: "alice/r"',
      '  host: "github-pages"',
      '  range address, the origin of every copied link: "https://alice.github.io/r"',
      '  primary locale: "zh-TW"',
    ])
    expect(questionsAsked(result)).toBe(7)
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W7: the same with a site address and a site name (en)', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', 'https://r.example', 'S8', '', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout, 'en')).toEqual([
      ...FIVE['en'],
      S7_LINE['en']('zh-TW'),
      '  author: "Ada"',
      '  repository: "alice/r"',
      '  host: "github-pages"',
      '  site address answered: "https://r.example"',
      '  range address, the origin of every copied link: "https://r.example"',
      '  site name: "S8"',
      '  primary locale: "zh-TW"',
    ])
    expect(questionsAsked(result)).toBe(7)
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W7: S7 after S5 and before the summary, whose last line shows it (zh-TW)', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', '', '', '', 'y'], env: ENV['zh-TW'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout, 'zh-TW')).toEqual([
      ...FIVE['zh-TW'],
      S7_LINE['zh-TW']('zh-TW'),
      '  作者："Ada"',
      '  GitHub repository："alice/r"',
      '  部署目標："github-pages"',
      '  靶場網址（複製出來的每一條連結都從它開始）："https://alice.github.io/r"',
      '  主語系："zh-TW"',
    ])
    expect(questionsAsked(result)).toBe(7)
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W7: the same with a site address and a site name (zh-TW)', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', 'https://r.example', 'S8', '', 'y'], env: ENV['zh-TW'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout, 'zh-TW')).toEqual([
      ...FIVE['zh-TW'],
      S7_LINE['zh-TW']('zh-TW'),
      '  作者："Ada"',
      '  GitHub repository："alice/r"',
      '  部署目標："github-pages"',
      '  回答的網站網址："https://r.example"',
      '  靶場網址（複製出來的每一條連結都從它開始）："https://r.example"',
      '  網站名稱："S8"',
      '  主語系："zh-TW"',
    ])
    expect(questionsAsked(result)).toBe(7)
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it("W8: '1' is en", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '1', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "en"')
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it("W8: '2' is zh-TW", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '2', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "zh-TW"')
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it("W8: 'en' is en", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'en', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "en"')
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it("W8: 'EN' is en", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'EN', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "en"')
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it("W8: 'zh-tw' is zh-TW", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'zh-tw', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "zh-TW"')
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it("W8: ' zh-TW ' is zh-TW", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', ' zh-TW ', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "zh-TW"')
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W8: an empty answer is zh-TW', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "zh-TW"')
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W9: the answer 0 is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '0', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"0" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer 0 is refused and S7 asked again (zh-TW)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '0', '1', 'y'], env: ENV['zh-TW'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['zh-TW']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"0" 不在語系清單上，請回答 1、2、en 或 zh-TW。', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer 3 is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '3', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"3" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer fr is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'fr', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"fr" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer fr is refused and S7 asked again (zh-TW)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'fr', '1', 'y'], env: ENV['zh-TW'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['zh-TW']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"fr" 不在語系清單上，請回答 1、2、en 或 zh-TW。', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer - is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '-', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"-" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer zh is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'zh', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"zh" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer with ESC is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'f\u001br', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"f\\u001br" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer e with an accent, n is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '\u00e9n', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"én" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W9: the answer full-width EN is refused and S7 asked again (en)', async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '\uff25\uff2e', '1', 'y'], env: ENV['en'] })
    expect(result.exitCode).toBe(0)
    const lines = result.stdout.split('\n')
    const ask = S7_LINE['en']('zh-TW')
    expect(lines.slice(lines.indexOf(ask), lines.indexOf(ask) + 3)).toEqual([ask, '"ＥＮ" is not on the locale list; answer 1, 2, en or zh-TW.', ask])
    expect(lines.filter((line) => line === ask)).toHaveLength(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W10: with --primary-locale en S7 is not asked and the summary shows en', async () => {
    const result = await createRun(['--primary-locale', 'en'], { answers: ['Ada', 'alice/r', '', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(result.stdout).not.toContain('Primary locale, the language')
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "en"')
    expect(questionsAsked(result)).toBe(6)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W18: the five older flags given: S7 is the one question before the summary', async () => {
    const result = await createRun(['--author', 'Ada', '--repo', 'alice/r', '--host', 'github-pages', '--origin', 'https://r.example', '--site-name', 'S8'], { answers: ['1', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout)[0]).toBe(S7_LINE.en('zh-TW'))
    expect(upToApply(result.stdout)[1]).toBe('  author: "Ada"')
    expect(questionsAsked(result)).toBe(2)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W18: all six given: the summary is the first question', async () => {
    const result = await createRun(['--author', 'Ada', '--repo', 'alice/r', '--host', 'github-pages', '--origin', 'https://r.example', '--site-name', 'S8', '--primary-locale', 'en'], { answers: ['y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout)[0]).toBe('  author: "Ada"')
    expect(questionsAsked(result)).toBe(1)
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W11: after the summary n, S7 shows en, typed before, and Enter keeps it', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', '', '', '1', 'n', '', '', '', '', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    const summary = ['  author: "Ada"', '  repository: "alice/r"', '  host: "github-pages"', '  range address, the origin of every copied link: "https://alice.github.io/r"', '  primary locale: "en"']
    expect(upToApply(result.stdout)).toEqual([
      ...FIVE.en, S7_LINE.en('zh-TW'), ...summary, APPLY.en, ...FIVE.en, S7_LINE.en('en'), ...summary,
    ])
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W11: after the summary n, S7 shows en, from the flag, and Enter keeps it', async () => {
    const result = await createRun([...REQUIRED, '--primary-locale', 'en'], { answers: ['', '', 'n', '', '', '', '', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(result.stdout.split('\n').filter((line) => line.startsWith('Primary locale'))).toEqual([S7_LINE.en('en')])
    expect(upToApply(result.stdout).at(-1)).toBe('  primary locale: "en"')
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W11: a rejected repository: S7 comes before the engine check, and shows en in the second pass', async () => {
    const result = await createRun([], { answers: ['Ada', 'bad', '', '', '', '1', '', 'alice/r', '', '', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(upToApply(result.stdout)).toEqual([
      ...FIVE.en,
      S7_LINE.en('zh-TW'),
      'The engine rejected the answers: "--repo must be in owner/repo form, got: \\"bad\\"". Starting over with the current answers.',
      ...FIVE.en,
      S7_LINE.en('en'),
      '  author: "Ada"', '  repository: "alice/r"', '  host: "github-pages"', '  range address, the origin of every copied link: "https://alice.github.io/r"', '  primary locale: "en"',
    ])
    expect(await result.read('range.json')).toBe(recordText('en'))
  })

  it('W11: an answer in the second pass beats the flag, in the summary and in the record', async () => {
    const result = await createRun([...REQUIRED, '--primary-locale', 'en'], { answers: ['', '', 'n', '', '', '', '', '', '2', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(result.stdout.split('\n').filter((line) => line.startsWith('  primary locale'))).toEqual([
      '  primary locale: "en"',
      '  primary locale: "zh-TW"',
    ])
    expect(await result.read('range.json')).toBe(recordText('zh-TW'))
  })

  it('W12: input ends at S7 in the first pass', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', '', ''] })
    expect(result.stderr).toBe('CW-E15: input ended while a question was open.\n')
    expect(result.exitCode).toBe(1)
    expect(result.stdout.endsWith(S7_LINE.en('zh-TW') + '\n')).toBe(true)
    expect(result.deps.fetchArchive).not.toHaveBeenCalled()
    expect(result.after).toEqual(result.before)
  })

  it('W12: input ends at S7 in the second pass', async () => {
    const result = await createRun([], { answers: ['Ada', 'alice/r', '', '', '', '1', 'n', '', '', '', '', ''] })
    expect(result.stderr).toBe('CW-E15: input ended while a question was open.\n')
    expect(result.exitCode).toBe(1)
    expect(result.stdout.endsWith(S7_LINE.en('en') + '\n')).toBe(true)
    expect(result.deps.fetchArchive).not.toHaveBeenCalled()
    expect(result.after).toEqual(result.before)
  })

  it('S7, S7-INVALID and the flag take their numbers and codes from the locale list', async () => {
    vi.resetModules()
    vi.doMock('../src/layout-move.mjs', async (importOriginal) => ({ ...(await importOriginal()), LOCALES: ['en', 'zh-TW', 'ja'] }))
    try {
      const { run: runner } = await import('../src/run.mjs')
      for (const answer of ['3', 'JA']) {
        const result = await createRun(REQUIRED, { answers: ['', '', '4', answer], runner })
        const lines = result.stdout.split('\n')
        expect(lines.find((line) => line.startsWith('Primary locale'))).toContain('3) ja')
        const refusal = lines.find((line) => line.startsWith('"4" is not on the locale list'))
        expect(refusal).toMatch(/\b3\b.*\bja\b/)
        expect(lines).toContain('  primary locale: "ja"')
      }
      const flagged = await createRun([...REQUIRED, '--primary-locale', 'ja'], { answers: ['', ''], runner })
      expect(flagged.stdout).toContain('  primary locale: "ja"')
    } finally {
      vi.doUnmock('../src/layout-move.mjs')
      vi.resetModules()
    }
  })
})

describe('zh-TW chosen by an answer (spec 0011 L3)', () => {
  it("L3: Enter: the archive's file, and the generator is not loaded", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(REDIRECTS_SENTINEL)
    expect(result.deps.loadRedirects).not.toHaveBeenCalled()
    expect(result.deps.checkpoint).not.toHaveBeenCalledWith('step-9-redirects')
  })

  it("L3: the answer 2: the archive's file, and the generator is not loaded", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', '2', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(REDIRECTS_SENTINEL)
    expect(result.deps.loadRedirects).not.toHaveBeenCalled()
    expect(result.deps.checkpoint).not.toHaveBeenCalledWith('step-9-redirects')
  })

  it("L3: the answer zh-tw: the archive's file, and the generator is not loaded", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', 'zh-tw', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(REDIRECTS_SENTINEL)
    expect(result.deps.loadRedirects).not.toHaveBeenCalled()
    expect(result.deps.checkpoint).not.toHaveBeenCalledWith('step-9-redirects')
  })

  it("L3: the answer zh-TW with spaces: the archive's file, and the generator is not loaded", async () => {
    const result = await createRun(REQUIRED, { answers: ['', '', ' zh-TW ', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(REDIRECTS_SENTINEL)
    expect(result.deps.loadRedirects).not.toHaveBeenCalled()
    expect(result.deps.checkpoint).not.toHaveBeenCalledWith('step-9-redirects')
  })

  it("L3: the flag en, then 2 in the second pass: the archive's file, and the generator is not loaded", async () => {
    const result = await createRun([...REQUIRED, '--primary-locale', 'en'], { answers: ['', '', 'n', '', '', '', '', '', '2', 'y'] })
    expect(result.exitCode).toBe(0)
    expect(await result.read('platform/public/_redirects')).toBe(REDIRECTS_SENTINEL)
    expect(result.deps.loadRedirects).not.toHaveBeenCalled()
    expect(result.deps.checkpoint).not.toHaveBeenCalledWith('step-9-redirects')
  })
})
