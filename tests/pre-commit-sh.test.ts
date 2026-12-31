/**
 * Tests for scripts/pre-commit.sh (seam 0007-S5).
 *
 * Every case but one (A10 of T-0102, which reads the README files) runs this checkout's real hook, by its absolute path, with `bash`
 * at the top level of a temporary repository whose path holds a space and
 * non-ASCII characters: directly, or through a real `git commit` whose
 * installed `.git/hooks/pre-commit` runs that file. The fixtures are described in
 * `tests/__helpers__/preCommitRepo.ts`: the default is the `en` one (`range.json` names `en`);
 * a case that also runs under `P = zh-TW` swaps in the `zh-TW` one (no `range.json`) with
 * `useFixture`, and the cases of spec 0010 that say "both P" run under both.
 *
 * The oracle for "the expected `_redirects`" is `generateRedirects` over
 * `git checkout-index --all` of the staged snapshot, taken before the hook
 * runs. The commit-form cases (H32, H34–H38) take it over the index git
 * handed the hook, which the recording shim copied before the hook ran: for
 * `-p` and `-i` that `index.lock` is the only index holding the staged
 * snapshot. A case that ends in O2 also pins its rule lines with literals: the
 * whole of FIXTURE_RULES where the staged challenges are the fixture's, the
 * whole list built from the literal parts below where its change moves a
 * challenge's four rules (spec 0008), or else the lines its change adds or
 * removes. H05, H24 and H43 pin HEAD's
 * committed bytes instead, which do not come from the oracle.
 */

import { lstatSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { generateRedirects } from '../scripts/generate-redirects'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { realUpstreamDecision } from './__helpers__/upstreamDecision'
import { LOCALES, LOCALE_ENGLISH_NAMES, type Locale } from '../.vitepress/locales'
import { nextChallengeNumber } from '../scripts/challenge-numbers'
import { jsonStringifyEscaped } from '../.vitepress/layout-error'
import {
  HOOK,
  REDIRECTS,
  addWorktree,
  blockingGenerator,
  buildFirstCommitFixture,
  buildFixture,
  declarationText,
  commit,
  cloneFixture,
  expectedRedirects,
  git,
  gitChildBlocker,
  gitRun,
  GIT_ADD,
  STASH_PUSH,
  fakeTool,
  gitWrapper,
  isolatedEnv,
  killStrayGroups,
  leftInTemp,
  lines,
  lockingGenerator,
  markerDir,
  physicalPath,
  PROJECT_ROOT,
  read,
  readBlockingRecord,
  readRecord,
  realRepoState,
  recordScript,
  recordingShim,
  removeRepo,
  rulesOf,
  runHook,
  snapshot,
  stagedRedirects,
  startGroup,
  stashList,
  waitForFile,
  withoutPaths,
  write,
  writeBrief,
  writeChallenge,
  type FakeTool,
  type Fixture,
  type GroupRun,
  type Rule,
  type RealState,
  type Repo,
  type Run,
  type Shim,
  type Snapshot,
} from './__helpers__/preCommitRepo'
import { NO_LINKS } from './__helpers__/rangeGit'
import { NO_FIFOS, NO_MODES } from './__helpers__/states'

const TIMEOUT = 60_000

/** The parameterised rule lines, always last (spec 0008, G4). */
const PARAMETERISED_RULES = [
  '/c/:slug /challenge/:slug/',
  '/en/c/:slug /challenge/:slug/',
  '/zh/c/:slug /zh-TW/challenge/:slug/',
  '/zh-TW/c/:slug /zh-TW/challenge/:slug/',
]

/** test-chall's four rule lines: English-only, so its Traditional Chinese rules open the English page (G3). */
const TEST_CHALL_RULES = [
  '/c/001 /challenge/test-chall/',
  '/en/c/001 /challenge/test-chall/',
  '/zh/c/001 /challenge/test-chall/',
  '/zh-TW/c/001 /challenge/test-chall/',
]

/** door's four rule lines once its brief is gone or not counted: all at its English page (G3). */
const DOOR_RULES_AT_ENGLISH = [
  '/c/002 /challenge/door/',
  '/en/c/002 /challenge/door/',
  '/zh/c/002 /challenge/door/',
  '/zh-TW/c/002 /challenge/door/',
]

/** door's four rule lines, translated (G2). */
const DOOR_RULES = [
  '/c/002 /challenge/door/',
  '/en/c/002 /challenge/door/',
  '/zh/c/002 /zh-TW/challenge/door/',
  '/zh-TW/c/002 /zh-TW/challenge/door/',
]

/** The rule lines of the fixture's committed `_redirects`, from the literal parts above: the retired #3 has none. */
const FIXTURE_RULES = [...TEST_CHALL_RULES, ...DOOR_RULES, ...PARAMETERISED_RULES]

/** W3: the hook replaced a version of `_redirects` the teacher made. */
const W3 = /platform\/public\/_redirects[^\n]*replaced|replaced[^\n]*platform\/public\/_redirects/

/** The two fixtures: `en` (the default: a `range.json` naming `en`) and `zh-TW` (no `range.json`). */
let fixture: Fixture
let fixtureZh: Fixture
let repo: Fixture
let real: RealState
/** How many of the hook's temporary folders this case leaves. */
let kept = 0

beforeAll(() => {
  fixture = buildFixture('en')
  fixtureZh = buildFixture('zh-TW')
}, TIMEOUT)

afterAll(() => {
  if (fixture) removeRepo(fixture)
  if (fixtureZh) removeRepo(fixtureZh)
})

beforeEach(() => {
  real = realRepoState()
  repo = cloneFixture(fixture)
})

/** Swap this case's repository for a copy of the fixture whose primary locale is `P`. */
function useFixture(P: Locale): void {
  if (repo.primary === P) return
  removeRepo(repo)
  repo = cloneFixture(P === 'en' ? fixture : fixtureZh)
}

/** `git add` challenge `slug`: its declaration folder and every brief folder that exists, in repository `r`. */
function stageChallenge(slug: string, r: Repo = repo): void {
  const dirs = ['platform/challenge', ...LOCALES.map((l) => `platform/${l}/challenge`)]
    .map((tree) => `${tree}/${slug}`)
    .filter((dir) => existsSync(join(r.dir, dir)))
  git(r, ['add', '--', ...dirs])
}

/** The brief locale that is not `P`. */
const OTHER: Record<Locale, Locale> = { en: 'zh-TW', 'zh-TW': 'en' }

/** The numbered and slug rules of the fixture with primary locale `zh-TW` (test-chall: a `zh-TW` brief only). */
const ZH_TEST_CHALL_RULES = [
  '/c/001 /challenge/test-chall/',
  '/en/c/001 /challenge/test-chall/',
  '/zh/c/001 /challenge/test-chall/',
  '/zh-TW/c/001 /challenge/test-chall/',
]
const ZH_DOOR_RULES = [
  '/c/002 /challenge/door/',
  '/en/c/002 /en/challenge/door/',
  '/zh/c/002 /challenge/door/',
  '/zh-TW/c/002 /challenge/door/',
]
const ZH_DOOR_RULES_AT_PRIMARY = [
  '/c/002 /challenge/door/',
  '/en/c/002 /challenge/door/',
  '/zh/c/002 /challenge/door/',
  '/zh-TW/c/002 /challenge/door/',
]
const ZH_PARAMETERISED_RULES = [
  '/c/:slug /challenge/:slug/',
  '/en/c/:slug /en/challenge/:slug/',
  '/zh/c/:slug /challenge/:slug/',
  '/zh-TW/c/:slug /challenge/:slug/',
  '/zh-TW/ /',
  '/zh-TW/challenge/* /challenge/:splat',
  '/zh-TW/guide/* /guide/:splat',
]
const ZH_FIXTURE_RULES = [...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES, ...ZH_PARAMETERISED_RULES]

/** A challenge's four rules: `/c/<NNN>` at `/challenge/<slug>/`, `/en/c/<NNN>` at `at.en`, and `/zh/c/<NNN>` and `/zh-TW/c/<NNN>` at `at.zh`; the same four forms for each primary locale. */
function fourRules(number: string, slug: string, at: { en: string; zh: string }): string[] {
  return [
    `/c/${number} /challenge/${slug}/`,
    `/en/c/${number} ${at.en}`,
    `/zh/c/${number} ${at.zh}`,
    `/zh-TW/c/${number} ${at.zh}`,
  ]
}

afterEach(() => {
  // A case that failed before its group's done() leaves no blocked process behind.
  killStrayGroups()
  // The hook's own temporary folder is gone, unless the case says that it is kept.
  const expected = kept
  kept = 0
  expect(leftInTemp(repo).length).toBe(expected)
  // H29: the pre-existing entry is still listed with its commit id. The
  // first-commit fixture (H27, H28) has none.
  if (repo.preexisting !== null) {
    expect(stashList(repo).some((l) => l.startsWith(`${repo.preexisting} `))).toBe(true)
  }
  // H30: the real repository's _redirects, index and stash list are unchanged.
  expect(realRepoState()).toEqual(real)
  removeRepo(repo)
})

// ─── Outcome checks ─────────────────────────────────────────────────────────

/** O1, and O3/O4 apart from the status: nothing changed, `_redirects` included. */
function expectNothingChanged(before: Snapshot, after: Snapshot): void {
  expect(after.index).toEqual(before.index)
  expect(after.files).toEqual(before.files)
  expect(after.modes).toEqual(before.modes)
  expect(after.untracked).toEqual(before.untracked)
  expect(after.stash).toEqual(before.stash)
}

function withoutRedirects(index: string[]): string[] {
  return index.filter((l) => !l.endsWith(`\t${REDIRECTS}`))
}

/** O2: only `_redirects` changed, to the expected one, in the index and the working tree (D3). */
function expectO2(run: Run, before: Snapshot, after: Snapshot, expected: string): void {
  expect(run.status, run.stderr).toBe(0)
  expect(withoutRedirects(after.index)).toEqual(withoutRedirects(before.index))
  expect(stagedRedirects(repo)).toBe(expected)
  expect(withoutPaths(after.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
  expect(after.files.get(REDIRECTS)).toBe(`-:${Buffer.from(expected).toString('base64')}`)
  expect(after.untracked).toEqual(before.untracked)
  expect(after.stash).toEqual(before.stash)
}

function expectNoW3W4(run: Run): void {
  expect(run.stderr).not.toMatch(W3)
  expect(run.stderr).not.toMatch(/git add/)
}

// ─── H15, H12: today's cases against the real hook ──────────────────────────

describe('what "nothing changed" compares', () => {
  it.skipIf(process.platform === 'win32').each([
    ['a mode', () => chmodSync(join(repo.dir, REDIRECTS), 0o600)],
    ['an empty folder', () => mkdirSync(join(repo.dir, 'platform/empty'))],
    ['a link that is gone', () => unlinkSync(join(repo.dir, 'platform/link'))],
    ['a FIFO in the place of a file', () => {
      unlinkSync(join(repo.dir, REDIRECTS))
      expect(spawnSync('mkfifo', [join(repo.dir, REDIRECTS)]).status).toBe(0)
    }],
  ])('sees %s', (_what, change) => {
    symlinkSync('nowhere', join(repo.dir, 'platform/link'))
    const before = snapshot(repo)
    expectNothingChanged(before, snapshot(repo))
    change()
    expect(() => expectNothingChanged(before, snapshot(repo))).toThrow()
  })

  it('reads nothing of the machine: variables that change bash, Node or git do not reach the hook, whose words stay', () => {
    const outside = { BASH_ENV: '/nonexistent', POSIXLY_CORRECT: '1', CDPATH: '/', NODE_OPTIONS: '--bad', LC_ALL: 'zh_TW.UTF-8', LANG: 'zh_TW.UTF-8', GIT_DIR: '/nonexistent' }
    const was = { ...process.env }
    try {
      Object.assign(process.env, outside)
      expect(Object.keys(outside).filter((key) => key in isolatedEnv(repo.base))).toEqual([])
      const env = { ...isolatedEnv(join(repo.base, 'home')), TMPDIR: repo.env.TMPDIR }
      stageDoorChange()
      replaceBy(REDIRECTS, (full) => mkdirSync(full))
      const run = spawnSync('bash', [HOOK], { cwd: repo.dir, env, encoding: 'utf8' })
      expect([run.status, lines(run.stderr).filter((l) => l.startsWith('[pre-commit]'))]).toEqual([1, [HK1(REDIRECTS, 'is not a regular file')]])
    } finally {
      for (const key of Object.keys(outside)) {
        if (was[key] === undefined) delete process.env[key]
        else process.env[key] = was[key]
      }
    }
  })
})

describe('pre-commit.sh: today’s cases (H15)', () => {
  it('exits 0 when no challenge files are staged', () => {
    write(repo, 'README.md', '# Hello\n')
    git(repo, ['add', 'README.md'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('exits 0 when valid challenge files are staged', () => {
    write(repo, 'platform/challenge/test-chall/challenge.yaml', `${declarationText(1)}# updated\n`)
    git(repo, ['add', 'platform/challenge/test-chall/challenge.yaml'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('exits 1 when staged deletion removes required flag file', () => {
    git(repo, ['rm', '-q', 'platform/challenge/test-chall/src/flag.txt'])
    // An unstaged hand edit of _redirects: its bytes are kept on failure.
    write(repo, REDIRECTS, `${git(repo, ['show', `:${REDIRECTS}`])}# a hand edit\n`)
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status).toBe(1)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('exits 1 when staged deletion removes required app file', () => {
    git(repo, ['rm', '-q', 'platform/challenge/test-chall/src/app.py'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status).toBe(1)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('validates staged snapshot, not working tree (stash test)', () => {
    // flag.txt exists on disk but is not staged: the staged snapshot lacks it.
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    git(repo, ['add', 'platform/challenge/new-chall/challenge.yaml', 'platform/challenge/new-chall/src/app.py', 'platform/en/challenge/new-chall/index.md'])
    const before = snapshot(repo)
    expect(before.untracked).toContain('?? platform/challenge/new-chall/src/flag.txt')

    const run = runHook(repo)

    expect(run.status).toBe(1)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('exits 0 when entire challenge directory is removed', () => {
    git(repo, ['rm', '-rq', 'platform/challenge/test-chall', 'platform/en/challenge/test-chall'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    // None of test-chall's four rules stays; door and the retired challenge remain, so the
    // numbered section stays.
    expect(rulesOf(expected)).toEqual([...DOOR_RULES, ...PARAMETERISED_RULES])
  }, TIMEOUT)

  it('exits 1 when only challenge.yaml is deleted (incomplete challenge, LS1)', () => {
    git(repo, ['rm', '-q', 'platform/challenge/test-chall/challenge.yaml'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status).toBe(1)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

// ─── Trigger and generation (direct runs) ───────────────────────────────────

/** Unstaged and untracked challenge files, which a run that does not trigger leaves alone. */
function addUnrelatedWork(): void {
  write(repo, 'platform/challenge/door/src/app.py', 'from flask import Flask\napp = Flask("unstaged")\n')
  write(repo, 'platform/en/challenge/draft/index.md', '---\ntitle: draft\n---\n')
}

function validatorLog(): string {
  const log = join(repo.base, 'validator.log')
  recordScript(repo, 'challenge-lint-staged.ts', log)
  return log
}

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: trigger (H06; P = %s)', (P) => {
  it('ends in O1 when only README.md is staged', () => {
    useFixture(P)
    addUnrelatedWork()
    write(repo, 'README.md', '# Changed\n')
    git(repo, ['add', 'README.md'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('ends in O1 when only another file under platform/public/ is staged', () => {
    useFixture(P)
    addUnrelatedWork()
    write(repo, 'platform/public/other.txt', 'other, changed\n')
    git(repo, ['add', 'platform/public/other.txt'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: the validator’s list (S37)', () => {
  it('a staged brief goes to the validator: its argv holds the brief’s path', () => {
    const log = validatorLog()
    write(repo, 'platform/en/challenge/door/index.md', `${read(repo, 'platform/en/challenge/door/index.md')}\nmore\n`)
    git(repo, ['add', 'platform/en/challenge/door/index.md'])

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expect(readRecord(log).flatMap((r) => r.argv)).toEqual(['platform/en/challenge/door/index.md'])
  }, TIMEOUT)

  it('a staged declaration-folder file goes to the validator: its argv is exactly that path', () => {
    const log = validatorLog()
    stageDoorChange()

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expect(readRecord(log).flatMap((r) => r.argv)).toEqual([DOOR_APP])
  }, TIMEOUT)
})

describe('pre-commit.sh: only the locale list’s folders trigger the hook (S80)', () => {
  it.each([
    'platform/public/challenge/x/notes.txt',
    'platform/shared/challenge/x.ts',
    'platform/ja/challenge/s/index.md',
    'platform/constructor/challenge/s/index.md',
    'platform/__proto__/challenge/s/index.md',
  ])('%s staged alone: O1, and neither the validator nor the generator runs', (path) => {
    const validator = validatorLog()
    const generator = join(repo.base, 'generator.log')
    recordScript(repo, 'generate-redirects.ts', generator)
    write(repo, path, 'a path outside the challenge trees\n')
    git(repo, ['add', '--', path])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
    expect(readRecord(validator)).toEqual([])
    expect(readRecord(generator)).toEqual([])
  }, TIMEOUT)

  it('an untracked folder under a folder that is not on the list gets no W4 line, and no W4b line holds `undefined` or a function’s text', () => {
    write(repo, 'platform/ja/challenge/s/index.md', '---\ntitle: s\n---\n')
    write(repo, 'platform/constructor/challenge/s/index.md', '---\ntitle: s\n---\n')
    stageDoorChange()
    // A version of the teacher's own, so that W3, and with it W4, is printed.
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}/c/999  /challenge/hand-edit/  302\n`)
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).not.toContain('platform/ja/challenge/s/')
    expect(run.stderr).not.toContain('platform/constructor/challenge/s/')
    expect(run.stderr).not.toMatch(/undefined|function|=>/)
  }, TIMEOUT)
})

describe('pre-commit.sh: an untracked folder without index.md is no brief (Y111, D127)', () => {
  it('a zh-TW fixture’s untracked platform/zh-TW/challenge/t/ holding only diagram.png is not named by W4, while an untracked brief folder is', () => {
    useFixture('zh-TW')
    write(repo, 'platform/zh-TW/challenge/t/diagram.png', Buffer.from([137, 80, 78, 71]))
    write(repo, 'platform/zh-TW/challenge/t2/index.md', '---\ntitle: t2\n---\n')
    stageDoorChange()
    // A version of the teacher's own, forced by another path, so that W3, and with it W4, is printed.
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}/c/999  /challenge/hand-edit/  302\n`)
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).not.toMatch(/platform\/zh-TW\/challenge\/t\//)
    expect(run.stderr).toMatch(w4('platform/zh-TW/challenge/t2/'))
  }, TIMEOUT)
})

/** What S36 stages for each watched path: a change that must trigger the hook (D65, D66). */
const TRIGGERS: Array<[string, (P: Locale) => void]> = [
  ['a zh-TW brief', () => write(repo, 'platform/zh-TW/challenge/door/index.md', `${read(repo, 'platform/zh-TW/challenge/door/index.md')}\nmore\n`)],
  ['an en brief', () => write(repo, 'platform/en/challenge/door/index.md', `${read(repo, 'platform/en/challenge/door/index.md')}\nmore\n`)],
  ['range.json, its upstream key only', (P) => write(repo, 'range.json', P === 'en' ? '{"primaryLocale":"en","upstream":"example/range"}\n' : '{"upstream":"example/range"}\n')],
  ['a file of a declaration folder', () => write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, staged")\n')],
]

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: trigger on every watched path (S36; P = %s)', (P) => {
  it.each(TRIGGERS)('%s staged: the hook runs, and the run does not end in O1', (_name, change) => {
    useFixture(P)
    const generator = join(repo.base, 'generator.log')
    recordScript(repo, 'generate-redirects.ts', generator)
    change(P)
    git(repo, ['add', '-A', '--', 'platform/'])
    if (existsSync(join(repo.dir, 'range.json'))) git(repo, ['add', '--', 'range.json'])

    const run = runHook(repo)

    // O2 (status 0) or O4 (status 1), never O1: the generator's --staged ran once.
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged')), run.stderr).toHaveLength(1)
  }, TIMEOUT)
})

/** H02, H14: the outcome, with the hook run directly by the given bash (H45 runs it with `/bin/bash`). */
function expectH02H14(bash: string): void {
  writeBrief(repo, 'zh-TW', 'test-chall')
  git(repo, ['add', 'platform/zh-TW/challenge/test-chall/index.md'])
  const head = rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
  const expected = expectedRedirects(repo)
  const before = snapshot(repo)

  const run = runHook(repo, {}, bash)

  expectO2(run, before, snapshot(repo), expected)
  // Re-pointed from the primary page, not added (G2, G3, S39).
  expect(rulesOf(expected)).toEqual([
    '/c/001 /challenge/test-chall/',
    '/en/c/001 /challenge/test-chall/',
    '/zh/c/001 /zh-TW/challenge/test-chall/',
    '/zh-TW/c/001 /zh-TW/challenge/test-chall/',
    ...DOOR_RULES,
    ...PARAMETERISED_RULES,
  ])
  expect(rulesOf(expected)).toHaveLength(head.length)
}

describe('pre-commit.sh: the expected _redirects (AC-12)', () => {
  it('H01: a new challenge gains its four rules, the Traditional Chinese ones at its English page, with no W3', () => {
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([
      ...TEST_CHALL_RULES,
      ...DOOR_RULES,
      '/c/004 /challenge/new-chall/',
      '/en/c/004 /challenge/new-chall/',
      '/zh/c/004 /challenge/new-chall/',
      '/zh-TW/c/004 /challenge/new-chall/',
      ...PARAMETERISED_RULES,
    ])
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H01: a new challenge, with the working tree’s _redirects already the expected one (after pnpm dev), prints no W3', () => {
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    write(repo, REDIRECTS, expected)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toContain('/c/004 /challenge/new-chall/')
    expectNoW3W4(run)
  }, TIMEOUT)

  it('S38 (zh-TW twin): a new challenge with a zh-TW brief gains its four rules, all at /challenge/new-chall/, with no W3', () => {
    useFixture('zh-TW')
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([
      ...ZH_TEST_CHALL_RULES,
      ...ZH_DOOR_RULES,
      ...fourRules('004', 'new-chall', { en: '/challenge/new-chall/', zh: '/challenge/new-chall/' }),
      ...ZH_PARAMETERISED_RULES,
    ])
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H02, H14: only a Traditional Chinese brief re-points its two Traditional Chinese rules at it', () => {
    expectH02H14('bash')
  }, TIMEOUT)

  it('S39 (zh-TW twin): only an en brief re-points /en/c/001 at it and changes no other rule', () => {
    useFixture('zh-TW')
    writeBrief(repo, 'en', 'test-chall')
    git(repo, ['add', 'platform/en/challenge/test-chall/index.md'])
    const head = rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([
      '/c/001 /challenge/test-chall/',
      '/en/c/001 /en/challenge/test-chall/',
      '/zh/c/001 /challenge/test-chall/',
      '/zh-TW/c/001 /challenge/test-chall/',
      ...ZH_DOOR_RULES,
      ...ZH_PARAMETERISED_RULES,
    ])
    expect(rulesOf(expected)).toHaveLength(head.length)
  }, TIMEOUT)

  it('H03: deleting a challenge in both trees loses all four of its rules', () => {
    git(repo, ['rm', '-rq', 'platform/challenge/door', 'platform/en/challenge/door', 'platform/zh-TW/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([...TEST_CHALL_RULES, ...PARAMETERISED_RULES])
  }, TIMEOUT)

  it('H04: renaming a challenge in both trees points all four of its rules at the new slug', () => {
    const log = validatorLog()
    git(repo, ['mv', 'platform/challenge/door', 'platform/challenge/gate'])
    git(repo, ['mv', 'platform/en/challenge/door', 'platform/en/challenge/gate'])
    git(repo, ['mv', 'platform/zh-TW/challenge/door', 'platform/zh-TW/challenge/gate'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([
      ...TEST_CHALL_RULES,
      ...DOOR_RULES.map((r) => r.replace('/door/', '/gate/')),
      ...PARAMETERISED_RULES,
    ])
    expect(readRecord(log).flatMap((r) => r.argv)).toContain('platform/challenge/gate/challenge.yaml')
  }, TIMEOUT)

  it('H40: deleting only the Traditional Chinese brief keeps all four rules and re-points the Traditional Chinese ones at the English page', () => {
    const head = rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
    git(repo, ['rm', '-rq', 'platform/zh-TW/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES])
    expect(rulesOf(expected)).toHaveLength(head.length)
  }, TIMEOUT)

  it('S39 (zh-TW twin of H40): deleting only door’s en brief keeps all four rules and re-points /en/c/002 at the zh-TW page', () => {
    useFixture('zh-TW')
    const head = rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
    git(repo, ['rm', '-rq', 'platform/en/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES])
    expect(rulesOf(expected)).toHaveLength(head.length)
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('0008 G3, S40 (P = %s): a translation brief left untracked keeps its challenge’s four rules, the translation’s two at the primary page', (P) => {
    useFixture(P)
    const T = OTHER[P]
    git(repo, ['rm', '-rq', '--cached', `platform/${T}/challenge/door`])
    // A change staged beside the removal; the removal alone is the cached-only case below (S50
    // clause 3, T-0058 item 1), which no longer ends in O5.
    stageDoorChange()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.untracked).toContain(`?? platform/${T}/challenge/door/index.md`)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(
      P === 'en'
        ? [...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES]
        : [...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES],
    )
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H05: an application-only change keeps HEAD’s bytes', () => {
    write(repo, 'platform/challenge/door/src/app.py', 'from flask import Flask\napp = Flask("door")\n')
    git(repo, ['add', 'platform/challenge/door/src/app.py'])
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), head)
    expect(expectedRedirects(repo)).toBe(head)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H43: an unstaged number edit keeps HEAD’s bytes, and the unstaged number is back afterwards', () => {
    write(repo, 'platform/challenge/test-chall/challenge.yaml', read(repo, 'platform/challenge/test-chall/challenge.yaml').replace('number: 1', 'number: 7'))
    write(repo, 'platform/challenge/door/src/app.py', 'from flask import Flask\napp = Flask("door")\n')
    git(repo, ['add', 'platform/challenge/door/src/app.py'])
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), head)
    expect(read(repo, 'platform/challenge/test-chall/challenge.yaml')).toContain('number: 7')
  }, TIMEOUT)

  it('H24: a type change of a brief’s index.md to a link keeps HEAD’s bytes, and is not validated', () => {
    const log = validatorLog()
    const index = 'platform/en/challenge/test-chall/index.md'
    write(repo, 'platform/en/challenge/test-chall/brief.md', read(repo, index))
    unlinkSync(join(repo.dir, index))
    symlinkSync('brief.md', join(repo.dir, index))
    git(repo, ['add', 'platform/en/challenge/test-chall'])
    expect(git(repo, ['diff', '--cached', '--name-status'])).toContain(`T\t${index}`)
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), head)
    const argv = readRecord(log).flatMap((r) => r.argv)
    expect(argv).toContain('platform/en/challenge/test-chall/brief.md')
    expect(argv).not.toContain(index)
  }, TIMEOUT)

  it('H18: with no _redirects in HEAD, the expected one is staged as added, with no W3', () => {
    git(repo, ['rm', '-q', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'remove _redirects'])
    write(repo, 'platform/challenge/door/src/app.py', 'from flask import Flask\napp = Flask("door")\n')
    git(repo, ['add', 'platform/challenge/door/src/app.py'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.files.has('platform/public/other.txt')).toBe(true)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['diff', '--cached', '--name-status', '--', REDIRECTS])).toBe(`A\t${REDIRECTS}\n`)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expectNoW3W4(run)
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('H20, S40 (P = %s): an ignored directory gets no rule, and a page counts only where its own tree lists its slug', (P) => {
    useFixture(P)
    const T = OTHER[P]
    // logs/ is ignored and carries door's number: counting it would make generation refuse.
    write(repo, 'platform/challenge/logs/challenge.yaml', declarationText(2))
    // tmp/ is ignored too; the declaration and the primary brief are force-added, the other brief stays ignored.
    writeChallenge(repo, 'platform/challenge', 'tmp', 6, { briefs: [] })
    writeBrief(repo, P, 'tmp')
    writeBrief(repo, T, 'tmp')
    git(repo, ['add', '-f', 'platform/challenge/tmp', `platform/${P}/challenge/tmp`])
    // In a commit of its own the hook would name the ignored brief (0012 N33); here another challenge changes.
    commitFault()
    stageSrcChange('door')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    const rules = rulesOf(expected)
    // tmp's ignored brief does not count: the other locale's rules open the primary page.
    expect(rules.filter((r) => r.includes('/006 '))).toEqual([
      '/c/006 /challenge/tmp/',
      '/en/c/006 /challenge/tmp/',
      '/zh/c/006 /challenge/tmp/',
      '/zh-TW/c/006 /challenge/tmp/',
    ])
    expect(rules.filter((r) => r.includes('logs'))).toEqual([])
    expect(run.stderr).not.toContain('logs')
    expectNoW3W4(run)
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('S40 (P = %s), with W3 forced: W4 names neither the ignored logs/ nor the ignored translation brief folder', (P) => {
    useFixture(P)
    const T = OTHER[P]
    write(repo, 'platform/challenge/logs/challenge.yaml', declarationText(2))
    writeChallenge(repo, 'platform/challenge', 'tmp', 6, { briefs: [] })
    writeBrief(repo, P, 'tmp')
    writeBrief(repo, T, 'tmp')
    git(repo, ['add', '-f', 'platform/challenge/tmp', `platform/${P}/challenge/tmp`])
    // In a commit of its own the hook would name the ignored brief (0012 N33); here another challenge changes.
    commitFault()
    stageSrcChange('door')
    // An unstaged hand edit of _redirects makes the hook say W3, so W4 is asked to name untracked folders.
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# a hand edit\n`)
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).not.toContain('logs')
    expect(run.stderr).not.toContain(`platform/${T}/challenge/tmp/`)
  }, TIMEOUT)
})

// ─── W3, W4 and the teacher's other work (AC-12, AC-14) ─────────────────────

/** A string matched literally inside a RegExp. */
function escapeRe(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** W4 for one untracked directory. */
function w4(dir: string): RegExp {
  const escaped = escapeRe(dir)
  return new RegExp(`${escaped}[^\\n]*git add|git add[^\\n]*${escaped}`)
}

/** W4's wording for an untracked English directory: left out of the file. */
function w4LeftOut(dir: string): RegExp {
  return new RegExp(`${escapeRe(dir)} is untracked, so _redirects leaves it out\\. To include it, git add it and commit again\\.$`, 'm')
}

/**
 * W4b's wording (S-§4.5) for an untracked brief directory of locale `L` when the primary locale is `P`:
 * the challenge's `L` short links open the `P` page.
 */
function w4Opens(dir: string, L: Locale, P: Locale): RegExp {
  return new RegExp(`${escapeRe(dir)} is untracked, so _redirects does not use it: its challenge's ${LOCALE_ENGLISH_NAMES[L]} short links open the ${LOCALE_ENGLISH_NAMES[P]} page, if there is one\\. To include it, git add it and commit again\\.$`, 'm')
}

const DOOR_APP = 'platform/challenge/door/src/app.py'

function stageDoorChange(): void {
  write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, staged")\n')
  git(repo, ['add', DOOR_APP])
}

/** H07: the outcome, through `git commit` with the given environment (H45 puts `/bin` first on `PATH`). */
function expectH07(env: NodeJS.ProcessEnv): void {
  const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
  write(repo, REDIRECTS, `${head}/c/999  /challenge/hand-made/  302\n`)
  git(repo, ['add', REDIRECTS])
  const expected = expectedRedirects(repo)
  expect(expected).toBe(head)
  const before = snapshot(repo)

  const run = commit(repo, ['-q', '-m', 'hand edit'], env)

  expectO2(run, before, snapshot(repo), expected)
  expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
  expect(rulesOf(expected).some((r) => r.startsWith('/c/999 '))).toBe(false)
  expect(run.stderr).toMatch(W3)
  expect(git(repo, ['rev-parse', 'HEAD^{tree}'])).toBe(git(repo, ['rev-parse', 'HEAD~1^{tree}']))
}

describe('pre-commit.sh: W3, W4 and unstaged work', () => {
  it('H07: only a hand-edited _redirects, through git commit: replaced, W3, and a commit that changes nothing', () => {
    expectH07({})
  }, TIMEOUT)

  it('H11: a hand-edited staged _redirects with a challenge change is replaced, with W3, and unstaged files are kept', () => {
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    write(repo, REDIRECTS, `${head}# a hand edit\n`)
    git(repo, ['add', REDIRECTS])
    stageDoorChange()
    write(repo, 'platform/challenge/test-chall/src/app.py', 'from flask import Flask\napp = Flask("unstaged")\n')
    write(repo, 'platform/public/other.txt', 'other, unstaged\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(expected).not.toContain('# a hand edit')
    expect(run.stderr).toMatch(W3)
  }, TIMEOUT)

  it('H11 boundary: a staged deletion of the _redirects HEAD holds is replaced too, with W3', () => {
    // Open point: an absent version counts as HEAD's only when HEAD has no _redirects.
    git(repo, ['rm', '-q', REDIRECTS])
    stageDoorChange()
    const expected = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
  }, TIMEOUT)

  it('H08, H09: an untracked challenge is left out, and every unstaged and untracked file is byte-identical', () => {
    // Tracked files of every awkward kind, committed first so that they can carry unstaged changes.
    write(repo, 'platform/notes/crlf.txt', 'a\nb\n')
    write(repo, 'platform/notes/data.bin', Buffer.from([0, 1, 2, 3]))
    write(repo, 'platform/notes/a name.txt', 'spaced\n')
    write(repo, 'platform/notes/名稱.txt', '名稱\n')
    write(repo, 'platform/notes/abc.txt', 'left as committed\n')
    git(repo, ['add', 'platform/notes'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'notes'])

    writeChallenge(repo, 'platform/challenge', 'draft', 5)
    stageDoorChange()
    // A file staged as new, then deleted from the working tree.
    write(repo, 'platform/notes/staged-then-deleted.txt', 'staged\n')
    git(repo, ['add', 'platform/notes/staged-then-deleted.txt'])
    unlinkSync(join(repo.dir, 'platform/notes/staged-then-deleted.txt'))
    // Another, whose name read as a glob also matches the tracked `abc.txt`, which has no
    // unstaged change, so nothing but a literal pathspec keeps it in the working tree.
    write(repo, 'platform/notes/a*.txt', 'a glob name\n')
    git(repo, ['add', '--', ':(literal)platform/notes/a*.txt'])
    unlinkSync(join(repo.dir, 'platform/notes/a*.txt'))
    write(repo, 'platform/challenge/test-chall/src/app.py', 'from flask import Flask\napp = Flask("unstaged")\n')
    write(repo, 'platform/public/other.txt', 'other, unstaged\n')
    write(repo, 'platform/notes/crlf.txt', 'a\r\nb\r\nno final newline')
    write(repo, 'platform/notes/data.bin', Buffer.from([0, 255, 0, 254, 10, 13]))
    write(repo, 'platform/notes/a name.txt', 'spaced, unstaged\n')
    write(repo, 'platform/notes/名稱.txt', '名稱，未暫存\n')
    unlinkSync(join(repo.dir, 'platform/challenge/test-chall/src/flag.txt'))
    write(repo, 'platform/notes/untracked 檔.txt', 'untracked under platform/\n')
    // Under the fixture's `* text=auto eol=lf`, git stores both CRLF files with LF.
    write(repo, 'platform/notes/untracked crlf.txt', 'u\r\nv\r\n')
    write(repo, 'untracked-at-root.txt', 'untracked outside platform/\n')
    write(repo, 'README.md', '# Unstaged outside platform/\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.untracked).toContain('?? platform/challenge/draft/challenge.yaml')

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H09: a file the index adds where HEAD has a directory, then deleted from the working tree, stays deleted', () => {
    write(repo, 'platform/notes/x/inner.txt', 'inner\n')
    git(repo, ['add', 'platform/notes'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'a directory'])
    git(repo, ['rm', '-rq', 'platform/notes/x'])
    write(repo, 'platform/notes/x', 'a file where HEAD has a directory\n')
    git(repo, ['add', 'platform/notes/x'])
    unlinkSync(join(repo.dir, 'platform/notes/x'))
    stageDoorChange()
    expect(git(repo, ['cat-file', '-t', 'HEAD:platform/notes/x'])).toBe('tree\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.files.has('platform/notes/x')).toBe(false)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H09 under core.safecrlf true: an unstaged tracked and an untracked CRLF file come back byte-identical', () => {
    // With the setting true, git refuses to store a CRLF file under `eol=lf` unless told otherwise.
    write(repo, 'platform/notes/crlf.txt', 'a\nb\n')
    git(repo, ['add', 'platform/notes'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'notes'])
    git(repo, ['config', 'core.safecrlf', 'true'])
    write(repo, 'platform/notes/crlf.txt', 'a\r\nb, unstaged\r\n')
    write(repo, 'platform/notes/untracked crlf.txt', 'u\r\nv\r\n')
    stageDoorChange()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(read(repo, 'platform/notes/crlf.txt')).toBe('a\r\nb, unstaged\r\n')
    expect(read(repo, 'platform/notes/untracked crlf.txt')).toBe('u\r\nv\r\n')
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expectNoW3W4(run)
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('H10, S47 (P = %s): an unstaged _redirects holding an untracked challenge’s rule is replaced (D3), with W3 and W4a for the declaration and primary brief folders and W4b for the translation', (P) => {
    useFixture(P)
    const T = OTHER[P]
    writeChallenge(repo, 'platform/challenge', 'draft', 5, { briefs: [P, T] })
    // An ignored directory, which W4 does not name.
    write(repo, 'platform/challenge/logs/run.log', 'ignored\n')
    // An untracked file directly under the tree is no folder, so W4 does not name it.
    write(repo, 'platform/challenge/stray.md', 'x\n')
    stageDoorChange()
    // As after pnpm dev: generated over the whole working tree, draft included.
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    expect(rulesOf(read(repo, REDIRECTS))).toContain('/c/005 /challenge/draft/')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(P === 'en' ? FIXTURE_RULES : ZH_FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
    for (const dir of ['platform/challenge/draft/', `platform/${P}/challenge/draft/`]) {
      expect(run.stderr).toMatch(w4(dir))
      expect(run.stderr).toMatch(w4LeftOut(dir))
    }
    expect(run.stderr).toMatch(w4(`platform/${T}/challenge/draft/`))
    expect(run.stderr).toMatch(w4Opens(`platform/${T}/challenge/draft/`, T, P))
    expect(run.stderr).not.toMatch(w4LeftOut(`platform/${T}/challenge/draft/`))
    expect(run.stderr).not.toContain('logs')
    expect(run.stderr).not.toContain('stray.md')
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('H10, translation tree (P = %s): an untracked translation brief beside a tracked page is named as re-pointing to the primary page, with W3', (P) => {
    useFixture(P)
    const T = OTHER[P]
    // test-chall's translation brief, never added; door's stays tracked, so git names the directory
    // rather than the whole translation tree.
    writeBrief(repo, T, 'test-chall')
    stageDoorChange()
    // A version of the teacher's own, so that W3, and with it W4, is printed.
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}/c/999  /challenge/hand-edit/  302\n`)
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(P === 'en' ? FIXTURE_RULES : ZH_FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).toMatch(w4(`platform/${T}/challenge/test-chall/`))
    expect(run.stderr).toMatch(w4Opens(`platform/${T}/challenge/test-chall/`, T, P))
    expect(run.stderr).not.toMatch(w4LeftOut(`platform/${T}/challenge/test-chall/`))
  }, TIMEOUT)

  it('H19: a staged hunk with an overlapping unstaged change comes back with its unstaged bytes', () => {
    write(repo, DOOR_APP, 'line 1\nline 2\nline 3\n')
    git(repo, ['add', DOOR_APP])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'lines'])
    write(repo, DOOR_APP, 'line 1\nline 2, staged\nline 3\n')
    git(repo, ['add', DOOR_APP])
    write(repo, DOOR_APP, 'line 1\nline 2, unstaged\nline 3\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(read(repo, DOOR_APP)).toBe('line 1\nline 2, unstaged\nline 3\n')
    expect(git(repo, ['show', `:${DOOR_APP}`])).toBe('line 1\nline 2, staged\nline 3\n')
  }, TIMEOUT)

  it('H13, S48: a brief whose frontmatter carries `number` ends in O3 with the validator’s message, no number-locales text, and no --staged call', () => {
    const generator = generatorLog()
    write(repo, 'platform/zh-TW/challenge/test-chall/index.md', ['---', 'title: "test-chall"', 'layout: challenge', 'number: 9', '---', '', 'content', ''].join('\n'))
    git(repo, ['add', 'platform/zh-TW/challenge/test-chall/index.md'])
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# a hand edit\n`)
    write(repo, 'platform/public/other.txt', 'other, unstaged\n')
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain('platform/zh-TW/challenge/test-chall/index.md carries key(s) number that a brief may not carry')
    expect(run.stderr).not.toContain('carries different numbers across locale trees')
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged'))).toEqual([])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

// ─── A wholly untracked translation folder (S50 clause 1, T-0058 item 2) ────

/** The lines of stderr that name an untracked folder (W4). */
function w4Lines(stderr: string): string[] {
  return stderr.split('\n').filter((l) => l.includes(' is untracked, '))
}

/** Force W3, so that the hook prints W4 as well. */
function forceW3(): void {
  write(repo, REDIRECTS, `${read(repo, REDIRECTS)}/c/999  /challenge/hand-edit/  302\n`)
}

/** `P`'s expected rules after door's translation brief left the index and test-chall's is untracked. */
const rulesAfterUntracking = (P: Locale): string[] =>
  P === 'en'
    ? [...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES]
    : [...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES]

/** Take door's translation brief out of the index (it stays on disk): nothing under `platform/<T>/` is tracked. */
function untrackTranslation(P: Locale): void {
  useFixture(P)
  git(repo, ['rm', '-rq', '--cached', `platform/${OTHER[P]}/challenge/door`])
  expect(git(repo, ['ls-files', '--', `platform/${OTHER[P]}/`])).toBe('')
}

/**
 * W4b for each brief under a wholly untracked locale folder, W3 forced (S50 clause 1, T-0058 item 2): the
 * expansion of the folder's brief tree, under `bash` (H45 sets `/bin/bash`).
 */
function expectWholeUntrackedLocale(P: Locale, bash = 'bash'): void {
  const T = OTHER[P]
  untrackTranslation(P)
  writeBrief(repo, T, 'test-chall')
  // None of these is a brief, so none is named (D127): pages, a folder without index.md, an ignored folder.
  write(repo, `platform/${T}/index.md`, '# home\n')
  write(repo, `platform/${T}/guide/a.md`, '# a\n')
  write(repo, `platform/${T}/challenge/t/diagram.png`, 'png\n')
  write(repo, `platform/${T}/challenge/tmp/index.md`, '# ignored\n')
  stageDoorChange()
  forceW3()
  const expected = expectedRedirects(repo)
  const before = snapshot(repo)

  const run = runHook(repo, {}, bash)

  expectO2(run, before, snapshot(repo), expected)
  expect(rulesOf(expected)).toEqual(rulesAfterUntracking(P))
  expect(run.stderr).toMatch(W3)
  for (const slug of ['door', 'test-chall']) {
    const dir = `platform/${T}/challenge/${slug}/`
    expect(run.stderr.split('\n').filter((l) => l === w4bLine(dir, T, P)), dir).toHaveLength(1)
  }
  // Exactly these two lines name a folder: not the tree, the locale folder, `t/` or `tmp/`.
  expect(w4Lines(run.stderr)).toHaveLength(2)
  for (const name of [`platform/${T}/challenge/ `, `platform/${T}/ `, 'challenge/t/', 'challenge/tmp/', 'guide', 'index.md']) {
    expect(run.stderr, name).not.toContain(name)
  }
  expect(run.stderr).not.toMatch(/undefined|function|=>/)
}

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: a whole untracked locale folder (S50, T-0058 item 2; P = %s)', (P) => {
  const T = OTHER[P]

  it(`W4 names each untracked brief under a wholly untracked locale folder (P = ${P})`, () => {
    expectWholeUntrackedLocale(P)
  }, TIMEOUT)

  // Skipped on Windows: creating a symbolic link there needs a privilege a test run does not have.
  it.skipIf(process.platform === 'win32')(`W4 does not name a folder whose index.md is a symbolic link (P = ${P}; skipped on Windows, where a symbolic link needs a privilege)`, () => {
    untrackTranslation(P)
    writeBrief(repo, T, 'test-chall')
    mkdirSync(join(repo.dir, `platform/${T}/challenge/sym`), { recursive: true })
    symlinkSync(join(repo.dir, `platform/${T}/challenge/door/index.md`), join(repo.dir, `platform/${T}/challenge/sym/index.md`))
    stageDoorChange()
    forceW3()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(w4Lines(run.stderr)).toHaveLength(2)
    expect(run.stderr).not.toContain('challenge/sym/')
  }, TIMEOUT)

  it(`the same setup without the hand edit prints no W3 and no W4 (P = ${P})`, () => {
    untrackTranslation(P)
    writeBrief(repo, T, 'test-chall')
    stageDoorChange()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(rulesOf(expected)).toEqual(rulesAfterUntracking(P))
    expectO2(run, before, snapshot(repo), expected)
    expectNoW3W4(run)
  }, TIMEOUT)
})

// ─── Names with control characters in W4 (S50 clause 2, T-0058 item 3, TB-S4) ───

/** A folder name as the hook prints it (S50-q1): D140's escape without its two quotes. Test-local, so the production helper is not the oracle. */
const escapedName = (name: string): string => (jsonStringifyEscaped(name) as string).slice(1, -1)

/** W4a's line for an untracked declaration folder or primary brief folder, as the hook prints it. */
const w4aLine = (dir: string): string =>
  `[pre-commit] ${dir} is untracked, so _redirects leaves it out. To include it, git add it and commit again.`

/** W4b's line (S-§4.5) for an untracked brief folder of locale `L` when the primary locale is `P`. */
const w4bLine = (dir: string, L: Locale, P: Locale): string =>
  `[pre-commit] ${dir} is untracked, so _redirects does not use it: its challenge's ${LOCALE_ENGLISH_NAMES[L]} short links open the ${LOCALE_ENGLISH_NAMES[P]} page, if there is one. To include it, git add it and commit again.`

/** No control character in stderr but the line feeds that end its lines (TB-S4). */
const CONTROL_CHARACTERS = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/

/** Create `dir/<file>` in the repository; true when the filesystem refused the name. */
function refusedByFilesystem(dir: string, file: string): boolean {
  try {
    write(repo, `${dir}/${file}`, file === 'index.md' ? '---\ntitle: "x"\nlayout: challenge\n---\n\nx\n' : 'x\n')
    return false
  } catch {
    return true
  }
}

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: W4 names with control characters are escaped (S50, TB-S4; P = %s)', (P) => {
  const T = OTHER[P]

  it(`a directory name with control characters is printed escaped (P = ${P})`, (ctx) => {
    useFixture(P)
    const esc = `platform/${T}/challenge/a\u001b[31mb`
    const lf = `platform/${T}/challenge/x\ny`
    const bel = 'platform/challenge/d\u0007e'
    if (refusedByFilesystem(esc, 'index.md') || refusedByFilesystem(lf, 'index.md') || refusedByFilesystem(bel, 'challenge.yaml')) {
      ctx.skip('this filesystem refuses a control character in a folder name')
    }
    stageDoorChange()
    forceW3()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    const stderrLines = run.stderr.split('\n')
    for (const line of [
      w4bLine(`platform/${T}/challenge/a\\u001b[31mb/`, T, P),
      w4bLine(`platform/${T}/challenge/x\\ny/`, T, P),
      w4aLine('platform/challenge/d\\u0007e/'),
    ]) {
      expect(stderrLines.filter((l) => l === line), line).toHaveLength(1)
    }
    expect(w4Lines(run.stderr)).toHaveLength(3)
    // No fragment of the folder whose name holds a line feed.
    expect(run.stderr).not.toContain(`platform/${T}/challenge/x/`)
    expect(run.stderr).not.toMatch(/(^|\n)y\/ is untracked/)
    expect(run.stderr).not.toMatch(CONTROL_CHARACTERS)
  }, TIMEOUT)

  it(`a directory name with control characters inside a wholly untracked locale folder is printed escaped, once each (P = ${P})`, (ctx) => {
    untrackTranslation(P)
    const names = ['a\u001b[31mb', 'x\ny', 't\tu', 'r\rs']
    if (names.some((n) => refusedByFilesystem(`platform/${T}/challenge/${n}`, 'index.md')) || refusedByFilesystem(`platform/${T}/challenge/p\nq`, 'diagram.png')) {
      ctx.skip('this filesystem refuses a control character in a folder name')
    }
    stageDoorChange()
    forceW3()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(P === 'en' ? [...TEST_CHALL_RULES, ...DOOR_RULES_AT_ENGLISH, ...PARAMETERISED_RULES] : [...ZH_TEST_CHALL_RULES, ...ZH_DOOR_RULES_AT_PRIMARY, ...ZH_PARAMETERISED_RULES])
    // One line each, in git's byte order (`git ls-files -z`): a ESC, door, r CR, t TAB, x LF.
    expect(w4Lines(run.stderr)).toEqual(
      ['a\u001b[31mb', 'door', 'r\rs', 't\tu', 'x\ny'].map((n) => w4bLine(`platform/${T}/challenge/${escapedName(n)}/`, T, P)),
    )
    for (const name of [`platform/${T}/challenge/ `, `platform/${T}/ `, 'p\\n', 'q/', `platform/${T}/challenge/x/`, 'platform/' + T + '/challenge/r/']) {
      expect(run.stderr, name).not.toContain(name)
    }
    expect(run.stderr).not.toMatch(/(^|\n)y\/ is untracked/)
    expect(run.stderr).not.toMatch(CONTROL_CHARACTERS)
  }, TIMEOUT)
})

// ─── A cached-only removal (S50 clause 3, T-0058 item 1, D58) ───────────────

/**
 * O5's marks: git's own text and the hook's stash-entry lines, none of which a cached-only removal
 * may print (0007 O5).
 */
const O5_TEXT = ['stash entry', 'git stash apply', 'git restore', 'No valid patches']

/**
 * git's own text is English only under this locale; under any other `No valid patches` is translated and the
 * absence of the English text proves nothing. The runs that look for it set it.
 */
const GIT_ENGLISH = { LC_ALL: 'C' }

/** The stderr lines that lack the hook's own prefix, apart from Node's experimental-feature notice (S50 clause 3: git's `Updated N paths` is not to show). */
function unprefixedLines(stderr: string): string[] {
  return stderr
    .split('\n')
    .filter((l) => l !== '' && !l.startsWith('[pre-commit] ') && !l.includes('ExperimentalWarning') && !l.startsWith('(Use `node --trace-warnings'))
}

/**
 * S50 clause 3: `git rm -r --cached` of door's translation brief is the only staged change; the brief
 * stays on disk, untracked. Both P and under `bash`, which H45 sets to `/bin/bash`.
 */
function expectCachedOnlyRemoval(P: Locale, bash = 'bash'): void {
  const T = OTHER[P]
  useFixture(P)
  const head = rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
  git(repo, ['rm', '-rq', '--cached', `platform/${T}/challenge/door`])
  const expected = expectedRedirects(repo)
  const before = snapshot(repo)
  expect(before.untracked).toContain(`?? platform/${T}/challenge/door/index.md`)

  const run = runHook(repo, GIT_ENGLISH, bash)

  expectO2(run, before, snapshot(repo), expected)
  expect(rulesOf(expected)).toEqual(rulesAfterUntracking(P))
  expect(rulesOf(expected)).toHaveLength(head.length)
  for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  expect(run.stderr).not.toMatch(W3)
  expect(unprefixedLines(run.stderr), 'git printed on the hook\'s stderr').toEqual([])
}

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: a cached-only removal (S50, T-0058 item 1; P = %s)', (P) => {
  const T = OTHER[P]

  it(`git rm -r --cached of the translation brief alone: O2, that locale's rules at the primary page (P = ${P})`, () => {
    expectCachedOnlyRemoval(P)
  }, TIMEOUT)

  it(`git commit after a cached-only removal records the re-targeted _redirects (P = ${P})`, () => {
    useFixture(P)
    git(repo, ['rm', '-rq', '--cached', `platform/${T}/challenge/door`])
    const expected = expectedRedirects(repo)
    const brief = read(repo, `platform/${T}/challenge/door/index.md`)

    const run = commit(repo, ['-q', '-m', 'untrack translation'], GIT_ENGLISH)

    expect(run.status, run.stderr).toBe(0)
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expect(git(repo, ['ls-files', '--', `platform/${T}/`])).toBe('')
    expect(read(repo, `platform/${T}/challenge/door/index.md`)).toBe(brief)
  }, TIMEOUT)

  it(`git rm -r --cached with an unstaged edit and an untracked file beside it: all restored byte-identical (P = ${P})`, () => {
    useFixture(P)
    git(repo, ['rm', '-rq', '--cached', `platform/${T}/challenge/door`])
    write(repo, 'platform/challenge/test-chall/src/app.py', 'from flask import Flask\napp = Flask("test-chall, unstaged")\n')
    write(repo, 'platform/notes/u.txt', 'untracked notes\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(read(repo, 'platform/challenge/test-chall/src/app.py')).toBe('from flask import Flask\napp = Flask("test-chall, unstaged")\n')
    expect(read(repo, 'platform/notes/u.txt')).toBe('untracked notes\n')
    expect(rulesOf(expected)).toEqual(rulesAfterUntracking(P))
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  }, TIMEOUT)

  it(`a cached-only removal of the whole challenge (declaration and both briefs kept on disk): O2, door's four rules gone (P = ${P})`, () => {
    useFixture(P)
    git(repo, ['rm', '-rq', '--cached', 'platform/challenge/door', 'platform/en/challenge/door', 'platform/zh-TW/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo, GIT_ENGLISH)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(P === 'en' ? [...TEST_CHALL_RULES, ...PARAMETERISED_RULES] : [...ZH_TEST_CHALL_RULES, ...ZH_PARAMETERISED_RULES])
    expect(run.stderr).toContain('door (removed)')
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  }, TIMEOUT)

  it(`a cached-only removal of door's primary brief alone is refused with VM10: exit 1, nothing changed, no stash entry left, no O5 text (P = ${P})`, () => {
    useFixture(P)
    git(repo, ['rm', '-q', '--cached', `platform/${P}/challenge/door/index.md`])
    const before = snapshot(repo)

    const run = runHook(repo, GIT_ENGLISH)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`platform/${P}/challenge/door/index.md not found; every challenge has a brief in the primary locale (${P})`)
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

// ─── The same remedy's other states (T-0078 stage 6, F1, F16) ──────────────

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: other states with the working tree under platform/ equal to HEAD (S50 clause 3; P = %s)', (P) => {
  const T = OTHER[P]

  it(`a staged edit whose working-tree content was reverted to HEAD's: O2, the index keeps the edit, the working tree stays as it was (P = ${P})`, () => {
    useFixture(P)
    const head = git(repo, ['show', `HEAD:${DOOR_APP}`])
    stageDoorChange()
    write(repo, DOOR_APP, head)
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(git(repo, ['diff', '--cached', '--name-only', '--', DOOR_APP]).trim()).toBe(DOOR_APP)

    const run = runHook(repo, GIT_ENGLISH)

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['show', `:${DOOR_APP}`])).toContain('door, staged')
    expect(read(repo, DOOR_APP)).toBe(head)
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  }, TIMEOUT)

  it(`a new file git-added, then deleted from the working tree: O2, the index keeps it, the working tree stays without it (P = ${P})`, () => {
    useFixture(P)
    write(repo, 'platform/challenge/door/src/extra.py', 'x = 1\n')
    git(repo, ['add', 'platform/challenge/door/src/extra.py'])
    unlinkSync(join(repo.dir, 'platform/challenge/door/src/extra.py'))
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo, GIT_ENGLISH)

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['show', ':platform/challenge/door/src/extra.py'])).toBe('x = 1\n')
    expect(existsSync(join(repo.dir, 'platform/challenge/door/src/extra.py'))).toBe(false)
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  }, TIMEOUT)

  it(`git commit -a after a cached-only removal of the translation brief records the re-targeted _redirects (P = ${P})`, () => {
    useFixture(P)
    git(repo, ['rm', '-rq', '--cached', `platform/${T}/challenge/door`])
    const expected = expectedRedirects(repo)
    const brief = read(repo, `platform/${T}/challenge/door/index.md`)

    const run = commit(repo, ['-a', '-q', '-m', 'untrack translation'], GIT_ENGLISH)

    expect(run.status, run.stderr).toBe(0)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expect(git(repo, ['ls-files', '--', `platform/${T}/`])).toBe('')
    expect(read(repo, `platform/${T}/challenge/door/index.md`)).toBe(brief)
    for (const text of O5_TEXT) expect(run.stderr, text).not.toContain(text)
  }, TIMEOUT)
})

// ─── Brief faults (D12 moved to Node, D64, D121; AC-15) ─────────────────────

function generatorLog(): string {
  const log = join(repo.base, 'generator.log')
  recordScript(repo, 'generate-redirects.ts', log, false, true)
  return log
}

/** The teacher's other work a refusal must leave alone: two unstaged edits, `_redirects` among them, and an untracked file. */
function addTeacherWork(): void {
  write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# a hand edit\n`)
  write(repo, 'platform/public/other.txt', 'other, unstaged\n')
  write(repo, 'platform/notes/untracked.txt', 'untracked notes\n')
}

/** The article before a locale's English name: `an` before a vowel letter, `a` otherwise (D151). */
const article = (L: Locale): string => (/^[AEIOU]/.test(LOCALE_ENGLISH_NAMES[L]) ? 'an' : 'a')

/** The W6 lines of S-§4.5, each as the hook prints it (without the newline). */
const W6 = {
  a: (L: Locale, slug: string, P: Locale) =>
    `[pre-commit] ✗ platform/${L}/challenge/${slug}/ is ${article(L)} ${LOCALE_ENGLISH_NAMES[L]} brief, but the index holds no ${LOCALE_ENGLISH_NAMES[P]} brief platform/${P}/challenge/${slug}/index.md, the primary locale's, so CI would fail this commit.`,
  b: (slug: string, P: Locale) =>
    `[pre-commit] ✗ platform/challenge/${slug}/challenge.yaml declares a challenge, but the index holds no ${LOCALE_ENGLISH_NAMES[P]} brief platform/${P}/challenge/${slug}/index.md, the primary locale's, so CI would fail this commit.`,
  c: (L: Locale, slug: string) =>
    `[pre-commit] ✗ platform/${L}/challenge/${slug}/ is ${article(L)} ${LOCALE_ENGLISH_NAMES[L]} brief, but the index holds no challenge declaration platform/challenge/${slug}/challenge.yaml, so CI would fail this commit.`,
  d: (path: string) =>
    `[pre-commit] ✗ ${path} is outside the locale folders (PL-E08), so CI would fail this commit; move it as README.en.md describes in "Moving to the locale folders".`,
}

/** W6r's five fragments, in the order S-§4.5 gives them. */
const W6R = [
  'A challenge is platform/challenge/<slug>/ and its briefs under platform/<locale>/challenge/<slug>/',
  'delete, rename or retire them together',
  'move platform/challenge/<slug>/ to .archive/challenge/<slug>/ and delete its briefs in the same commit (git rm -r platform/<locale>/challenge/<slug>/)',
  'If a part exists but is not staged yet, git add it.',
  'Nothing was changed.',
]

/**
 * O4 with W6 for each brief fault the index holds (S44): exit 1; the W6 lines are exactly `lines`
 * (verbatim, in order); W6r's fragments each once, in order; one `--staged` call of the generator,
 * which wrote nothing to stdout; no W5 and no number text.
 */
function expectW6(run: Run, lines: string[], generator: string): void {
  expect(run.status, run.stderr).toBe(1)
  expect(run.stderr.split('\n').filter((l) => l.startsWith('[pre-commit] ✗'))).toEqual(lines)
  let at = -1
  for (const fragment of W6R) {
    const first = run.stderr.indexOf(fragment)
    expect(first, `${fragment}\n${run.stderr}`).toBeGreaterThan(at)
    expect(run.stderr.indexOf(fragment, first + 1), `${fragment} twice`).toBe(-1)
    at = first
  }
  const calls = readRecord(generator).filter((r) => r.argv.includes('--staged'))
  expect(calls).toHaveLength(1)
  expect(calls[0].stdoutBytes).toBe(0)
  expect(run.stderr).not.toContain('held by more than one challenge')
  expect(run.stderr).not.toContain('so no number')
  expect(run.stderr).not.toContain('carries different numbers')
}

/** Commit what is staged with `--no-verify`: a fault that HEAD then holds, as a commit made before the hook existed would. */
function commitFault(): void {
  git(repo, ['commit', '-q', '--no-verify', '-m', 'a fault, bypassing the hook'])
}

/** Stage a change to `slug`'s `src/app.py`, unrelated to the fault: the commit then reaches the brief check. */
function stageSrcChange(slug: string, r: Repo = repo): void {
  const path = `platform/challenge/${slug}/src/app.py`
  write(r, path, `from flask import Flask\napp = Flask("${slug}, unrelated")\n`)
  git(r, ['add', path])
}

interface BriefFault {
  name: string
  /** Stage the fault's change (the caller commits it with `--no-verify`). */
  stage(P: Locale, T: Locale): void
  /** The challenge whose `src/` the unrelated change touches. */
  other: string
  /** The W6 lines, in the order S-§4.5 sorts them. */
  lines(P: Locale, T: Locale): string[]
}

const BRIEF_FAULTS: BriefFault[] = [
  {
    name: 'W6c: door’s declaration moved to .archive/ while both briefs stay (H17)',
    stage: () => git(repo, ['mv', 'platform/challenge/door', '.archive/challenge/door']),
    other: 'test-chall',
    lines: () => [W6.c('en', 'door'), W6.c('zh-TW', 'door')],
  },
  {
    name: 'W6a: door’s primary brief deleted (H21)',
    stage: (P) => git(repo, ['rm', '-rq', `platform/${P}/challenge/door`]),
    other: 'test-chall',
    lines: (P, T) => [W6.a(T, 'door', P)],
  },
  {
    name: 'W6b: untranslated test-chall’s primary brief deleted',
    stage: (P) => git(repo, ['rm', '-rq', `platform/${P}/challenge/test-chall`]),
    other: 'door',
    lines: (P) => [W6.b('test-chall', P)],
  },
  {
    name: 'W6a and W6c: door’s primary brief folder renamed to gate (H22)',
    stage: (P) => git(repo, ['mv', `platform/${P}/challenge/door`, `platform/${P}/challenge/gate`]),
    other: 'test-chall',
    lines: (P, T) => [W6.a(T, 'door', P), W6.c(P, 'gate')],
  },
  {
    name: 'W6a and W6c: door’s translation folder renamed to gate (H41)',
    stage: (P, T) => git(repo, ['mv', `platform/${T}/challenge/door`, `platform/${T}/challenge/gate`]),
    other: 'test-chall',
    lines: (P, T) => [W6.a(T, 'gate', P), W6.c(T, 'gate')],
  },
  {
    name: 'W6d: an old-layout platform/challenge/x/index.md',
    stage: () => {
      write(repo, 'platform/challenge/x/index.md', '---\ntitle: x\n---\n')
      git(repo, ['add', 'platform/challenge/x/index.md'])
    },
    other: 'test-chall',
    lines: () => [W6.d('platform/challenge/x/index.md')],
  },
]

/** S44's first case (W6c), as a function so that H45 runs it under /bin/bash 3.2 too. */
function expectS44First(bash: string): void {
  const generator = generatorLog()
  BRIEF_FAULTS[0].stage('en', 'zh-TW')
  commitFault()
  stageSrcChange('test-chall')
  addTeacherWork()
  const before = snapshot(repo)

  const run = runHook(repo, {}, bash)

  expectW6(run, BRIEF_FAULTS[0].lines('en', 'zh-TW'), generator)
  expectNothingChanged(before, snapshot(repo))
}

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: brief faults the index holds (S44, D121; P = %s)', (P) => {
  const T = OTHER[P]

  it.each(BRIEF_FAULTS)('$name: exit 1, W6 line(s) verbatim, W6r once, nothing changed', (fault) => {
    useFixture(P)
    const generator = generatorLog()
    fault.stage(P, T)
    commitFault()
    stageSrcChange(fault.other)
    addTeacherWork()
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, fault.lines(P, T), generator)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('H17 through git commit -m: refused with W6, no commit is made, and nothing changes', () => {
    useFixture(P)
    const generator = generatorLog()
    BRIEF_FAULTS[0].stage(P, T)
    commitFault()
    stageSrcChange('test-chall')
    addTeacherWork()
    const head = git(repo, ['rev-parse', 'HEAD'])
    const before = snapshot(repo)

    const run = commit(repo, ['-m', 'a change beside the fault'])

    expectW6(run, BRIEF_FAULTS[0].lines(P, T), generator)
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('H21 through git commit -a -m: the unrelated change exists only in the index.lock git hands the hook, which the hook reads; refused with W6, no commit, and nothing changes', () => {
    useFixture(P)
    const generator = generatorLog()
    const validator = validatorLog()
    BRIEF_FAULTS[1].stage(P, T)
    commitFault()
    const path = 'platform/challenge/test-chall/src/app.py'
    write(repo, path, 'from flask import Flask\napp = Flask("lock only")\n')
    addTeacherWork()
    const head = git(repo, ['rev-parse', 'HEAD'])
    const before = snapshot(repo)
    // The change is in the working tree only: .git/index does not hold it.
    expect(git(repo, ['diff', '--cached', '--name-only'])).toBe('')

    const run = commit(repo, ['-a', '-m', 'commit -a beside the fault'])

    expectW6(run, BRIEF_FAULTS[1].lines(P, T), generator)
    // The validator saw the change, so the hook read the lock git handed it.
    expect(readRecord(validator).flatMap((r) => r.argv)).toContain(path)
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: the brief check reads the index only (S45; P = %s)', (P) => {
  const T = OTHER[P]

  it('K-17: a declaration and a primary brief on disk but not in the index back no translation, and two such challenges are each named', () => {
    useFixture(P)
    const generator = generatorLog()
    writeChallenge(repo, 'platform/challenge', 'fresh', 4, { briefs: [P] })
    writeBrief(repo, T, 'fresh')
    writeBrief(repo, T, 'ghost')
    git(repo, ['add', `platform/${T}/challenge/fresh/index.md`, `platform/${T}/challenge/ghost/index.md`])
    commitFault()
    stageSrcChange('test-chall')
    addTeacherWork()
    const before = snapshot(repo)
    expect(before.untracked).toContain('?? platform/challenge/fresh/challenge.yaml')
    expect(before.untracked).toContain(`?? platform/${P}/challenge/fresh/index.md`)

    const run = runHook(repo)

    expectW6(run, [W6.a(T, 'fresh', P), W6.c(T, 'fresh'), W6.a(T, 'ghost', P), W6.c(T, 'ghost')], generator)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('K-17 boundary: ignored directories, which stay on disk through the hook’s stash, neither back a brief nor make a fault', () => {
    useFixture(P)
    const generator = generatorLog()
    // logs/ and tmp/ are ignored. logs' declaration and primary brief stay on disk; its translation is force-added.
    writeChallenge(repo, 'platform/challenge', 'logs', 4, { briefs: [P] })
    writeBrief(repo, T, 'logs')
    git(repo, ['add', '-f', `platform/${T}/challenge/logs/index.md`])
    // An ignored translation with no declaration and no primary brief is not in the index.
    writeBrief(repo, T, 'tmp')
    commitFault()
    stageSrcChange('test-chall')
    addTeacherWork()
    const before = snapshot(repo)
    expect(before.files.has('platform/challenge/logs/challenge.yaml')).toBe(true)

    const run = runHook(repo)

    expectW6(run, [W6.a(T, 'logs', P), W6.c(T, 'logs')], generator)
    expect(run.stderr).not.toContain(`platform/${T}/challenge/tmp/`)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('D12-HEAD: a fault HEAD already holds refuses a commit whose own change creates none', () => {
    useFixture(P)
    git(repo, ['rm', '-rq', 'platform/challenge/door', `platform/${P}/challenge/door`])
    commitFault()
    const generator = generatorLog()
    stageSrcChange('test-chall')
    addTeacherWork()
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [W6.a(T, 'door', P), W6.c(T, 'door')], generator)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('no primary-locale index slug at all: with every primary brief deleted, the faults are still named (an empty list is not expanded under bash 3.2 set -u)', () => {
    useFixture(P)
    const generator = generatorLog()
    git(repo, ['rm', '-rq', `platform/${P}/challenge`])
    commitFault()
    // No challenge has a primary brief left, so a staged src change would be refused by the validator
    // first: the change that triggers the hook is a hand edit of _redirects, which is not validated.
    write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# a staged edit\n`)
    git(repo, ['add', REDIRECTS])
    addTeacherWork()
    const before = snapshot(repo)
    expect(before.index.some((l) => l.includes(`\tplatform/${P}/challenge/`))).toBe(false)

    const run = runHook(repo)

    expectW6(run, [W6.a(T, 'door', P), W6.b('test-chall', P)], generator)
    expect(run.stderr).not.toContain('unbound variable')
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: retiring and un-retiring (S46; P = %s)', (P) => {
  /** The rule lines once door is retired with its briefs: all four of door's rules are gone. */
  const retired = () => (P === 'en' ? [...TEST_CHALL_RULES, ...PARAMETERISED_RULES] : [...ZH_TEST_CHALL_RULES, ...ZH_PARAMETERISED_RULES])

  it('H39: retiring door together with its briefs ends in O2, all four of its rules go, and its number is never given again', () => {
    useFixture(P)
    git(repo, ['mv', 'platform/challenge/door', '.archive/challenge/door'])
    git(repo, ['rm', '-rq', 'platform/en/challenge/door', 'platform/zh-TW/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(retired())
    expectNoW3W4(run)
    expect(run.stderr).not.toContain('challenge/door/')
    // Numbers 1 and 3 are in use and 2 is retired: the next one is 4, never door's 2.
    expect(nextChallengeNumber(repo.dir)).toBe(4)
  }, TIMEOUT)

  it('H39 boundary: briefs removed only from the index stay on disk untracked, are no fault, and all four of door’s rules go', () => {
    useFixture(P)
    git(repo, ['mv', 'platform/challenge/door', '.archive/challenge/door'])
    git(repo, ['rm', '-rq', '--cached', 'platform/en/challenge/door', 'platform/zh-TW/challenge/door'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.untracked).toContain('?? platform/en/challenge/door/index.md')
    expect(before.untracked).toContain('?? platform/zh-TW/challenge/door/index.md')

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(retired())
    expectNoW3W4(run)
    expect(run.stderr).not.toContain('challenge/door/')
    expect(nextChallengeNumber(repo.dir)).toBe(4)
  }, TIMEOUT)

  it('H23: un-retiring old-chall (its declaration folder back, with a primary brief) brings its four rules back', () => {
    useFixture(P)
    const log = validatorLog()
    git(repo, ['mv', '.archive/challenge/old-chall', 'platform/challenge/old-chall'])
    writeBrief(repo, P, 'old-chall')
    git(repo, ['add', `platform/${P}/challenge/old-chall/index.md`])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected).filter((r) => r.includes('/003 '))).toEqual([
      '/c/003 /challenge/old-chall/',
      '/en/c/003 /challenge/old-chall/',
      '/zh/c/003 /challenge/old-chall/',
      '/zh-TW/c/003 /challenge/old-chall/',
    ])
    expect(readRecord(log).flatMap((r) => r.argv)).toContain(`platform/${P}/challenge/old-chall/index.md`)
    expect(readRecord(log).flatMap((r) => r.argv)).toContain('platform/challenge/old-chall/challenge.yaml')
  }, TIMEOUT)
})

// ─── The real validator through the hook (Y90, S48, S73) ─────────────────────

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: briefs reach the real validator (Y90, S73; P = %s)', (P) => {
  const T = OTHER[P]

  it.each([P, T])('Y90: a brief in %s that carries a banned key (difficulty) is refused through git commit with VM6, and nothing changes', (L) => {
    useFixture(P)
    write(repo, `platform/${L}/challenge/door/index.md`, ['---', 'title: "door"', 'layout: challenge', 'difficulty: easy', '---', '', 'content', ''].join('\n'))
    git(repo, ['add', `platform/${L}/challenge/door/index.md`])
    const head = git(repo, ['rev-parse', 'HEAD'])
    const before = snapshot(repo)

    const run = commit(repo, ['-m', 'a brief with a banned key'])

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`platform/${L}/challenge/door/index.md carries key(s) difficulty that a brief may not carry`)
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('S48 (H13): a brief whose frontmatter carries `number` is refused by the validator (R26), with nothing changed and no --staged call', () => {
    useFixture(P)
    const generator = generatorLog()
    write(repo, `platform/${T}/challenge/door/index.md`, ['---', 'title: "door"', 'layout: challenge', 'number: 9', '---', '', 'content', ''].join('\n'))
    git(repo, ['add', `platform/${T}/challenge/door/index.md`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`platform/${T}/challenge/door/index.md carries key(s) number that a brief may not carry`)
    expect(run.stderr).not.toContain('carries different numbers across locale trees')
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged'))).toEqual([])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  /** The refusal is the validator's: no W6 line, and the generator is never called. */
  function expectValidatorRefusal(run: Run, generator: string, line: string, before: Snapshot): void {
    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(line)
    expect(run.stderr).not.toMatch(/\[pre-commit\] ✗ platform\/[^\n]*brief, but the index holds/)
    expect(readRecord(generator)).toEqual([])
    expectNothingChanged(before, snapshot(repo))
  }

  it('S73 (1): deleting door’s primary brief alone is refused with VM10 naming the primary brief', () => {
    useFixture(P)
    const generator = generatorLog()
    git(repo, ['rm', '-q', `platform/${P}/challenge/door/index.md`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectValidatorRefusal(run, generator, `platform/${P}/challenge/door/index.md not found; every challenge has a brief in the primary locale (${P})`, before)
  }, TIMEOUT)

  it('S73 (2): a translation brief of a slug with no challenge.yaml is refused with VM1', () => {
    useFixture(P)
    const generator = generatorLog()
    writeBrief(repo, T, 'ghost')
    git(repo, ['add', `platform/${T}/challenge/ghost/index.md`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectValidatorRefusal(run, generator, 'platform/challenge/ghost/challenge.yaml not found', before)
  }, TIMEOUT)

  it('S73 (3): a brief at platform/challenge/door/index.md is refused with VM13', () => {
    useFixture(P)
    const generator = generatorLog()
    write(repo, 'platform/challenge/door/index.md', '---\ntitle: door\n---\n')
    git(repo, ['add', 'platform/challenge/door/index.md'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectValidatorRefusal(run, generator, 'platform/challenge/door/ holds index.md; a challenge directory holds only src/ and challenge.yaml', before)
  }, TIMEOUT)
})

// ─── range.json: the primary locale is the index's (S41–S43, S74–S79; D67, D114, D122) ──

/** `range.json`'s staged content, as git adds it. */
function stageRange(content: string): void {
  write(repo, 'range.json', content)
  git(repo, ['add', '--', 'range.json'])
}

/** The range.json faults S43 and S76 (c) stage: a content or a staged mode, and the PL line each ends with. */
const RANGE_FAULTS: Array<[string, () => void, string]> = [
  ['PL-E03: not JSON', () => stageRange('{'), 'PL-E03: range.json is not valid JSON.'],
  ['PL-E04: not an object', () => stageRange('[]'), 'PL-E04: range.json does not hold a JSON object.'],
  ['PL-E05: primaryLocale is not a string', () => stageRange('{"primaryLocale":1}'), 'PL-E05: "primaryLocale" in range.json is not a string: 1.'],
  ['PL-E06: primaryLocale is not on the list', () => stageRange('{"primaryLocale":"fr"}'), 'PL-E06: "primaryLocale" in range.json is "fr", which is not on the locale list: en, zh-TW.'],
  [
    'PL-E01: a staged symbolic link (120000)',
    () => {
      rmSync(join(repo.dir, 'range.json'), { force: true })
      symlinkSync('elsewhere.json', join(repo.dir, 'range.json'))
      git(repo, ['add', '--', 'range.json'])
    },
    'PL-E01: range.json is not a regular file',
  ],
  [
    'PL-E01: a staged gitlink (160000)',
    () => git(repo, ['update-index', '--add', '--cacheinfo', `160000,${git(repo, ['rev-parse', 'HEAD']).trim()},range.json`]),
    'PL-E01: range.json is not a regular file',
  ],
]

describe('pre-commit.sh: the primary locale is the index’s (S42, S43, S76)', () => {
  it('S42: an unstaged range.json naming zh-TW does not change the file: it is generated for the index’s P = en', () => {
    write(repo, 'range.json', '{"primaryLocale":"zh-TW"}\n')
    stageDoorChange()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    const rangeBytes = readFileSync(join(repo.dir, 'range.json'))

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    // P = en: no old-address rule, whatever sits under platform/zh-TW/ (D154).
    expect(rulesOf(expected).filter((r) => r.startsWith('/zh-TW/') && !r.startsWith('/zh-TW/c/'))).toEqual([])
    expect(readFileSync(join(repo.dir, 'range.json'))).toEqual(rangeBytes)
  }, TIMEOUT)

  it.each([
    ...RANGE_FAULTS,
    [
      'PL-E02: the index’s range.json cannot be read',
      () => stageRange('{"primaryLocale":"en","upstream":"example/range"}\n'),
      'PL-E02: range.json could not be read (unknown).',
    ],
  ] as Array<[string, () => void, string]>)('S43, %s: exit 1 with that line, and nothing changes (the generator is the one that refuses)', (name, stage, line) => {
    const generator = generatorLog()
    const validator = validatorLog()
    stage()
    const wrapper = name.startsWith('PL-E02') ? gitWrapper(repo, 'show :range.json', 'fail') : null
    const before = snapshot(repo)

    const run = runHook(repo, wrapper?.env ?? {})

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(line)
    if (wrapper) expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged')), run.stderr).toHaveLength(1)
    expect(readRecord(validator)).toEqual([])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('S76 (a): the en fixture with an unstaged range.json naming zh-TW: a new challenge is validated and generated for P = en', () => {
    write(repo, 'range.json', '{"primaryLocale":"zh-TW"}\n')
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    const rangeBytes = readFileSync(join(repo.dir, 'range.json'))

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(run.stderr).not.toContain('not found; every challenge has a brief in the primary locale')
    expect(rulesOf(expected)).toContain('/c/004 /challenge/new-chall/')
    // P = en: no old-address rule, whatever sits under platform/zh-TW/ (D154).
    expect(rulesOf(expected).filter((r) => r.startsWith('/zh-TW/') && !r.startsWith('/zh-TW/c/'))).toEqual([])
    expect(readFileSync(join(repo.dir, 'range.json'))).toEqual(rangeBytes)
  }, TIMEOUT)

  it.each([
    ['an untracked range.json naming en', () => write(repo, 'range.json', '{"primaryLocale":"en"}\n')],
    [
      'a range.json naming en that the index holds without a primaryLocale',
      () => {
        write(repo, 'range.json', '{"upstream":"example/range"}\n')
        git(repo, ['add', '--', 'range.json'])
        git(repo, ['commit', '-q', '--no-verify', '-m', 'range.json without primaryLocale'])
        write(repo, 'range.json', '{"primaryLocale":"en","upstream":"example/range"}\n')
      },
    ],
  ])('S76 (b): the zh-TW fixture with %s in the working tree: an en-only new challenge is refused with VM10 for the zh-TW brief, nothing changes', (_name, prepare) => {
    useFixture('zh-TW')
    prepare()
    const generator = generatorLog()
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4, { briefs: ['en'] })
    stageChallenge('new-chall')
    const before = snapshot(repo)
    const rangeBytes = readFileSync(join(repo.dir, 'range.json'))

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain('platform/zh-TW/challenge/new-chall/index.md not found; every challenge has a brief in the primary locale (zh-TW)')
    expect(run.stderr).not.toMatch(/\[pre-commit\] ✗ platform\/[^\n]*brief, but the index holds/)
    expect(readRecord(generator)).toEqual([])
    expectNothingChanged(before, snapshot(repo))
    expect(readFileSync(join(repo.dir, 'range.json'))).toEqual(rangeBytes)
  }, TIMEOUT)

  it.each([
    ...RANGE_FAULTS,
    [
      'PL-E02: the index’s range.json cannot be read',
      () => stageRange('{"primaryLocale":"en","upstream":"example/range"}\n'),
      'PL-E02: range.json could not be read (unknown).',
    ],
  ] as Array<[string, () => void, string]>)('S76 (c), %s, with a staged challenge path: exit 1 with that line, no --staged call (no W5), nothing changes', (name, stage, line) => {
    const generator = generatorLog()
    stage()
    stageDoorChange()
    const wrapper = name.startsWith('PL-E02') ? gitWrapper(repo, 'show :range.json', 'fail') : null
    const before = snapshot(repo)

    const run = runHook(repo, wrapper?.env ?? {})

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(line)
    if (wrapper) expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged'))).toEqual([])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: changing the primary locale (S41, S74, S77, S78, S79)', () => {
  it('S41: range.json en → zh-TW, once every challenge has a zh-TW brief, regenerates the file for P = zh-TW and ends it with the old-address section', () => {
    writeBrief(repo, 'zh-TW', 'test-chall')
    git(repo, ['add', 'platform/zh-TW/challenge/test-chall/index.md'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'test-chall’s zh-TW brief'])
    stageRange('{"primaryLocale":"zh-TW"}\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    // The fixture's platform/zh-TW/ holds only challenge/, so that folder's rule is the section's last.
    expect(rulesOf(expected).at(-1)).toBe('/zh-TW/challenge/* /challenge/:splat')
    expect(rulesOf(expected)).not.toEqual(FIXTURE_RULES)
  }, TIMEOUT)

  it('S74: range.json en → zh-TW while test-chall has no zh-TW brief is refused with W6a, once W6r, and nothing changes', () => {
    const generator = generatorLog()
    stageRange('{"primaryLocale":"zh-TW"}\n')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [W6.a('en', 'test-chall', 'zh-TW')], generator)
    expect(run.stderr).toContain('platform/zh-TW/challenge/test-chall/index.md')
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('S77: range.json {"primaryLocale":"en"} added on the zh-TW fixture while test-chall has only its zh-TW brief is refused with W6a, once W6r, and nothing changes', () => {
    useFixture('zh-TW')
    const generator = generatorLog()
    stageRange('{"primaryLocale":"en"}\n')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [W6.a('zh-TW', 'test-chall', 'en')], generator)
    expect(run.stderr).toContain('platform/en/challenge/test-chall/index.md')
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('S78 (a): git rm range.json (en → absent → zh-TW) once every challenge has a zh-TW brief regenerates the file for P = zh-TW', () => {
    writeBrief(repo, 'zh-TW', 'test-chall')
    git(repo, ['add', 'platform/zh-TW/challenge/test-chall/index.md'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'test-chall’s zh-TW brief'])
    git(repo, ['rm', '-q', 'range.json'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    // The fixture's platform/zh-TW/ holds only challenge/, so that folder's rule is the section's last.
    expect(rulesOf(expected).at(-1)).toBe('/zh-TW/challenge/* /challenge/:splat')
  }, TIMEOUT)

  it('S78 (b): git rm range.json while test-chall has no zh-TW brief is refused with W6a, once W6r, and nothing changes', () => {
    const generator = generatorLog()
    git(repo, ['rm', '-q', 'range.json'])
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [W6.a('en', 'test-chall', 'zh-TW')], generator)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([
    ['en', '{"primaryLocale":"en","upstream":"example/range"}\n'],
    ['zh-TW', '{"upstream":"example/range"}\n'],
  ] as const)('S79 (P = %s): a range.json change to its upstream key alone commits, regenerating the file to HEAD’s bytes', (P, content) => {
    useFixture(P)
    const generator = generatorLog()
    write(repo, 'range.json', content)
    git(repo, ['add', '--', 'range.json'])
    const head = git(repo, ['rev-parse', 'HEAD']).trim()

    const run = commit(repo, ['-q', '-m', 'upstream only'])

    expect(run.status, run.stderr).toBe(0)
    expect(readRecord(generator).filter((r) => r.argv.includes('--staged'))).toHaveLength(1)
    expect(git(repo, ['diff', '--name-only', head, 'HEAD'])).toBe('range.json\n')
    expect(git(repo, ['diff', head, 'HEAD', '--', REDIRECTS])).toBe('')
    expect(git(repo, ['diff', '--cached', '--', REDIRECTS])).toBe('')
  }, TIMEOUT)
})

// ─── Slug names (S51 hook half; D150) ───────────────────────────────────────

const SLUG_RULE = '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: slug names the generator refuses (S51, D150; P = %s)', (P) => {
  /** Commit a complete challenge `slug` (number `number`) with `--no-verify`: a name HEAD already holds. */
  function commitChallenge(slug: string, number: number): void {
    writeChallenge(repo, 'platform/challenge', slug, number)
    git(repo, ['add', '-A', '--', 'platform/'])
    commitFault()
  }

  it.each(['A B', 'a_b', '-a', 'a-', 'a\nb'])('the name %j is refused with the D150 line, and nothing changes', (name) => {
    useFixture(P)
    commitChallenge(name, 4)
    stageSrcChange('door')
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`redirects: challenge slug ${jsonStringifyEscaped(name)} is outside ${SLUG_RULE}`)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([
    ['005', 5],
    ['1234', 1234],
  ] as const)('the name %s, while that number belongs to another challenge, is refused, and nothing changes', (name, held) => {
    useFixture(P)
    commitChallenge(name, 4)
    commitChallenge('holder', held)
    stageSrcChange('door')
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`redirects: challenge slug ${jsonStringifyEscaped(name)} equals challenge ${name}'s padded number`)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('0012 N7: dist, forced into the index, is refused by validation, and nothing changes', () => {
    useFixture(P)
    writeChallenge(repo, 'platform/challenge', 'dist', 4)
    git(repo, ['add', '-f', '--', 'platform/challenge/dist', `platform/${P}/challenge/dist`])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain('[pre-commit] ✗ dist\n  - name: "dist" is reserved: the site never builds a page from a folder with that name. Rename platform/challenge/dist/')
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([['dist', 'dist/'], ['logs', 'logs/']])('0012 TQ9: %s, taken out of the index while its ignored folder stays, can be committed', (slug, rule) => {
    useFixture(P)
    write(repo, '.gitignore', `${rule}\n`)
    writeChallenge(repo, 'platform/challenge', slug, 4)
    git(repo, ['add', '-f', '--', '.gitignore', 'platform/'])
    commitFault()
    git(repo, ['rm', '-r', '-q', '--cached', '--', `platform/challenge/${slug}`, `platform/${P}/challenge/${slug}`])

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expect(run.stderr).toContain(`[pre-commit] ⊘ ${slug} (removed)`)
    expect(stagedRedirects(repo)).not.toContain(`/challenge/${slug}/`)
    expect(existsSync(join(repo.dir, `platform/challenge/${slug}/challenge.yaml`))).toBe(true)
  }, TIMEOUT)

  it('0012 TQ9: a deleted challenge that leaves an ignored file behind can be committed', () => {
    useFixture(P)
    write(repo, '.gitignore', '__pycache__/\n')
    writeChallenge(repo, 'platform/challenge', 'gone', 4)
    git(repo, ['add', '--', '.gitignore', 'platform/'])
    commitFault()
    write(repo, 'platform/challenge/gone/src/__pycache__/x.pyc', 'x')
    git(repo, ['rm', '-r', '-q', '--', 'platform/challenge/gone', `platform/${P}/challenge/gone`])

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expect(run.stderr).toContain('[pre-commit] ⊘ gone (removed)')
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012 TQ9: a challenge whose two folders became links is not taken for a removed one', () => {
    useFixture(P)
    writeChallenge(repo, 'platform/challenge', 'linked', 4)
    git(repo, ['add', '--', 'platform/'])
    commitFault()
    for (const dir of ['platform/challenge/linked', `platform/${P}/challenge/linked`]) {
      const outside = join(repo.base, dir.replaceAll('/', '-'))
      renameSync(join(repo.dir, dir), outside)
      symlinkSync(outside, join(repo.dir, dir))
      git(repo, ['add', '--', dir])
    }
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`[pre-commit] ✗ linked\n  - git: platform/challenge/linked is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there; platform/${P}/challenge/linked is a symbolic link`)
    expect(run.stderr).not.toContain('(removed)')
  }, TIMEOUT)

  it('0012 N8: dist, ignored and in the working tree only: O2, without it', () => {
    useFixture(P)
    write(repo, '.gitignore', 'dist/\n')
    writeChallenge(repo, 'platform/challenge', 'dist', 4)
    stageSrcChange('door')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), stagedRedirects(repo))
    expect(stagedRedirects(repo)).not.toContain('/challenge/dist/')
    expect(run.stderr).not.toContain('dist')
  }, TIMEOUT)

  it('the name 005 holding number 5 itself is accepted: O2', () => {
    useFixture(P)
    commitChallenge('005', 5)
    stageSrcChange('door')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toContain('/c/005 /challenge/005/')
  }, TIMEOUT)

  it('a bad name that only a brief folder holds (no declaration) is named by W6c first, and the D150 line does not appear (D64)', () => {
    useFixture(P)
    const generator = generatorLog()
    writeBrief(repo, P, 'Bad Name')
    git(repo, ['add', '-A', '--', 'platform/'])
    commitFault()
    stageSrcChange('door')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [W6.c(P, 'Bad Name')], generator)
    expect(run.stderr).not.toContain(`is outside ${SLUG_RULE}`)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

// ─── Names with control characters in W6 (S50 clause 2, TB-S4, TB6) ────────

describe.each(['en', 'zh-TW'] as const)('pre-commit.sh: W6 names with control characters are escaped (S50, TB-S4; P = %s)', (P) => {
  const T = OTHER[P]

  /** The fault is committed with --no-verify and an unrelated change is staged: the hook refuses with `line` alone. */
  function expectEscapedW6(stage: () => void, line: string, generator: string): void {
    stage()
    git(repo, ['add', '-A', '--', 'platform/'])
    commitFault()
    stageSrcChange('door')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectW6(run, [line], generator)
    expect(run.stderr).not.toContain(`is outside ${SLUG_RULE}`)
    expect(run.stderr).not.toMatch(CONTROL_CHARACTERS)
    expectNothingChanged(before, snapshot(repo))
  }

  it(`W6c: a brief folder name with a control character is escaped (P = ${P})`, () => {
    useFixture(P)
    const generator = generatorLog()
    expectEscapedW6(() => writeBrief(repo, P, 'a\u001bb'), W6.c(P, 'a\\u001bb'), generator)
  }, TIMEOUT)

  it(`W6a: a translation brief folder with a control character is escaped, its missing primary path too (P = ${P})`, () => {
    useFixture(P)
    const generator = generatorLog()
    expectEscapedW6(() => {
      writeBrief(repo, T, 'x\ny')
      write(repo, 'platform/challenge/x\ny/challenge.yaml', declarationText(7))
    }, W6.a(T, 'x\\ny', P), generator)
  }, TIMEOUT)

  it(`W6b: a declaration folder with a control character is escaped (P = ${P})`, () => {
    useFixture(P)
    const generator = generatorLog()
    expectEscapedW6(() => write(repo, 'platform/challenge/d\u0007e/challenge.yaml', declarationText(7)), W6.b('d\\u0007e', P), generator)
  }, TIMEOUT)

  it(`W6d: an old-layout path with a control character is escaped (P = ${P})`, () => {
    useFixture(P)
    const generator = generatorLog()
    expectEscapedW6(() => write(repo, 'platform/challenge/c\u001bd/index.md', '---\ntitle: x\n---\n'), W6.d('platform/challenge/c\\u001bd/index.md'), generator)
  }, TIMEOUT)
})

// ─── Commit forms (AC-22) ───────────────────────────────────────────────────

/** W8: the commit-forms refusal. */
function expectW8(run: Run): void {
  expect(run.status).toBe(1)
  expect(run.stderr).toContain('git add')
  expect(run.stderr).toContain('git commit')
  expect(run.stderr).toContain('staging')
}

/**
 * The generator header of a54e917, before this epic, as a literal: a range
 * upgrading into this epic has it in its committed _redirects.
 */
const A54E917_HEADER = `# Cloudflare Pages redirect rules. This file is copied verbatim to the site root
# by VitePress (everything under platform/public/ lands in .vitepress/dist/).
#
# It has no effect under \`pnpm dev\` — the VitePress dev server does not read it.
# Test it with \`pnpm pages:dev\`, which serves the built output through the same
# Pages runtime that production uses.
#
# Syntax: <from> <to> <status>. \`:name\` captures one path segment and is
# substituted on the right. First matching rule wins, so put specific rules
# above general ones. Cloudflare caps this file at 2100 rules.
#
# GENERATED FILE — DO NOT EDIT BY HAND.
# Produced by \`pnpm redirects:generate\` from the challenge tree, and rewritten
# as part of \`pnpm build\`. A hand edit is reverted by the next build and fails
# tests/unit/site/redirects-generated.test.ts in the meantime.`

describe('pre-commit.sh: commit forms', () => {
  it('H31: git commit -a after a create:challenge-like change commits the expected file without the untracked rule, with W3 and W4', () => {
    writeChallenge(repo, 'platform/challenge', 'draft', 4)
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    expect(rulesOf(read(repo, REDIRECTS))).toContain('/c/004 /challenge/draft/')
    const expected = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '-a', '-m', 'commit -a'])

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).toMatch(w4('platform/challenge/draft/'))
  }, TIMEOUT)

  it('H31 with CDPATH exported: git commit -a is still on the hook’s own index', () => {
    // A CDPATH that names `.` makes bash's `cd` print the directory, and one that
    // names a directory holding `.git` sends a relative `cd .git` there.
    mkdirSync(join(repo.base, 'elsewhere/.git'), { recursive: true })
    writeChallenge(repo, 'platform/challenge', 'draft', 4)
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    const expected = git(repo, ['show', `HEAD:${REDIRECTS}`])
    const before = snapshot(repo)

    const run = gitRun(repo, ['commit', '-q', '-a', '-m', 'commit -a'], { CDPATH: `.:${join(repo.base, 'elsewhere')}` })

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
  }, TIMEOUT)

  for (const form of [['--'], ['--only']]) {
    it(`H33: git commit ${form[0]} <path> that triggers is refused with W8, and nothing changes`, () => {
      write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, path commit")\n')
      const head = git(repo, ['rev-parse', 'HEAD'])
      const before = snapshot(repo)

      const run = commit(repo, ['-m', 'path commit', ...form, DOOR_APP])

      expectW8(run)
      expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
      expectNothingChanged(before, snapshot(repo))
    }, TIMEOUT)
  }

  it('H33: git commit -- README.md, which does not trigger, still commits', () => {
    write(repo, 'README.md', '# Path commit\n')
    const head = git(repo, ['rev-parse', 'HEAD'])
    const stash = stashList(repo)

    const run = commit(repo, ['-q', '-m', 'readme', '--', 'README.md'])

    expect(run.status, run.stderr).toBe(0)
    expect(git(repo, ['rev-parse', 'HEAD~1'])).toBe(head)
    expect(git(repo, ['diff', '--name-only', 'HEAD~1', 'HEAD'])).toBe('README.md\n')
    expect(stashList(repo)).toEqual(stash)
  }, TIMEOUT)

  it('H33: a direct run on a copy of the index outside .git refuses when it triggers', () => {
    stageDoorChange()
    const copy = join(repo.base, 'index copy')
    copyFileSync(join(repo.dir, '.git/index'), copy)
    const copyBytes = readFileSync(copy)
    const before = snapshot(repo)

    const run = runHook(repo, { GIT_INDEX_FILE: copy })

    expectW8(run)
    expectNothingChanged(before, snapshot(repo))
    expect(readFileSync(copy)).toEqual(copyBytes)
  }, TIMEOUT)

  it('H33: a direct run with GIT_INDEX_FILE=.git/index (relative) is on the hook’s own index', () => {
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo, { GIT_INDEX_FILE: '.git/index' })

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toContain('/c/004 /challenge/new-chall/')
  }, TIMEOUT)

  it('H44: a range whose committed _redirects has a54e917’s header commits the current generator’s file', () => {
    const current = read(repo, REDIRECTS)
    write(repo, REDIRECTS, A54E917_HEADER + current.slice(current.indexOf('\n\n')))
    git(repo, ['add', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'a range from before 0007'])
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`]).startsWith(A54E917_HEADER)).toBe(true)
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '-m', 'new challenge'])

    expectO2(run, before, snapshot(repo), expected)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expect(rulesOf(expected)).toContain('/c/004 /challenge/new-chall/')
  }, TIMEOUT)
})

// ─── Commit forms through the recording shim (H32, H34–H38) ─────────────────

/**
 * O2 through a commit form, read after the commit in the worktree `r`: status
 * 0; git handed the hook `indexFile` (compared as physical absolute paths),
 * once; `HEAD`'s, the staged and the working tree's `_redirects` are the
 * oracle over the index the shim copied; the index equals that copy apart
 * from `_redirects`; every other working-tree byte, the untracked lines and
 * `git stash list` with ids are as before. Returns the oracle.
 */
function expectCommitO2(run: Run, shim: Shim, r: Repo, before: Snapshot, indexFile: string): string {
  expect(run.status, run.stderr).toBe(0)
  expect(shim.recorded().map((p) => physicalPath(r.dir, p))).toEqual([physicalPath(r.dir, indexFile)])
  const expected = expectedRedirects(r, { GIT_INDEX_FILE: shim.index })
  const handed = lines(git(r, ['ls-files', '--stage'], { GIT_INDEX_FILE: shim.index }))
  const after = snapshot(r)
  expect(git(r, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
  expect(stagedRedirects(r)).toBe(expected)
  expect(after.files.get(REDIRECTS)).toBe(`-:${Buffer.from(expected).toString('base64')}`)
  expect(withoutRedirects(after.index)).toEqual(withoutRedirects(handed))
  expect(withoutPaths(after.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
  expect(after.untracked).toEqual(before.untracked)
  expect(after.stash).toEqual(before.stash)
  return expected
}

/** Unstaged edits to `platform/public/other.txt` and `door/src/app.py`, and an untracked `platform/notes/untracked.txt`, in `r`. */
function addUnstagedWork(r: Repo): void {
  write(r, 'platform/public/other.txt', 'other, unstaged\n')
  write(r, DOOR_APP, 'from flask import Flask\napp = Flask("door, unstaged")\n')
  write(r, 'platform/notes/untracked.txt', 'untracked\n')
}

/** A stub at the validator that records the `git stash list` ids while it runs; `expectHookEntryOnTop` reads them. */
function stashLogOf(r: Repo): string {
  const log = join(r.base, 'validator stash.log')
  recordScript(r, 'challenge-lint-staged.ts', log, true)
  return log
}

/** The validator ran once and saw one new entry (the hook's) on top of the stash, with the ids from `before` behind it in order. */
function expectHookEntryOnTop(stashLog: string, before: Snapshot): void {
  const ids = before.stash.map((l) => l.split(' ')[0])
  const during = readRecord(stashLog)
  expect(during).toHaveLength(1)
  const [top, ...rest] = during[0].stash ?? []
  expect(top).toMatch(/^[0-9a-f]{40}$/)
  expect(ids).not.toContain(top)
  expect(rest).toEqual(ids)
}

/** Commit a stale `_redirects` (door's four rules removed) with `--no-verify`. */
function commitStaleRedirects(): void {
  const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
  const stale = head.split('\n').filter((l) => !l.includes('/challenge/door/') && !l.includes('/zh-TW/challenge/door/')).join('\n')
  expect(rulesOf(stale)).toEqual(FIXTURE_RULES.filter((r) => !r.includes('door')))
  write(repo, REDIRECTS, stale)
  git(repo, ['add', REDIRECTS])
  git(repo, ['commit', '-q', '--no-verify', '-m', 'a stale _redirects'])
}

/**
 * E1's repair step: the generator's own command over the whole working tree
 * (the fixture has no package.json, so `pnpm redirects:generate` runs as
 * `node --experimental-strip-types scripts/generate-redirects.ts`), then
 * `git add` of the file.
 */
function repairRedirects(): void {
  const gen = spawnSync('node', ['--experimental-strip-types', 'scripts/generate-redirects.ts'], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })
  expect(gen.status, gen.stderr).toBe(0)
  git(repo, ['add', REDIRECTS])
}

/**
 * H34: a stale `_redirects` committed with `--no-verify`, repaired as E1
 * says, then `git commit` with the given environment, through the recording
 * shim: O2 on `.git/index`, and no W3, since the staged version already was
 * the expected one (H45 runs it with `/bin` first on `PATH`).
 */
function expectH34(env: NodeJS.ProcessEnv): void {
  commitStaleRedirects()
  repairRedirects()
  const shim = recordingShim(repo)
  const before = snapshot(repo)

  const run = commit(repo, ['-q', '-m', 'repair _redirects'], env)

  const expected = expectCommitO2(run, shim, repo, before, '.git/index')
  expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
  expectNoW3W4(run)
}

describe('pre-commit.sh: commit forms through git commit (AC-22)', () => {
  it('H32: git commit --amend that adds a challenge commits the expected file, with the amended change and unstaged files kept', () => {
    const amended = 'from flask import Flask\napp = Flask("door, amended")\n'
    write(repo, DOOR_APP, amended)
    git(repo, ['add', DOOR_APP])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'door change'])
    const parent = git(repo, ['rev-parse', 'HEAD~1'])
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    addUnstagedWork(repo)
    const stashLog = stashLogOf(repo)
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '--amend', '--no-edit'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index')
    expect(git(repo, ['rev-parse', 'HEAD~1'])).toBe(parent)
    expect(git(repo, ['show', `HEAD:${DOOR_APP}`])).toBe(amended)
    expect(git(repo, ['show', 'HEAD:platform/challenge/new-chall/challenge.yaml'])).toBe(declarationText(4))
    expect(rulesOf(expected)).toEqual(expect.arrayContaining([...FIXTURE_RULES, '/c/004 /challenge/new-chall/']))
    expectHookEntryOnTop(stashLog, before)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H34: a stale committed _redirects, repaired with the generator, git add and git commit, commits the expected file', () => {
    expectH34({})
  }, TIMEOUT)

  it('H34 boundary: an untracked numbered challenge during the repair is left out of the commit’s file, with W3 and W4, and stays untracked', () => {
    commitStaleRedirects()
    writeChallenge(repo, 'platform/challenge', 'draft', 4)
    repairRedirects()
    expect(rulesOf(read(repo, REDIRECTS))).toContain('/c/004 /challenge/draft/')
    const shim = recordingShim(repo)
    const before = snapshot(repo)
    expect(before.untracked).toContain('?? platform/challenge/draft/challenge.yaml')

    const run = commit(repo, ['-q', '-m', 'repair _redirects'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index')
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).toMatch(w4('platform/challenge/draft/'))
  }, TIMEOUT)

  /**
   * H35's fixture: branch `side` adds `alpha` (#4) and `main` adds `beta` (#5),
   * each with its regenerated `_redirects`, committed with `--no-verify`. Then
   * `git merge side` stops with `_redirects` the only unmerged path. Returns
   * the two tips.
   */
  function mergeStoppedOnRedirects(): { main: string; side: string } {
    git(repo, ['switch', '-q', '-c', 'side'])
    writeChallenge(repo, 'platform/challenge', 'alpha', 4)
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    stageChallenge('alpha')
    git(repo, ['add', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'alpha'])
    git(repo, ['switch', '-q', 'main'])
    writeChallenge(repo, 'platform/challenge', 'beta', 5)
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    stageChallenge('beta')
    git(repo, ['add', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'beta'])
    const tips = { main: git(repo, ['rev-parse', 'main']).trim(), side: git(repo, ['rev-parse', 'side']).trim() }

    const merge = gitRun(repo, ['merge', '-q', 'side'])

    expect(merge.status, merge.stderr).toBe(1)
    expect(git(repo, ['diff', '--name-only', '--diff-filter=U'])).toBe(`${REDIRECTS}\n`)
    return tips
  }

  function expectMergeCommit(tips: { main: string; side: string }): void {
    const [, ...parents] = git(repo, ['rev-list', '--parents', '-n1', 'HEAD']).trim().split(' ')
    expect(parents).toEqual([tips.main, tips.side])
    expect(existsSync(join(repo.dir, '.git/MERGE_HEAD'))).toBe(false)
  }

  it('H35: a merge whose _redirects conflict is resolved with the generator and git add, concluded with git commit, commits the expected file', () => {
    const tips = mergeStoppedOnRedirects()
    repairRedirects()
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '--no-edit'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index')
    expectMergeCommit(tips)
    expect(rulesOf(expected)).toEqual(expect.arrayContaining([...FIXTURE_RULES, '/c/004 /challenge/alpha/', '/c/005 /challenge/beta/']))
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H35 boundary: an untracked challenge and an unstaged edit during the resolution; the hook stashes mid-merge, and the merge commit’s file leaves the draft out, with W3 and W4', () => {
    const tips = mergeStoppedOnRedirects()
    writeChallenge(repo, 'platform/challenge', 'draft', 6)
    write(repo, 'platform/public/other.txt', 'other, unstaged\n')
    repairRedirects()
    expect(rulesOf(read(repo, REDIRECTS))).toContain('/c/006 /challenge/draft/')
    const stashLog = stashLogOf(repo)
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '--no-edit'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index')
    expectMergeCommit(tips)
    expect(rulesOf(expected)).toEqual(expect.arrayContaining([...FIXTURE_RULES, '/c/004 /challenge/alpha/', '/c/005 /challenge/beta/']))
    expect(rulesOf(expected).some((r) => r.startsWith('/c/006 '))).toBe(false)
    expectHookEntryOnTop(stashLog, before)
    expect(run.stderr).toMatch(W3)
    expect(run.stderr).toMatch(w4('platform/challenge/draft/'))
  }, TIMEOUT)

  it('H36: git commit -p with its answers piped on stdin commits the expected file, and the unanswered hunks stay unstaged', () => {
    const LONG = 'platform/notes/long.txt'
    const long = Array.from({ length: 20 }, (_, i) => `line ${i + 1}\n`)
    write(repo, LONG, long.join(''))
    git(repo, ['add', LONG])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'long notes'])
    const door = git(repo, ['show', `HEAD:${DOOR_APP}`])
    write(repo, 'platform/challenge/test-chall/challenge.yaml', declarationText(6))
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, not selected")\n')
    const firstOnly = ['line 1, selected\n', ...long.slice(1)]
    write(repo, LONG, [...firstOnly.slice(0, 19), 'line 20, not selected\n'].join(''))
    write(repo, 'platform/notes/untracked.txt', 'untracked\n')
    const stashLog = stashLogOf(repo)
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    // Hunk order: door/src/app.py, test-chall/challenge.yaml, then long.txt's two hunks.
    const run = gitRun(repo, ['commit', '-q', '-p', '-m', 'commit -p'], {}, 'n\ny\ny\nn\n')

    const expected = expectCommitO2(run, shim, repo, before, '.git/index.lock')
    expect(git(repo, ['show', 'HEAD:platform/challenge/test-chall/challenge.yaml'])).toBe(declarationText(6))
    expect(git(repo, ['show', `HEAD:${DOOR_APP}`])).toBe(door)
    expect(git(repo, ['show', `HEAD:${LONG}`])).toBe(firstOnly.join(''))
    expect(git(repo, ['diff', '--name-only', '--', 'platform/'])).toBe(`${DOOR_APP}\n${LONG}\n`)
    expect(rulesOf(expected)).toContain('/c/006 /challenge/test-chall/')
    expect(rulesOf(expected).some((r) => r.startsWith('/c/001 '))).toBe(false)
    expectHookEntryOnTop(stashLog, before)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H37: git commit -i <path> commits the staged challenge and the named file, with the expected file, and the other edit stays unstaged', () => {
    const door = git(repo, ['show', `HEAD:${DOOR_APP}`])
    writeChallenge(repo, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall')
    write(repo, 'platform/challenge/test-chall/challenge.yaml', declarationText(7))
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, not named")\n')
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '-i', 'platform/challenge/test-chall/challenge.yaml', '-m', 'commit -i'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index.lock')
    expect(git(repo, ['show', 'HEAD:platform/challenge/new-chall/challenge.yaml'])).toBe(declarationText(4))
    expect(git(repo, ['show', 'HEAD:platform/challenge/test-chall/challenge.yaml'])).toBe(declarationText(7))
    expect(git(repo, ['show', `HEAD:${DOOR_APP}`])).toBe(door)
    expect(git(repo, ['diff', '--name-only'])).toBe(`${DOOR_APP}\n`)
    expect(rulesOf(expected)).toEqual(expect.arrayContaining(['/c/004 /challenge/new-chall/', '/c/007 /challenge/test-chall/']))
    expect(rulesOf(expected).some((r) => r.startsWith('/c/001 '))).toBe(false)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H37 boundary: git commit -i of a challenge directory removed from the working tree commits its deletion, and its rules go', () => {
    rmSync(join(repo.dir, 'platform/challenge/test-chall'), { recursive: true })
    rmSync(join(repo.dir, 'platform/en/challenge/test-chall'), { recursive: true })
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("door, not named")\n')
    const shim = recordingShim(repo)
    const before = snapshot(repo)

    const run = commit(repo, ['-q', '-i', 'platform/challenge/test-chall', 'platform/en/challenge/test-chall', '-m', 'commit -i'])

    const expected = expectCommitO2(run, shim, repo, before, '.git/index.lock')
    expect(git(repo, ['ls-tree', '-r', '--name-only', 'HEAD', 'platform/challenge/test-chall', 'platform/en/challenge/test-chall'])).toBe('')
    expect(git(repo, ['diff', '--name-only'])).toBe(`${DOOR_APP}\n`)
    expect(rulesOf(expected)).toEqual([...DOOR_RULES, ...PARAMETERISED_RULES])
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H38: git commit in a linked worktree commits the expected file there, its unstaged files are byte-identical, and the shared stash list keeps the teacher’s entry', () => {
    // The main worktree's own work, which the worktree's commit must not touch.
    write(repo, 'platform/public/other.txt', 'other, unstaged in the main worktree\n')
    write(repo, 'platform/notes/main.txt', 'untracked in the main worktree\n')
    const wt = addWorktree(repo)
    const mainTip = git(repo, ['rev-parse', 'main']).trim()
    const mainBefore = snapshot(repo)
    writeChallenge(wt, 'platform/challenge', 'new-chall', 4)
    stageChallenge('new-chall', wt)
    addUnstagedWork(wt)
    const stashLog = stashLogOf(wt)
    const shim = recordingShim(repo)
    const indexFile = git(wt, ['rev-parse', '--git-path', 'index']).trim()
    expect(physicalPath(wt.dir, indexFile)).toBe(join(realpathSync(join(repo.dir, '.git')), 'worktrees/連結-worktree/index'))
    const before = snapshot(wt)
    expect(before.stash).toEqual(mainBefore.stash)
    expect(before.stash.some((l) => l.startsWith(`${repo.preexisting} `))).toBe(true)

    const run = commit(wt, ['-q', '-m', 'in the linked worktree'])

    const expected = expectCommitO2(run, shim, wt, before, indexFile)
    expect(rulesOf(expected)).toContain('/c/004 /challenge/new-chall/')
    expectHookEntryOnTop(stashLog, before)
    expect(git(wt, ['rev-parse', 'wt~1']).trim()).toBe(mainTip)
    expect(git(wt, ['rev-parse', 'wt']).trim()).toBe(git(wt, ['rev-parse', 'HEAD']).trim())
    expect(git(repo, ['rev-parse', 'main']).trim()).toBe(mainTip)
    expectNothingChanged(mainBefore, snapshot(repo))
    expectNoW3W4(run)
  }, TIMEOUT)
})

// ─── The hook's stash (AC-23 constraint, B2) ────────────────────────────────

describe('pre-commit.sh: the hook’s stash entry', () => {
  it('holds the other unstaged files and never _redirects, and is gone after O2 while the teacher’s entry stays', () => {
    const log = join(repo.base, 'generator.log')
    recordScript(repo, 'generate-redirects.ts', log, true)
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    write(repo, REDIRECTS, `${head}# staged edit\n`)
    git(repo, ['add', REDIRECTS])
    write(repo, REDIRECTS, `${head}# unstaged edit\n`)
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("unstaged")\n')
    write(repo, 'platform/public/other.txt', 'other, unstaged\n')
    write(repo, 'platform/en/challenge/draft/index.md', '---\ntitle: draft\n---\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    const ids = before.stash.map((l) => l.split(' ')[0])

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(expected).not.toContain('# staged edit')
    const during = readRecord(log)
    expect(during).toHaveLength(1)
    const added = (during[0].stash ?? []).filter((id) => !ids.includes(id))
    expect(added).toHaveLength(1)
    const [entry] = added
    // The teacher's entry was still there, behind the hook's own.
    expect(during[0].stash).toEqual([entry, ...ids])
    expect(git(repo, ['diff', '--name-only', `${entry}^2`, entry]).split('\n').filter(Boolean).sort())
      .toEqual([DOOR_APP, 'platform/public/other.txt'])
    expect(git(repo, ['ls-tree', '-r', '--name-only', `${entry}^3`]).split('\n').filter(Boolean))
      .toEqual(['platform/en/challenge/draft/index.md'])
    // The entry's index commit holds the staged _redirects, and its working-tree
    // commit the same: the unstaged edit never entered the entry.
    expect(git(repo, ['show', `${entry}:${REDIRECTS}`])).toBe(`${head}# staged edit\n`)
    expect(stashList(repo)).toEqual(before.stash)
    expect(run.stderr).toMatch(W3)
  }, TIMEOUT)
})

describe('pre-commit.sh: pathspec variables in the environment', () => {
  // GIT_LITERAL_PATHSPECS=1 would make ':(exclude)' a literal name, so _redirects
  // would enter the hook's stash and come back over the staged one.
  // GIT_GLOB_PATHSPECS and GIT_ICASE_PATHSPECS conflict with the
  // GIT_LITERAL_PATHSPECS=1 of the hook's removal step, which git then refuses:
  // the file staged as new and deleted from the working tree makes the hook take
  // that step. GIT_NOGLOB_PATHSPECS does not conflict with it, and the hook's
  // pathspecs hold no wildcard, so its case only checks that the outcome is
  // unchanged; the hook unsets it defensively.
  for (const name of ['GIT_LITERAL_PATHSPECS', 'GIT_GLOB_PATHSPECS', 'GIT_NOGLOB_PATHSPECS', 'GIT_ICASE_PATHSPECS']) {
    it(`${name}=1 leaves the outcome unchanged: _redirects stays out of the hook's stash (D3), and a staged-then-deleted file stays deleted`, () => {
      const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
      write(repo, REDIRECTS, `${head}# staged edit\n`)
      git(repo, ['add', REDIRECTS])
      write(repo, REDIRECTS, `${head}# unstaged edit\n`)
      write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("unstaged")\n')
      write(repo, 'platform/en/challenge/draft/index.md', '---\ntitle: draft\n---\n')
      write(repo, 'platform/notes/staged-then-deleted.txt', 'staged\n')
      git(repo, ['add', 'platform/notes/staged-then-deleted.txt'])
      unlinkSync(join(repo.dir, 'platform/notes/staged-then-deleted.txt'))
      const expected = expectedRedirects(repo)
      const before = snapshot(repo)

      const run = runHook(repo, { [name]: '1' })

      expectO2(run, before, snapshot(repo), expected)
      expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
      expect(run.stderr).toMatch(W3)
    }, TIMEOUT)
  }
})

// ─── The restore stays inside platform/ (B2) ────────────────────────────────

describe('pre-commit.sh: links, and files git ignores (0012 N33)', () => {
  // ── 0012 N33: what validation says of links and of files git ignores ───────
  const LINKED = ' is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there'
  const SRC = 'platform/challenge/door/src'
  /** Commit what is staged now without the hook, so that a case stages only its own change. */
  const settle = (): void => { git(repo, ['commit', '-q', '--no-verify', '-m', 'the state before']) }
  function refused(message: string, first: readonly string[] = []): void {
    const before = snapshot(repo)
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`[pre-commit] ✗ door\n${first.map((line) => `  - ${line}\n`).join('')}  - git: ${message}`)
    expectNothingChanged(before, snapshot(repo))
  }

  it('0012: an ignored file that is packed is refused; added with -f, and one that is not packed, go through', () => {
    write(repo, '.gitignore', '.env\n__pycache__/\n')
    write(repo, `${SRC}/.env`, 'x')
    write(repo, `${SRC}/__pycache__/x.pyc`, 'x')
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("staged")\n')
    git(repo, ['add', DOOR_APP, '.gitignore'])
    refused(`git ignores ${SRC}/.env (.gitignore:1: .env). Files git ignores are not in a commit`)
    git(repo, ['add', '-f', `${SRC}/.env`])
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(0)
    expect(run.stderr).toContain('[pre-commit] ✓ door')
  }, TIMEOUT)

  it('0012: an ignored translation is refused', () => {
    write(repo, '.gitignore', 'platform/zh-TW/challenge/test-chall/\n')
    write(repo, 'platform/zh-TW/challenge/test-chall/index.md', '---\ntitle: T\nlayout: challenge\n---\n')
    write(repo, 'platform/challenge/test-chall/src/new.py', 'x = 1\n')
    git(repo, ['add', 'platform/challenge/test-chall/src/new.py', '.gitignore'])
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain('  - git: git ignores platform/zh-TW/challenge/test-chall/index.md (.gitignore:1: platform/zh-TW/challenge/test-chall/)')
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012 TQ10: a tracked source file that becomes a link, and nothing else: refused, naming it', () => {
    write(repo, `${SRC}/notes.txt`, 'mine\n')
    git(repo, ['add', SRC])
    settle()
    unlinkSync(join(repo.dir, SRC, 'notes.txt'))
    symlinkSync(join(repo.base, 'elsewhere'), join(repo.dir, SRC, 'notes.txt'))
    git(repo, ['add', SRC])
    expect(git(repo, ['diff', '--cached', '--name-status'])).toBe(`T\t${SRC}/notes.txt\n`)
    refused(`src/notes.txt${LINKED}`)
    // Together with another change of the same challenge.
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("staged")\n')
    git(repo, ['add', DOOR_APP])
    refused(`src/notes.txt${LINKED}`)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012: challenge.yaml, and src itself, as links in the index: refused, naming them', () => {
    const yaml = 'platform/challenge/door/challenge.yaml'
    renameSync(join(repo.dir, yaml), join(repo.base, 'door.yaml'))
    symlinkSync(join(repo.base, 'door.yaml'), join(repo.dir, yaml))
    git(repo, ['add', yaml])
    refused(`challenge.yaml${LINKED}`)
    git(repo, ['reset', '-q', '--hard'])
    renameSync(join(repo.dir, SRC), join(repo.base, 'door-src'))
    symlinkSync(join(repo.base, 'door-src'), join(repo.dir, SRC))
    git(repo, ['add', '-A', 'platform/challenge/door'])
    // N49: the app, and the flag, which this declaration does not name, say it before git does.
    refused(`src${LINKED}`, [
      'app: app in challenge.yaml goes through a symbolic link: src. Put the file or folder itself there.',
      'flag: flag, which defaults to "flag.txt" when omitted from challenge.yaml, goes through a symbolic link: src. Put the file or folder itself there.',
    ])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012: a link that git ignores stays out of the stash, and is refused', () => {
    write(repo, '.gitignore', 'mine\n')
    symlinkSync(join(repo.base, 'elsewhere'), join(repo.dir, SRC, 'mine'))
    write(repo, DOOR_APP, 'from flask import Flask\napp = Flask("staged")\n')
    git(repo, ['add', DOOR_APP, '.gitignore'])
    refused(`src/mine${LINKED}`)
  }, TIMEOUT)

  // ── TQ11: a challenge's own folder that is a link ──────────────────────────
  /** Put a link in the place of `rel`, whose content moves out of the repository, and stage it. */
  function linkAway(rel: string): void {
    const away = join(repo.base, `away-${rel.replaceAll('/', '-')}`)
    renameSync(join(repo.dir, rel), away)
    symlinkSync(away, join(repo.dir, rel))
  }
  const said = (slug: string, text: string): void => {
    const before = snapshot(repo)
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(1)
    expect(run.stderr).toContain(`[pre-commit] ✗ ${slug}\n  - ${text}`)
    expectNothingChanged(before, snapshot(repo))
  }

  it.skipIf(NO_LINKS)('0012 TQ11: a new challenge, its declaration folder a link, then both folders', () => {
    writeChallenge(repo, 'platform/challenge', 'fresh', 9)
    linkAway('platform/challenge/fresh')
    git(repo, ['add', 'platform/'])
    said('fresh', `git: platform/challenge/fresh${LINKED}`)
    linkAway('platform/en/challenge/fresh')
    git(repo, ['add', '-A', 'platform/'])
    said('fresh', `git: platform/challenge/fresh${LINKED}; platform/en/challenge/fresh${LINKED}`)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012 TQ11: dist, both folders links', () => {
    writeChallenge(repo, 'platform/challenge', 'dist', 9)
    linkAway('platform/challenge/dist')
    linkAway('platform/en/challenge/dist')
    git(repo, ['add', '-f', 'platform/challenge/dist', 'platform/en/challenge/dist'])
    said('dist', 'name: "dist" is reserved: the site never builds')
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012 TQ11: a challenge there is gets one linked translation folder; its target changes; its deletion goes through', () => {
    const folder = 'platform/zh-TW/challenge/test-chall'
    mkdirSync(join(repo.base, 'one'))
    write(repo, `${folder}/index.md`, '---\ntitle: T\nlayout: challenge\n---\n')
    linkAway(folder)
    git(repo, ['add', folder])
    expect(git(repo, ['diff', '--cached', '--name-status'])).toBe(`A\t${folder}\n`)
    said('test-chall', `git: ${folder}${LINKED}`)
    settle()
    unlinkSync(join(repo.dir, folder))
    symlinkSync(join(repo.base, 'one'), join(repo.dir, folder))
    git(repo, ['add', folder])
    expect(git(repo, ['diff', '--cached', '--name-status'])).toBe(`M\t${folder}\n`)
    said('test-chall', `git: ${folder}${LINKED}`)
    git(repo, ['reset', '-q', '--hard'])
    git(repo, ['rm', '-q', folder])
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(0)
  }, TIMEOUT)

  it.skipIf(NO_LINKS || process.platform === 'win32')('0012 TQ11: a FIFO behind the linked folders does not hold the hook up', () => {
    for (const [name, file] of [['decl', 'challenge.yaml'], ['brief', 'index.md']]) {
      mkdirSync(join(repo.base, name))
      expect(spawnSync('mkfifo', [join(repo.base, name, file)]).status).toBe(0)
    }
    symlinkSync(join(repo.base, 'decl'), join(repo.dir, 'platform/challenge/fifo'))
    mkdirSync(join(repo.dir, 'platform/en/challenge'), { recursive: true })
    symlinkSync(join(repo.base, 'brief'), join(repo.dir, 'platform/en/challenge/fifo'))
    git(repo, ['add', 'platform/'])
    const res = spawnSync('bash', ['scripts/pre-commit.sh'], { cwd: repo.dir, env: repo.env, encoding: 'utf8', timeout: 10_000 })
    expect(res.status).toBe(1)
    expect(res.stderr).toContain(`git: platform/challenge/fifo${LINKED}; platform/en/challenge/fifo${LINKED}`)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('0012 TQ11: with core.symlinks false the disk has a regular file; the index still says link', () => {
    writeChallenge(repo, 'platform/challenge', 'plain', 9)
    git(repo, ['add', 'platform/'])
    settle()
    write(repo, 'platform/zh-TW/challenge/plain/index.md', '---\ntitle: T\nlayout: challenge\n---\n')
    linkAway('platform/zh-TW/challenge/plain')
    git(repo, ['add', 'platform/zh-TW/challenge/plain'])
    git(repo, ['config', 'core.symlinks', 'false'])
    unlinkSync(join(repo.dir, 'platform/zh-TW/challenge/plain'))
    git(repo, ['checkout', '--', 'platform/zh-TW/challenge/plain'])
    expect(lstatSync(join(repo.dir, 'platform/zh-TW/challenge/plain')).isFile()).toBe(true)
    said('plain', `git: platform/zh-TW/challenge/plain${LINKED}`)
  }, TIMEOUT)

  it('0012 TQ11, Y88: a file directly under the tree is no challenge', () => {
    write(repo, 'platform/challenge/.gitkeep', '')
    git(repo, ['add', 'platform/challenge/.gitkeep'])
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(0)
    expect(run.stderr).not.toContain('gitkeep')
  }, TIMEOUT)
})

describe('pre-commit.sh: the restore writes nothing outside platform/ (B2)', () => {
  it('S2: newly staged files behind a directory replaced by a link to outside the repository are left alone, and the outside files keep their bytes', () => {
    writeChallenge(repo, 'platform/challenge', 'linked', 4)
    stageChallenge('linked')
    // The teacher moves src/ out of the repository and links it back.
    const src = 'platform/challenge/linked/src'
    const outside = join(repo.base, 'outside src')
    renameSync(join(repo.dir, src), outside)
    symlinkSync(outside, join(repo.dir, src))
    const outsideBefore = readdirSync(outside).sort().map((name) => [name, readFileSync(join(outside, name)).toString('base64')])
    expect(outsideBefore.map(([name]) => name)).toEqual(['app.py', 'flag.txt'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(readdirSync(outside).sort().map((name) => [name, readFileSync(join(outside, name)).toString('base64')])).toEqual(outsideBefore)
    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([
      ...TEST_CHALL_RULES,
      ...DOOR_RULES,
      '/c/004 /challenge/linked/',
      '/en/c/004 /challenge/linked/',
      '/zh/c/004 /challenge/linked/',
      '/zh-TW/c/004 /challenge/linked/',
      ...PARAMETERISED_RULES,
    ])
    expect(run.stderr).toContain(`${src}/app.py`)
    expect(run.stderr).toContain(`${src}/flag.txt`)
    expectNoW3W4(run)
  }, TIMEOUT)
})

// ─── Interruption, git failures and a failed restore (AC-23) ────────────────

const NOTES = 'platform/notes/名 稱.txt'
const BINARY = 'platform/notes/blob.bin'
const UNTRACKED = 'platform/notes/untracked.txt'

/**
 * The teacher's work in the failure cases: a staged challenge change, unstaged
 * edits to other.txt, to a tracked file whose name holds a space and non-ASCII
 * characters and to a tracked binary file, an untracked file, and an unstaged
 * hand edit of `_redirects`. All text is LF. With `overlap`, the staged change
 * is a hunk of door's app.py that its unstaged change overlaps (H19).
 */
function addFailureWork(overlap: boolean): void {
  write(repo, NOTES, 'notes\n')
  write(repo, BINARY, Buffer.from([0, 1, 2, 255, 0, 10, 13]))
  if (overlap) write(repo, DOOR_APP, 'line 1\nline 2\nline 3\n')
  git(repo, ['add', 'platform/notes', DOOR_APP])
  git(repo, ['commit', '-q', '--no-verify', '-m', 'notes'])
  if (overlap) {
    write(repo, DOOR_APP, 'line 1\nline 2, staged\nline 3\n')
    git(repo, ['add', DOOR_APP])
    write(repo, DOOR_APP, 'line 1\nline 2, unstaged\nline 3\n')
  } else {
    stageDoorChange()
  }
  write(repo, 'platform/public/other.txt', 'other, unstaged\n')
  write(repo, NOTES, 'notes, unstaged\n')
  write(repo, BINARY, Buffer.from([0, 1, 2, 255, 0, 10, 13, 7]))
  write(repo, UNTRACKED, 'untracked notes\n')
  write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# a hand edit\n`)
}

/** A failed run: a non-zero code, or termination by the signal sent (git treats both as a failed hook). */
function expectFailed(run: Run | GroupRun, signal?: NodeJS.Signals): void {
  if (run.status === null) {
    expect((run as GroupRun).signal, run.stderr).toBe(signal)
  } else {
    expect(run.status, run.stderr).not.toBe(0)
  }
}

/** O5, exact: a failed run, and index, every byte (`_redirects` included), untracked files and the stash list as before. */
function expectO5(run: Run | GroupRun, before: Snapshot, after: Snapshot, signal?: NodeJS.Signals): void {
  expectFailed(run, signal)
  expectNothingChanged(before, after)
}

function ids(s: Snapshot): string[] {
  return s.stash.map((l) => l.split(' ')[0])
}

describe('pre-commit.sh: interruption (H25)', () => {
  it.each(['SIGINT', 'SIGTERM', 'SIGHUP'] as const)('H25: %s to the hook’s process group while the generator blocks ends in O5, and the overlapping file keeps its unstaged bytes', async (signal) => {
    addFailureWork(true)
    const marks = markerDir(repo)
    const marker = join(marks, 'generator')
    const record = join(marks, 'record.json')
    blockingGenerator(repo, { marker, record })
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK])
    await waitForFile(marker)
    group.kill(signal)
    const run = await group.done()

    expect(run.leftover).toBe(false)
    // The hook ends with 128 + the signal's number, under bash 3.2 as under bash 5.
    expect(run.status, run.stderr).toBe({ SIGHUP: 129, SIGINT: 130, SIGTERM: 143 }[signal])
    // While the stub blocked, the hook had an entry of its own above the teacher's.
    expect(readBlockingRecord(record).stash.slice(1)).toEqual(ids(before))
    expect(readBlockingRecord(record).stash).toHaveLength(ids(before).length + 1)
    expectO5(run, before, snapshot(repo), signal)
    expect(read(repo, DOOR_APP)).toBe('line 1\nline 2, unstaged\nline 3\n')
  }, TIMEOUT)
})

describe('pre-commit.sh: signals while restoring (AC-23 constraint)', () => {
  it('ignores SIGINT, SIGTERM and SIGHUP while it restores, and drops its entry only after the restore completed', async () => {
    addFailureWork(true)
    const marker = join(markerDir(repo), 'generator')
    blockingGenerator(repo, { marker })
    const wrapper = gitWrapper(repo, 'restore --source=', 'block-ignoring', true)
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], wrapper.env)
    await waitForFile(marker)
    group.kill('SIGTERM')
    await waitForFile(wrapper.blocked)
    for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) group.kill(signal)
    wrapper.release()
    const run = await group.done()

    expect(wrapper.matched()).toBe(true)
    expect(run.leftover).toBe(false)
    expectO5(run, before, snapshot(repo), 'SIGTERM')
    expect(read(repo, DOOR_APP)).toBe('line 1\nline 2, unstaged\nline 3\n')
  }, TIMEOUT)
})

describe('pre-commit.sh: interruption before the _redirects git add (H25 boundary)', () => {
  it('SIGINT after the hook wrote _redirects and before its git add ran ends in O5, with _redirects back to its old bytes', async () => {
    addFailureWork(false)
    const wrapper = gitWrapper(repo, `add -- ${REDIRECTS}`, 'block')
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], wrapper.env)
    await waitForFile(wrapper.blocked)
    // The hook has written the expected file by now.
    expect(read(repo, REDIRECTS)).toBe(expectedRedirects(repo))
    group.kill('SIGINT')
    const run = await group.done()

    expect(wrapper.matched()).toBe(true)
    expect(run.leftover).toBe(false)
    expectO5(run, before, snapshot(repo), 'SIGINT')
  }, TIMEOUT)
})

/** The bytes of a blob, as git stores it, or null when `rev` names none. */
function blobBytes(rev: string): Buffer | null {
  const r = spawnSync('git', ['show', rev], { cwd: repo.dir, env: repo.env })
  return r.status === 0 ? r.stdout : null
}

/** The tracked files a stash entry holds (its index commit to its working-tree commit), NUL-separated so names stay unquoted. */
function entryTracked(id: string): string[] {
  return git(repo, ['diff', '-z', '--name-only', `${id}^2`, id]).split('\0').filter(Boolean)
}

/** The untracked files a stash entry holds (its third parent); none when it has no third parent. */
function entryUntracked(id: string): string[] {
  if (gitRun(repo, ['rev-parse', '-q', '--verify', `${id}^3`]).status !== 0) return []
  return git(repo, ['ls-tree', '-r', '-z', '--name-only', `${id}^3`]).split('\0').filter(Boolean)
}

/**
 * W9's first or second form (a failed or partial restore, a missing index):
 * `git stash apply <id>` and the `git restore` commands that put the files
 * back without the index. Returns the printed id.
 */
function expectW9(run: Run | GroupRun): string {
  const m = run.stderr.match(/git stash apply ([0-9a-f]{40})/)
  expect(m, run.stderr).not.toBeNull()
  const id = m![1]
  expect(run.stderr).toContain(`git restore --source=${id} --worktree`)
  return id
}

/**
 * O7: a failed run with W9; the stash list is the one from before plus exactly
 * the printed entry; index and `_redirects` as before; each tracked file the
 * entry holds has the bytes of the entry's index commit, and each untracked
 * file it holds is absent: not yet back. Returns the entry's id.
 */
function expectO7(run: Run | GroupRun, before: Snapshot, after: Snapshot, signal?: NodeJS.Signals): string {
  expectFailed(run, signal)
  const id = expectW9(run)
  expect(ids(after)).toEqual([id, ...ids(before)])
  expect(after.index).toEqual(before.index)
  expect(after.files.get(REDIRECTS)).toBe(before.files.get(REDIRECTS))
  const tracked = entryTracked(id)
  expect(tracked.length).toBeGreaterThan(0)
  for (const path of tracked) expect(readFileSync(join(repo.dir, path))).toEqual(blobBytes(`${id}^2:${path}`))
  const untracked = entryUntracked(id)
  for (const path of untracked) expect(existsSync(join(repo.dir, path))).toBe(false)
  return id
}

/**
 * Run every `git restore` command W9 prints, in the order printed, as a
 * teacher would paste them into a shell, in `cwd` (the top level unless
 * given). Each printed line ends with its command.
 */
function runPrintedRestore(run: Run | GroupRun, cwd = repo.dir): void {
  const commands = [...run.stderr.matchAll(/, run: (git restore .*)$/gm)].map((m) => m[1])
  expect(commands.length, run.stderr).toBeGreaterThan(0)
  for (const command of commands) {
    const r = spawnSync('sh', ['-c', command], { cwd, env: repo.env, encoding: 'utf8' })
    expect(r.status, `${command}\n${r.stderr}`).toBe(0)
  }
}

/** Every file, the untracked list and the index as before the run. */
function expectAllBack(before: Snapshot): void {
  const after = snapshot(repo)
  expect(after.files).toEqual(before.files)
  expect(after.untracked).toEqual(before.untracked)
  expect(after.index).toEqual(before.index)
}

/** After `git stash apply <id>`: everything as before the run. */
function expectApplied(id: string, before: Snapshot): void {
  git(repo, ['stash', 'apply', '--quiet', id])
  expectAllBack(before)
}

describe('pre-commit.sh: a failed restore (H26)', () => {
  it('H26: a generator stub that leaves .git/index.lock makes git add and the restore fail: O7 with W9, and git stash apply of the printed id brings the files back once the lock is gone', () => {
    addFailureWork(false)
    lockingGenerator(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    const lock = join(repo.dir, '.git/index.lock')
    expect(existsSync(lock)).toBe(true)
    const id = expectO7(run, before, snapshot(repo))
    expect(entryTracked(id).sort())
      .toEqual([BINARY, NOTES, 'platform/public/other.txt'].sort())
    expect(entryUntracked(id)).toEqual([UNTRACKED])
    unlinkSync(lock)
    expectApplied(id, before)
  }, TIMEOUT)
})

describe('pre-commit.sh: a git failure before the stash (H46)', () => {
  it('H46: an empty .git/index.lock before a direct run makes the stash push fail: O5 before any change, and the lock keeps its bytes', () => {
    addFailureWork(false)
    const lock = join(repo.dir, '.git/index.lock')
    write(repo, '.git/index.lock', '')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO5(run, before, snapshot(repo))
    expect(readFileSync(lock)).toEqual(Buffer.alloc(0))
    unlinkSync(lock)
  }, TIMEOUT)
})

const REST = `platform/ :(exclude)${REDIRECTS}`
/** The hook's challenge-tree pathspecs, as the generator lists them (D126). */
const TREES = 'platform/challenge/ platform/en/challenge/ platform/zh-TW/challenge/'
/** The hook's stash push, as the git wrapper matches it. */
const PUSH = `-c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m <run> pre-commit: stash unstaged changes -- ${REST}`

describe('pre-commit.sh: a git command that fails where set -e cannot see it (O5)', () => {
  it.each([
    ['the stash push, which saved its entry and then exits 1', PUSH, 'run-then-fail'],
    ['the stash push, which fails before saving anything (the teacher’s entry stays on top of refs/stash)', PUSH, 'fail'],
    ['the untracked-directory listing (W4)', `ls-files -z --others --exclude-standard --directory --no-empty-directory -- ${TREES}`, 'fail'],
    ['the deleted-paths listing', `diff -z --name-only --diff-filter=D -- ${REST}`, 'fail'],
    ['the raw-copy listing of modified files', `diff -z --name-only --diff-filter=MT -- ${REST}`, 'fail'],
    ['the raw-copy listing of untracked files', `ls-files -z --others --exclude-standard -- ${REST}`, 'fail'],
    ['the check for unstaged files under platform/', `diff --quiet -- ${REST}`, 'fail'],
    ['refs/stash read before the push', 'rev-parse -q --verify refs/stash', 'fail'],
    ['the validator’s ACMRD list', `diff --cached --name-only -z --diff-filter=ACMRD -- ${TREES}`, 'fail'],
    ['the validator’s list of type changes', 'diff --cached --name-only -z --diff-filter=T -- platform/challenge/', 'fail'],
    ['the index path read of --staged (the brief check and the index slugs)', 'ls-files -z -- platform/', 'fail'],
    ['the index’s range.json read (D114)', 'ls-files -s -- range.json', 'fail'],
  ] as const)('%s: O5, exact', (_name, args, mode) => {
    addFailureWork(false)
    // A challenge file in the validator's list, so the ACMRD listing has a path to give.
    const wrapper = gitWrapper(repo, args, mode)
    const before = snapshot(repo)

    const run = runHook(repo, wrapper.env)

    expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expectO5(run, before, snapshot(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: a signal while the stash push runs (O5)', () => {
  it('SIGINT to the process group once the push saved its entry, before the hook recorded it: the hook still restores and drops it, O5, exact', async () => {
    addFailureWork(false)
    const wrapper = gitWrapper(repo, PUSH, 'run-then-block')
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], wrapper.env)
    await waitForFile(wrapper.blocked)
    // The push has saved its entry and taken the untracked file out of the working tree.
    expect(stashList(repo)).toHaveLength(before.stash.length + 1)
    expect(existsSync(join(repo.dir, UNTRACKED))).toBe(false)
    group.kill('SIGINT')
    const run = await group.done()

    expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expect(run.leftover).toBe(false)
    expect(run.status, run.stderr).toBe(130)
    expectO5(run, before, snapshot(repo))
  }, TIMEOUT)

  it('SIGTERM to the hook alone just before git runs the push: git completes it, then the hook restores and drops the entry, O5, exact', async () => {
    addFailureWork(false)
    const wrapper = gitWrapper(repo, PUSH, 'block')
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], wrapper.env)
    await waitForFile(wrapper.blocked)
    group.killLeader('SIGTERM')
    wrapper.release()
    const run = await group.done()

    expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expect(run.leftover).toBe(false)
    expect(run.status, run.stderr).toBe(143)
    expectO5(run, before, snapshot(repo))
  }, TIMEOUT)
})

/** The child commands of git's own after which a stash push has changed the index (D16 (b)). */
const PARTWAY = [
  ['apply --index -R', 'its git add has staged the unstaged and untracked files'],
  ['checkout --no-overlay', 'its git apply -R has put the index back to HEAD'],
] as const

/**
 * W9's third form: the files are back, so it gives no command that writes the
 * working tree, only the `git restore --staged` command that puts the index
 * back. Returns the printed id.
 */
function expectW9ForIndex(run: Run | GroupRun): string {
  const m = run.stderr.match(/git restore --staged --source=([0-9a-f]{40})\^2 /)
  expect(m, run.stderr).not.toBeNull()
  const id = m![1]
  expect(run.stderr).toContain(`stash entry ${id}`)
  expect(run.stderr).not.toContain(`git restore --source=${id} --worktree`)
  expect(run.stderr).not.toMatch(/run: git stash apply/)
  return id
}

describe('pre-commit.sh: a stash push that stops after it stored its entry and changed the index (H48: O7, W9)', () => {
  it.each(PARTWAY)('H48: SIGINT while git’s own `git %s` blocks (%s): the hook puts the files back, keeps its entry, and W9’s printed command puts the index back', async (child) => {
    addFailureWork(false)
    const blocker = gitChildBlocker(repo, child)
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], blocker.env)
    await waitForFile(blocker.blocked)
    // git stored the entry before it changed the index.
    expect(stashList(repo)).toHaveLength(before.stash.length + 1)
    expect(snapshot(repo).index).not.toEqual(before.index)
    group.kill('SIGINT')
    const run = await group.done()

    expect(blocker.matched(), 'blocker never matched').toBe(true)
    expect(run.leftover).toBe(false)
    expect(run.status, run.stderr).toBe(130)
    const id = expectW9ForIndex(run)
    const after = snapshot(repo)
    expect(ids(after)).toEqual([id, ...ids(before)])
    expect(after.files).toEqual(before.files)
    expect(after.index).not.toEqual(before.index)
    // The command's pathspecs start at the top level, so it works in a subdirectory.
    runPrintedRestore(run, join(repo.dir, 'platform/challenge/door'))
    expectAllBack(before)
  }, TIMEOUT)

  it.each(PARTWAY)('H48: git’s own `git %s` fails (%s) in a direct run: the same end without a signal', (child) => {
    addFailureWork(false)
    const blocker = gitChildBlocker(repo, child, 'fail')
    const before = snapshot(repo)

    const run = runHook(repo, blocker.env)

    expect(blocker.matched(), 'blocker never matched').toBe(true)
    expectFailed(run)
    const id = expectW9ForIndex(run)
    const after = snapshot(repo)
    expect(ids(after)).toEqual([id, ...ids(before)])
    expect(after.files).toEqual(before.files)
    expect(after.index).not.toEqual(before.index)
    runPrintedRestore(run)
    expectAllBack(before)
  }, TIMEOUT)
})

describe('pre-commit.sh: a stash push that stops partway under git commit -a (H49)', () => {
  it.each(PARTWAY)('H49: git’s own `git %s` fails (%s) during a git commit -a: git discards the index.lock the push changed, so the hook drops its entry once the files are back and prints no W9: O5, exact, and no commit', (child) => {
    addFailureWork(false)
    const blocker = gitChildBlocker(repo, child, 'fail')
    const head = git(repo, ['rev-parse', 'HEAD'])
    const before = snapshot(repo)

    const run = commit(repo, ['-a', '-q', '-m', 'stopped partway'], blocker.env)

    expect(blocker.matched(), 'blocker never matched').toBe(true)
    expect(run.stderr).not.toContain('git restore --staged')
    expect(run.stderr).not.toContain('git stash apply')
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
    expect(existsSync(join(repo.dir, '.git/index.lock'))).toBe(false)
    expectO5(run, before, snapshot(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: a restore that stops partway (H50)', () => {
  const LOCKED_DIR = 'platform/notes/唯讀 dir'
  const LOCKED = `${LOCKED_DIR}/草稿.txt`

  // root may remove a file from a directory it cannot write, so the case needs another user.
  it.skipIf(process.getuid?.() === 0)('H50: an untracked file in a directory without write permission: the push cannot remove it and the restore cannot overwrite it, so the restore stops partway; O7 with W9, and once the directory is writable again W9’s printed git restore commands put every file back, where git stash apply refuses', () => {
    addFailureWork(false)
    write(repo, LOCKED, 'draft\n')
    const dir = join(repo.dir, LOCKED_DIR)
    chmodSync(dir, 0o555)
    try {
      const before = snapshot(repo)

      const run = runHook(repo)

      expectFailed(run)
      const id = expectW9(run)
      // The push completed, so W9 is its first form, with no command for the index.
      expect(run.stderr).not.toContain('git restore --staged')
      const after = snapshot(repo)
      expect(ids(after)).toEqual([id, ...ids(before)])
      // Partly back: every tracked edit came back before the untracked file failed.
      const tracked = entryTracked(id)
      expect(tracked.sort()).toEqual([BINARY, NOTES, 'platform/public/other.txt'].sort())
      for (const path of tracked) expect(after.files.get(path), path).toBe(before.files.get(path))
      // The push could not remove the untracked file, and the entry holds it too.
      expect(existsSync(join(repo.dir, LOCKED))).toBe(true)
      expect(entryUntracked(id)).toContain(LOCKED)
      // The push completed, so the index is as before, but for the _redirects the hook staged.
      expect(withoutRedirects(after.index)).toEqual(withoutRedirects(before.index))
      chmodSync(dir, 0o755)
      // Files already back make git stash apply refuse.
      expect(gitRun(repo, ['stash', 'apply', '--quiet', id]).status).not.toBe(0)
      runPrintedRestore(run)
      const back = snapshot(repo)
      // _redirects was staged before the restore failed: as O5 allows, it holds the expected content.
      expect(withoutPaths(back.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
      expect(back.untracked).toEqual(before.untracked)
      expect(withoutRedirects(back.index)).toEqual(withoutRedirects(before.index))
      expect(read(repo, REDIRECTS)).toBe(stagedRedirects(repo))
    } finally {
      chmodSync(dir, 0o755)
    }
  }, TIMEOUT)

  it.skipIf(process.getuid?.() === 0)('H51: a tracked file with an unstaged change and an untracked file in a directory without write permission: the push’s git add stages both, its git apply -R cannot rewrite the tracked file, so it stops partway with the index changed, and the restore then fails on the untracked file; O7 with W9’s first form and the git restore --staged command, and once the directory is writable W9’s printed commands, run in order, put every file and the index back', () => {
    const LOCKED_TRACKED = `${LOCKED_DIR}/表.txt`
    // Committed with the notes by addFailureWork.
    write(repo, LOCKED_TRACKED, 'table\n')
    addFailureWork(false)
    write(repo, LOCKED_TRACKED, 'table, unstaged\n')
    write(repo, LOCKED, 'draft\n')
    const dir = join(repo.dir, LOCKED_DIR)
    chmodSync(dir, 0o555)
    try {
      const before = snapshot(repo)

      const run = runHook(repo)

      expectFailed(run)
      const id = expectW9(run)
      expect(run.stderr).toContain(`git restore --staged --source=${id}^2`)
      const after = snapshot(repo)
      expect(ids(after)).toEqual([id, ...ids(before)])
      // The push's git add staged the unstaged change and the untracked files.
      expect(after.index).not.toEqual(before.index)
      chmodSync(dir, 0o755)
      runPrintedRestore(run)
      expectAllBack(before)
    } finally {
      chmodSync(dir, 0o755)
    }
  }, TIMEOUT)
})

describe('pre-commit.sh: the index goes missing during the restore (AC-23 constraint, H52)', () => {
  it('H52: on index.lock, when the lock is gone by the time the restore runs, as after git removed it on a SIGINT to an interrupted git commit -p, the hook keeps its entry and prints W9 for a missing index instead of dropping the entry, and W9’s printed commands put every file back', () => {
    addFailureWork(false)
    const lock = join(repo.dir, '.git/index.lock')
    copyFileSync(join(repo.dir, '.git/index'), lock)
    // git removes the lock just as the hook's restore starts: after the hook checked for it.
    const wrapper = gitWrapper(repo, 'restore --source=', 'remove-index-then-run', true)
    const before = snapshot(repo)

    const run = runHook(repo, { ...wrapper.env, GIT_INDEX_FILE: lock })

    expect(wrapper.matched(), 'wrapper never matched').toBe(true)
    expect(existsSync(lock)).toBe(false)
    expectFailed(run)
    expect(run.stderr).toContain('the index this commit ran on is gone')
    const id = expectW9(run)
    const after = snapshot(repo)
    expect(ids(after)).toEqual([id, ...ids(before)])
    expect(after.index).toEqual(before.index)
    runPrintedRestore(run)
    const back = snapshot(repo)
    expect(withoutPaths(back.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
    expect(back.untracked).toEqual(before.untracked)
    expect(back.index).toEqual(before.index)
    // The hook staged _redirects in the lock that is gone: as O5 allows on
    // index.lock, the working tree holds the expected content, .git/index the old one.
    expect(read(repo, REDIRECTS)).toBe(expectedRedirects(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: never restores into a missing index (AC-23 constraint, H47)', () => {
  it.each([
    ['git stash apply', null],
    ['the git restore commands W9 prints, run at the top level', ''],
    ['the git restore commands W9 prints, run in platform/challenge/door/', 'platform/challenge/door'],
  ] as const)('when the index GIT_INDEX_FILE names is gone at SIGINT, the hook keeps its entry (O7 with W9), writes no index there, and %s brings the files back', async (_remedy, cwd) => {
    addFailureWork(false)
    const lock = join(repo.dir, '.git/index.lock')
    copyFileSync(join(repo.dir, '.git/index'), lock)
    const marker = join(markerDir(repo), 'generator')
    blockingGenerator(repo, { marker, removeIndexFile: true })
    const before = snapshot(repo)

    const group = startGroup(repo, 'bash', [HOOK], { GIT_INDEX_FILE: lock })
    await waitForFile(marker)
    expect(existsSync(lock)).toBe(false)
    group.kill('SIGINT')
    const run = await group.done()

    expect(run.leftover).toBe(false)
    expect(existsSync(lock)).toBe(false)
    const id = expectO7(run, before, snapshot(repo), 'SIGINT')
    expect(entryUntracked(id)).toEqual([UNTRACKED])
    if (cwd === null) {
      expectApplied(id, before)
    } else {
      // The entry holds tracked changes the working tree lacks, as after an
      // interrupted `git commit -p`; the printed commands bring them back too,
      // from any directory of the repository.
      runPrintedRestore(run, join(repo.dir, cwd))
      expectAllBack(before)
    }
  }, TIMEOUT)
})

describe('pre-commit.sh: SIGINT to an interrupted git commit -a (H47)', () => {
  it('H47: ends in O5 or O7; HEAD and .git/index as before, no index.lock left, and every earlier byte in the working tree or in the entry W9 names, and W9’s printed commands put every file back', async () => {
    addFailureWork(false)
    const marks = markerDir(repo)
    const marker = join(marks, 'generator')
    const record = join(marks, 'record.json')
    blockingGenerator(repo, { marker, record })
    const head = git(repo, ['rev-parse', 'HEAD'])
    const before = snapshot(repo)

    const group = startGroup(repo, 'git', ['commit', '-a', '-q', '-m', 'interrupted'])
    await waitForFile(marker)
    expect(readBlockingRecord(record).indexFile).toBe(join(repo.dir, '.git/index.lock'))
    group.kill('SIGINT')
    const run = await group.done()

    expect(run.leftover).toBe(false)
    expectFailed(run, 'SIGINT')
    expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
    expect(existsSync(join(repo.dir, '.git/index.lock'))).toBe(false)
    const after = snapshot(repo)
    expect(after.index).toEqual(before.index)
    if (run.stderr.includes('git stash apply')) {
      console.log('H47 took O7')
      const id = expectW9(run)
      expect(ids(after)).toEqual([id, ...ids(before)])
      for (const [path, bytes] of before.files) {
        if (after.files.get(path) === bytes) continue
        const content = bytes.slice(2)
        const inEntry = [`${id}:${path}`, `${id}^3:${path}`].some((rev) => blobBytes(rev)?.toString('base64') === content)
        expect(inEntry, `${path} is neither back nor in ${id}`).toBe(true)
      }
      // W9's remedy for a missing index, run as printed, puts every file back
      // and leaves the index alone.
      runPrintedRestore(run)
      expectAllBack(before)
    } else {
      console.log('H47 took O5')
      expectNothingChanged(before, after)
    }
  }, TIMEOUT)
})

// ─── A first commit (H27, H28) ──────────────────────────────────────────────

/** W7: the hook, O6. */
function expectW7(run: Run): void {
  expect(run.stderr).toContain('first commit')
  expect(run.stderr).toContain('git add')
}

function expectNoHead(): void {
  expect(gitRun(repo, ['rev-parse', '-q', '--verify', 'HEAD']).status).not.toBe(0)
}

describe('pre-commit.sh: a first commit (H27, H28)', () => {
  let first: Fixture

  beforeAll(() => {
    first = buildFirstCommitFixture()
  }, TIMEOUT)

  afterAll(() => {
    if (first) removeRepo(first)
  })

  beforeEach(() => {
    removeRepo(repo)
    repo = cloneFixture(first)
  })

  const unstaged = {
    'an unstaged edit to a staged file under platform/': () => write(repo, 'platform/public/other.txt', 'other, unstaged\n'),
    'an untracked file under platform/': () => write(repo, UNTRACKED, 'untracked notes\n'),
  }

  for (const [name, addWork] of Object.entries(unstaged)) {
    it(`H27: with no HEAD and ${name}, a direct run ends in O6 with W7, before the validator or the generator runs`, () => {
      git(repo, ['add', '.'])
      addWork()
      const validator = validatorLog()
      const generator = generatorLog()
      const before = snapshot(repo)
      expect(before.stash).toEqual([])

      const run = runHook(repo)

      expect(run.status, run.stderr).toBe(1)
      expectW7(run)
      expectNothingChanged(before, snapshot(repo))
      expectNoHead()
      expect(readRecord(validator)).toEqual([])
      expect(readRecord(generator)).toEqual([])
    }, TIMEOUT)

    it(`H27: with no HEAD and ${name}, git commit -m is refused with W7 and makes no commit`, () => {
      git(repo, ['add', '.'])
      addWork()
      const before = snapshot(repo)

      const run = commit(repo, ['-m', 'first'])

      expect(run.status).toBe(1)
      expectW7(run)
      expectNothingChanged(before, snapshot(repo))
      expectNoHead()
    }, TIMEOUT)
  }

  it('H28: with no HEAD and everything under platform/ staged, a direct run ends in O2: the expected _redirects staged as added, with no W3', () => {
    git(repo, ['add', '.'])
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual([...TEST_CHALL_RULES, ...PARAMETERISED_RULES])
    expect(git(repo, ['diff', '--cached', '--name-status', '--', REDIRECTS])).toBe(`A\t${REDIRECTS}\n`)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H28: through git commit -m, the root commit’s tree holds the expected _redirects', () => {
    git(repo, ['add', '.'])
    const expected = expectedRedirects(repo)

    const run = commit(repo, ['-q', '-m', 'first'])

    expect(run.status, run.stderr).toBe(0)
    expect(gitRun(repo, ['rev-parse', '-q', '--verify', 'HEAD^']).status).not.toBe(0)
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expected)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H28 boundary: an untracked file outside platform/ still gives O2, and stays byte-identical and untracked', () => {
    git(repo, ['add', '.'])
    write(repo, 'notes outside.txt', 'outside platform\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.untracked).toEqual(['?? "notes outside.txt"'])

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expectNoW3W4(run)
  }, TIMEOUT)

  it('H28 boundary: when only an unstaged _redirects differs, the hook needs no stash: O2, the working tree’s file replaced (D3), with W3', () => {
    git(repo, ['add', '.'])
    write(repo, REDIRECTS, '# a hand-made file\n')
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    expect(before.untracked).toEqual([`?? ${REDIRECTS}`])

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expect(stagedRedirects(repo)).toBe(expected)
    const after = snapshot(repo)
    expect(withoutPaths(after.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
    expect(read(repo, REDIRECTS)).toBe(expected)
    expect(after.untracked).toEqual([])
    expect(after.stash).toEqual([])
    expect(run.stderr).toMatch(W3)
  }, TIMEOUT)
})

describe('pre-commit.sh: a run with nothing to stash (H42)', () => {
  it('H42: only _redirects staged with a hand edit and unstaged with another: O2 with W3, no entry of the hook’s own, and the teacher’s entry neither applied nor dropped', () => {
    const log = join(repo.base, 'generator.log')
    recordScript(repo, 'generate-redirects.ts', log, true)
    const head = git(repo, ['show', `HEAD:${REDIRECTS}`])
    write(repo, REDIRECTS, `${head}# staged edit\n`)
    git(repo, ['add', REDIRECTS])
    write(repo, REDIRECTS, `${head}# unstaged edit\n`)
    const expected = expectedRedirects(repo)
    expect(expected).toBe(head)
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(expected)).toEqual(FIXTURE_RULES)
    expect(run.stderr).toMatch(W3)
    const during = readRecord(log)
    expect(during).toHaveLength(1)
    expect(during[0].stash).toEqual(ids(before))
    expect(read(repo, 'platform/public/other.txt')).toBe('other\n')
    expect(read(repo, REDIRECTS)).not.toContain('# stashed by the teacher')
  }, TIMEOUT)
})

// ─── macOS's /bin/bash 3.2 (H45) ────────────────────────────────────────────

const BASH_3 = spawnSync('/bin/bash', ['-c', 'echo ${BASH_VERSINFO[0]}'], { encoding: 'utf8' }).stdout?.trim() === '3'

describe.skipIf(!BASH_3)('pre-commit.sh: under macOS’s /bin/bash 3.2 (H45)', () => {
  const env = (): NodeJS.ProcessEnv => ({ PATH: `/bin:${repo.env.PATH ?? ''}` })

  function expectBinBash(): void {
    const r = spawnSync('sh', ['-c', 'command -v bash; bash -c \'echo ${BASH_VERSINFO[0]}\''], { env: { ...repo.env, ...env() }, encoding: 'utf8' })
    expect(r.stdout).toBe('/bin/bash\n3\n')
  }

  it('H45: H02 and H14 with /bin/bash running the hook directly give their outcome', () => {
    expectH02H14('/bin/bash')
  }, TIMEOUT)

  it('H45: S44’s first case (a brief fault the index holds) with /bin/bash running the hook directly gives its outcome', () => {
    expectS44First('/bin/bash')
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('H45: a cached-only removal (S50 clause 3; P = %s) with /bin/bash running the hook directly gives its outcome', (P) => {
    expectCachedOnlyRemoval(P, '/bin/bash')
  }, TIMEOUT)

  it.each(['en', 'zh-TW'] as const)('H45: W4b for each brief under a wholly untracked locale folder (S50 clause 1; P = %s) with /bin/bash running the hook directly gives its lines', (P) => {
    expectWholeUntrackedLocale(P, '/bin/bash')
  }, TIMEOUT)

  it('H45: H07 through git commit with /bin first on PATH gives its outcome', () => {
    expectBinBash()
    expectH07(env())
  }, TIMEOUT)

  it('H45: H34 through git commit with /bin first on PATH gives its outcome', () => {
    expectBinBash()
    expectH34(env())
  }, TIMEOUT)
})

// ─── The old-address section is derived from the index (D154) ───────────────

describe('generate-redirects --staged: the old-address section comes from the index (D154)', () => {
  /** A staged page, an untracked folder of pages, and an ignored one (`tmp/`), under the primary folder. */
  function stagePagesAndLeaveOthers(): void {
    write(repo, 'platform/zh-TW/about.md', '# about\n')
    git(repo, ['add', '--', 'platform/zh-TW/about.md'])
    write(repo, 'platform/zh-TW/drafts/x.md', '# untracked\n')
    write(repo, 'platform/zh-TW/tmp/x.md', '# ignored\n')
  }

  it('prints what the index generates: the staged top-level page has a rule, an untracked and an ignored folder have none', () => {
    useFixture('zh-TW')
    stagePagesAndLeaveOthers()
    const expected = expectedRedirects(repo)

    const run = spawnSync(
      process.execPath,
      ['--experimental-strip-types', 'scripts/generate-redirects.ts', '--staged', '--root', repo.dir],
      { cwd: repo.dir, env: repo.env, encoding: 'utf8' },
    )

    expect(run.status, run.stderr).toBe(0)
    const got = rulesOf(run.stdout)
    expect(got).toEqual(rulesOf(expected))
    expect(got).toContain('/zh-TW/about /about')
    expect(got).not.toContain('/zh-TW/drafts/* /drafts/:splat')
    expect(got).not.toContain('/zh-TW/tmp/* /tmp/:splat')
  }, TIMEOUT)

  it('the hook writes the same section: the ignored tmp/ stays on disk and gets no rule', () => {
    useFixture('zh-TW')
    stagePagesAndLeaveOthers()
    // A staged challenge change is what makes the hook run (the trigger of D154 is SR1-5's).
    stageDoorChange()
    const expected = expectedRedirects(repo)
    expect(rulesOf(expected)).toContain('/zh-TW/about /about')
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(rulesOf(stagedRedirects(repo) ?? '')).not.toContain('/zh-TW/tmp/* /tmp/:splat')
    expect(existsSync(join(repo.dir, 'platform/zh-TW/tmp/x.md'))).toBe(true)
  }, TIMEOUT)
})

describe('pre-commit.sh: the primary folder’s top-level entries (D154)', () => {
  const NOTES = 'platform/zh-TW/guide/notes.md'
  const generatorLog = (): string => join(repo.base, 'generator.log')
  const stagedCalls = (): number => readRecord(generatorLog()).filter((r) => r.argv.includes('--staged')).length
  const head = (): string[] => rulesOf(git(repo, ['show', `HEAD:${REDIRECTS}`]))
  const added = (expected: string): string[] => rulesOf(expected).filter((r) => !head().includes(r))
  const removed = (expected: string): string[] => head().filter((r) => !rulesOf(expected).includes(r))

  /**
   * Run `change` (which edits and stages), compute the oracle's `_redirects`, run the hook, and
   * check an O2 whose `_redirects` is the oracle's. Returns the oracle text and the run.
   */
  function runStaged(change: () => void): { expected: string; run: Run } {
    change()
    const expected = expectedRedirects(repo)
    const before = snapshot(repo)
    const run = runHook(repo)
    expectO2(run, before, snapshot(repo), expected)
    return { expected, run }
  }

  it('a. a new top-level page regenerates, and the new rule line is the page’s', () => {
    useFixture('zh-TW')
    const { expected } = runStaged(() => {
      write(repo, 'platform/zh-TW/about.md', '# about\n')
      git(repo, ['add', '--', 'platform/zh-TW/about.md'])
    })
    expect(added(expected)).toEqual(['/zh-TW/about /about'])
    expect(removed(expected)).toEqual([])
  }, TIMEOUT)

  it('b. a new top-level folder of pages regenerates, and its rule is the folder’s', () => {
    useFixture('zh-TW')
    const { expected } = runStaged(() => {
      write(repo, 'platform/zh-TW/handbook/intro.md', '# intro\n')
      git(repo, ['add', '--', 'platform/zh-TW/handbook/intro.md'])
    })
    expect(added(expected)).toEqual(['/zh-TW/handbook/* /handbook/:splat'])
    expect(removed(expected)).toEqual([])
  }, TIMEOUT)

  it('c. deleting a folder’s last page regenerates, and the folder’s rule goes', () => {
    useFixture('zh-TW')
    const { expected } = runStaged(() => git(repo, ['rm', '-q', '--', NOTES]))
    expect(removed(expected)).toEqual(['/zh-TW/guide/* /guide/:splat'])
    expect(added(expected)).toEqual([])
  }, TIMEOUT)

  it('d. deleting a committed top-level page regenerates, and its rule goes', () => {
    useFixture('zh-TW')
    write(repo, 'platform/zh-TW/about.md', '# about\n')
    git(repo, ['add', '--', 'platform/zh-TW/about.md'])
    write(repo, REDIRECTS, expectedRedirects(repo))
    git(repo, ['add', '--', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'about'])
    expect(head()).toContain('/zh-TW/about /about')

    const { expected } = runStaged(() => git(repo, ['rm', '-q', '--', 'platform/zh-TW/about.md']))
    expect(removed(expected)).toEqual(['/zh-TW/about /about'])
    expect(added(expected)).toEqual([])
  }, TIMEOUT)

  it('e. editing an existing page’s content stays O1: the generator is not called', () => {
    useFixture('zh-TW')
    recordScript(repo, 'generate-redirects.ts', generatorLog())
    write(repo, NOTES, '# Notes, edited\n')
    git(repo, ['add', '--', NOTES])
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
    expect(readRecord(generatorLog())).toEqual([])
  }, TIMEOUT)

  it('f. a new page in an existing folder triggers a regeneration that changes nothing (exit 0, no diff)', () => {
    useFixture('zh-TW')
    recordScript(repo, 'generate-redirects.ts', generatorLog())
    write(repo, 'platform/zh-TW/guide/more.md', '# more\n')
    git(repo, ['add', '--', 'platform/zh-TW/guide/more.md'])
    const expected = expectedRedirects(repo)
    expect(rulesOf(expected)).toEqual(head())
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(stagedCalls()).toBe(1)
    expect(git(repo, ['diff', '--cached', '--', REDIRECTS])).toBe('')
  }, TIMEOUT)

  it('g. P = en: a new page triggers a regeneration that changes nothing, the section being absent', () => {
    useFixture('en')
    recordScript(repo, 'generate-redirects.ts', generatorLog())
    write(repo, 'platform/en/about.md', '# about\n')
    git(repo, ['add', '--', 'platform/en/about.md'])
    const expected = expectedRedirects(repo)
    expect(rulesOf(expected)).toEqual(head())
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(stagedCalls()).toBe(1)
    expect(git(repo, ['diff', '--cached', '--', REDIRECTS])).toBe('')
  }, TIMEOUT)

  it('i. a page changed to a symbolic link (type change) triggers a regeneration that changes nothing', () => {
    useFixture('zh-TW')
    recordScript(repo, 'generate-redirects.ts', generatorLog())
    unlinkSync(join(repo.dir, NOTES))
    symlinkSync('../index.md', join(repo.dir, NOTES))
    git(repo, ['add', '--', NOTES])
    expect(git(repo, ['diff', '--cached', '--name-status', '--', NOTES])).toContain(`T\t${NOTES}`)
    const expected = expectedRedirects(repo)
    expect(rulesOf(expected)).toEqual(head())
    const before = snapshot(repo)

    const run = runHook(repo)

    expectO2(run, before, snapshot(repo), expected)
    expect(stagedCalls()).toBe(1)
    expect(git(repo, ['diff', '--cached', '--', REDIRECTS])).toBe('')
  }, TIMEOUT)

  it('h. a page under a folder that is not on the list, or under platform/public/, stays O1: no regeneration', () => {
    useFixture('zh-TW')
    recordScript(repo, 'generate-redirects.ts', generatorLog())
    for (const path of ['platform/ja/about.md', 'platform/public/zh-TW/x.md']) {
      write(repo, path, '# a page\n')
      git(repo, ['add', '--', path])
    }
    const before = snapshot(repo)

    const run = runHook(repo)

    expect(run.status, run.stderr).toBe(0)
    expectNothingChanged(before, snapshot(repo))
    expect(stagedCalls()).toBe(0)
  }, TIMEOUT)
})

// ─── The hook looks at _redirects before it uses it (spec 0012, L21–L34) ────

const PUBLIC = 'platform/public'
const other = 'platform/public/other.txt'
/** Every line of the hook's own but the validator's and W3, W4. */
const hookLines = (run: Run | GroupRun) => lines(run.stderr).filter((l) => l.startsWith('[pre-commit] ') && !/^\[pre-commit\] [✓✗] (?:door|test-chall)$/.test(l))
const HK2 = (path: string, state: string) =>
  `[pre-commit] ✗ ${path} ${state}, so the hook will not read or write through it. Put the file or folder itself there and commit again.`
const HK1 = (path: string, state: string) => `${HK2(path, state)} Nothing was changed.`

/** A folder outside the repository; nothing the hook does may change it. */
function outsideFolder(): { dir: string; file: string; unchanged(): void } {
  const dir = join(repo.base, '外面')
  mkdirSync(dir)
  for (const name of ['file', '_redirects', 'other.txt']) writeFileSync(join(dir, name), 'OUTSIDE\n')
  const seen = () => readdirSync(dir).sort().map((name) => [name, lstatSync(join(dir, name)).mode, readFileSync(join(dir, name), 'utf8')])
  const before = seen()
  return { dir, file: join(dir, 'file'), unchanged: () => expect(seen()).toEqual(before) }
}

function replaceBy(path: string, make: (full: string) => void): void {
  const full = join(repo.dir, path)
  rmSync(full, { recursive: true, force: true })
  make(full)
}

/** Refused with these lines alone, by the hook and by a real `git commit`, with nothing changed. */
function expectRefusedAtOnce(...text: string[]): void {
  const before = snapshot(repo)
  const head = git(repo, ['rev-parse', 'HEAD'])
  for (const run of [runHook(repo), commit(repo, ['-m', 'x'])]) {
    expect(hookLines(run)).toEqual(text)
    expect(run.status).toBe(1)
    expectNothingChanged(before, snapshot(repo))
  }
  expect(git(repo, ['rev-parse', 'HEAD'])).toBe(head)
}

describe('pre-commit.sh: the first look (0012 L21–L23)', () => {
  it.skipIf(NO_LINKS)('_redirects is a link to a file outside', () => {
    const outside = outsideFolder()
    stageDoorChange()
    replaceBy(REDIRECTS, (full) => symlinkSync(outside.file, full))
    expectRefusedAtOnce(HK1(REDIRECTS, 'is a symbolic link'))
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('_redirects is a dangling link', () => {
    stageDoorChange()
    replaceBy(REDIRECTS, (full) => symlinkSync('nowhere', full))
    expectRefusedAtOnce(HK1(REDIRECTS, 'is a symbolic link'))
  }, TIMEOUT)

  it('_redirects is a folder', () => {
    stageDoorChange()
    replaceBy(REDIRECTS, (full) => mkdirSync(full))
    expectRefusedAtOnce(HK1(REDIRECTS, 'is not a regular file'))
  }, TIMEOUT)

  it.skipIf(NO_FIFOS)('_redirects is a FIFO: not waited for', () => {
    stageDoorChange()
    replaceBy(REDIRECTS, (full) => expect(spawnSync('mkfifo', [full]).status).toBe(0))
    const before = snapshot(repo)
    const run = spawnSync('bash', [HOOK], { cwd: repo.dir, env: repo.env, encoding: 'utf8', timeout: 10_000, killSignal: 'SIGKILL' })
    expect(run.signal).toBe(null)
    expect([run.status, hookLines(run)]).toEqual([1, [HK1(REDIRECTS, 'is not a regular file')]])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.skipIf(NO_MODES)('_redirects may not be read', () => {
    stageDoorChange()
    chmodSync(join(repo.dir, REDIRECTS), 0o000)
    expectRefusedAtOnce(HK1(REDIRECTS, 'could not be read'))
  }, TIMEOUT)

  it.skipIf(NO_MODES)('_redirects cannot be read by the third look, under POSIXLY_CORRECT: the way out goes on', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = stashList(repo)
    const fake = fakeTool(repo, 'git', [{ args: GIT_ADD, instead: `chmod 000 ${REDIRECTS}; exit 1` }])
    const run = runHook(repo, { ...fake.env, POSIXLY_CORRECT: '1' })
    chmodSync(join(repo.dir, REDIRECTS), 0o644)
    expect(fake.calls()).toHaveLength(1)
    expect([run.status, hookLines(run)]).toEqual([1, [HK3(REDIRECTS, 'could not be read', keptFile('saved'))]])
    expect(stashList(repo)).toEqual(before)
  }, TIMEOUT)

  it.skipIf(NO_LINKS).each([PUBLIC, 'platform'])('%s is a link to a folder outside', (path) => {
    const outside = outsideFolder()
    stageDoorChange()
    replaceBy(path, (full) => symlinkSync(outside.dir, full))
    expectRefusedAtOnce(HK1(path, 'is a symbolic link'))
    outside.unchanged()
  }, TIMEOUT)

  it('platform/public is a file', () => {
    stageDoorChange()
    replaceBy(PUBLIC, (full) => writeFileSync(full, ''))
    expectRefusedAtOnce(HK1(PUBLIC, 'is not a folder'))
  }, TIMEOUT)

  it.skipIf(NO_MODES)('platform/public may not be searched: _redirects is not taken for absent', () => {
    stageDoorChange()
    const before = snapshot(repo)
    chmodSync(join(repo.dir, PUBLIC), 0o644)
    const run = runHook(repo)
    chmodSync(join(repo.dir, PUBLIC), 0o755)
    expect([run.status, hookLines(run)]).toEqual([1, [HK1(REDIRECTS, 'could not be checked')]])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

/** Put entries at `path` in the index, in the place of the folder there; the working tree stays. */
function indexAt(path: string, entries: Array<[mode: string, stage: number]>): void {
  git(repo, ['rm', '-rq', '--cached', path])
  const id = gitRun(repo, ['hash-object', '-w', '--stdin'], {}, '../../外面').stdout.trim()
  const oid = (mode: string) => (mode === '160000' ? git(repo, ['rev-parse', 'HEAD']).trim() : id)
  const run = gitRun(repo, ['update-index', '--index-info'], {}, entries.map(([mode, stage]) => `${mode} ${oid(mode)} ${stage}\t${path}\n`).join(''))
  expect(run.status, run.stderr).toBe(0)
}
const IN_INDEX = { link: 'is a symbolic link in what is staged', file: 'is a file in what is staged' }

describe('pre-commit.sh: the first look takes in the index (0012 L26)', () => {
  it.each([
    ['a link', PUBLIC, '120000', IN_INDEX.link],
    ['a file', PUBLIC, '100644', IN_INDEX.file],
    ['a link', 'platform', '120000', IN_INDEX.link],
    ['a file', 'platform', '100755', IN_INDEX.file],
  ])('%s at %s, a folder in the working tree: what git ignores or the stash leaves out stays', (_what, path, mode, state) => {
    write(repo, '.gitignore', 'logs/\ntmp/\n*.secret\n')
    write(repo, REDIRECTS, 'mine\n')
    write(repo, 'platform/public/x.secret', 'secret\n')
    unlinkSync(join(repo.dir, other)) // with nothing but those two in it, git's stash takes the folder (measured)
    indexAt(path, [[mode, 0]])
    expectRefusedAtOnce(HK1(path, state))
    expect([read(repo, REDIRECTS), read(repo, 'platform/public/x.secret')]).toEqual(['mine\n', 'secret\n'])
  }, TIMEOUT)

  it('with no folder in the working tree', () => {
    indexAt(PUBLIC, [['120000', 0]])
    rmSync(join(repo.dir, PUBLIC), { recursive: true })
    expectRefusedAtOnce(HK1(PUBLIC, IN_INDEX.link))
  }, TIMEOUT)

  it.each([['100644'], ['160000']])('several stages: %s first, then a link', (first) => {
    indexAt(PUBLIC, [[first, 1], ['120000', 2]])
    const before = snapshot(repo)
    const run = runHook(repo) // git commit itself refuses an index with a conflict
    expect([run.status, hookLines(run)]).toEqual([1, [HK1(PUBLIC, IN_INDEX.link)]])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('an index that cannot be read stops the hook before the stash', () => {
    addFailureWork(false)
    const fake = fakeTool(repo, 'git', [{ args: 'ls-files -s -- platform', instead: 'exit 128' }, { args: STASH_PUSH }])
    const before = snapshot(repo)
    const run = runHook(repo, fake.env)
    expect(run.status).toBe(128)
    expect(fake.calls()).toEqual(['ls-files -s -- platform'])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('git commit -a: the index the commit runs on, where a link that the folder replaced is gone', () => {
    indexAt(PUBLIC, [['120000', 0]])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'link'])
    unlinkSync(join(repo.dir, other)) // untracked now: with it, git's stash would have to put the link back
    write(repo, DOOR_APP, 'changed\n')
    const run = commit(repo, ['-a', '-m', 'x'])
    expect(run.status, run.stderr).toBe(0)
    expect(git(repo, ['ls-tree', 'HEAD', REDIRECTS])).toMatch(/^100644 blob /)
  }, TIMEOUT)

  it('a neighbour whose name begins the same is no fault', () => {
    write(repo, 'platform/public-notes', 'x\n')
    git(repo, ['add', 'platform/public-notes'])
    stageDoorChange()
    expect(runHook(repo).status).toBe(0)
  }, TIMEOUT)
})

describe('pre-commit.sh: the order of the refusals (0012 D11)', () => {
  it.skipIf(NO_LINKS)('a first commit: the link before the advice to stage everything', () => {
    removeRepo(repo)
    repo = buildFirstCommitFixture()
    git(repo, ['add', '-A', '--', 'platform'])
    write(repo, 'platform/notes/untracked.txt', 'x\n')
    replaceBy(PUBLIC, (full) => symlinkSync('nowhere', full))
    const run = runHook(repo)
    expect([run.status, hookLines(run)]).toEqual([1, [HK1(PUBLIC, 'is a symbolic link')]])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('git commit <path>: the form of the commit before the link', () => {
    stageDoorChange()
    replaceBy(REDIRECTS, (full) => symlinkSync('nowhere', full))
    const run = commit(repo, ['-m', 'x', DOOR_APP])
    expect(run.stderr).toContain('This commit names its files')
    expect(run.stderr).not.toContain('symbolic link')
  }, TIMEOUT)
})

describe('pre-commit.sh: what the looks do not stop (0012 L24, L25, L28)', () => {
  it.each([['_redirects', REDIRECTS], ['platform/public', PUBLIC]])('%s is absent: the file is made', (_what, path) => {
    stageDoorChange()
    rmSync(join(repo.dir, path), { recursive: true })
    const run = runHook(repo)
    expect(run.status, run.stderr).toBe(0)
    expect(read(repo, REDIRECTS)).toBe(expectedRedirects(repo))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('a commit that does not trigger goes through, the link untouched', () => {
    const outside = outsideFolder()
    replaceBy(REDIRECTS, (full) => symlinkSync(outside.file, full))
    write(repo, 'README.md', 'changed\n')
    git(repo, ['add', 'README.md'])
    const run = commit(repo, ['-m', 'x'])
    expect(run.status, run.stderr).toBe(0)
    expect(lstatSync(join(repo.dir, REDIRECTS)).isSymbolicLink()).toBe(true)
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('a link in HEAD, a regular file in the working tree: committed as a regular file', () => {
    replaceBy(REDIRECTS, (full) => symlinkSync('nowhere', full))
    git(repo, ['add', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'link'])
    replaceBy(REDIRECTS, (full) => writeFileSync(full, 'mine\n'))
    stageDoorChange()
    const run = commit(repo, ['-m', 'x'])
    expect(run.status, run.stderr).toBe(0)
    expect(git(repo, ['ls-tree', 'HEAD', REDIRECTS])).toMatch(/^100644 blob /)
    expect(read(repo, REDIRECTS)).toBe(stagedRedirects(repo))
  }, TIMEOUT)
})

const [CHANGED, APPEARED, NOT_COMPARED] = ['was changed while the hook ran', 'appeared while the hook ran', "could not be compared with the hook's copy"]
const HK3 = (path: string, state: string, at: string) =>
  `[pre-commit] ✗ ${path} ${state}, so the version of _redirects from before this commit was not put back; it is kept at ${at}.`
const HK3_NOT_COMPARED = (at: string) =>
  `[pre-commit] ✗ ${REDIRECTS} could not be compared with the hook's copy, so the hook could not confirm that the version from before this commit is in place; its copy is kept at ${at}.`
const HK3_PERMISSIONS = (at: string) =>
  `[pre-commit] ✗ ${REDIRECTS} has the bytes it had before this commit, but could not be given its permissions back; a copy that has them is kept at ${at}.`
const HK5 = (path: string, state: string) => `[pre-commit] ✗ ${path} ${state}, so the generated _redirects was not removed.`
const HK6 = (what: string, at: string) => `[pre-commit] ✗ ${REDIRECTS} ${what}; the hook saved what it found there, and that copy is kept at ${at}.`
const HK7 = (what: string) => `[pre-commit] ✗ ${REDIRECTS} ${what}, and the hook could not save what it found there, so it stopped before writing the generated _redirects.`
const HK8 = (id: string) =>
  `[pre-commit] The hook could not remove stash entry ${id}, which it made for your unstaged changes under platform/ other than ${REDIRECTS}. Those are back in the working tree, so you do not need the entry. To remove it, find the name beside that id with git stash list --format='%gd %H', then run git stash drop with that name right away: without a name git removes the newest entry, and the names shift when an entry is added. If the listing fails or does not show that id, leave it; nothing needs to be done.`

/** The hook's folder that this case leaves, and the place of `name` in it. */
function keptFile(name: string): string {
  kept = 1
  expect(leftInTemp(repo)).toHaveLength(1)
  return join(leftInTemp(repo)[0], name)
}

const MINE = 'mine\n'
const NEWER = 'newer\n'
const DOOR = 'platform/challenge/door'
/** Shell for a fake tool: git's stash takes `platform/public` away; another program writes `_redirects`. */
const LOSE = `rm -rf ${PUBLIC}`
const WRITE_NEWER = `mkdir -p ${PUBLIC}; printf 'newer\\n' > ${REDIRECTS}`
const linkTo = (target: string) => `rm -f ${REDIRECTS}; ln -s '${target}' ${REDIRECTS}`

/** A staged change that validation refuses. */
function stageBroken(): void {
  rmSync(join(repo.dir, DOOR, 'challenge.yaml'))
  git(repo, ['add', '-A', '--', DOOR])
}
/** Something for the hook to stash. */
const dirty = () => write(repo, other, 'other, unstaged\n')
const LINT: Rule = { args: '--experimental-strip-types scripts/challenge-lint-staged.ts ', prefix: true }
const GENERATE: Rule = { args: '--experimental-strip-types scripts/generate-redirects.ts --staged ', prefix: true }

/** Run the hook with these fakes, and check that each rule of each was met `times` times. */
function hookWith(fakes: FakeTool[], times = 1): Run {
  const PATH = [...fakes.map((fake) => fake.env.PATH!.split(':')[0]), repo.env.PATH].join(':')
  const run = runHook(repo, { PATH })
  for (const fake of fakes) expect(fake.calls(), run.stderr).toHaveLength(times)
  return run
}

/** `git commit` through a git of the test's own (`GIT_EXEC_PATH`), with every rule met once. */
function commitWith(rules: Rule[], args = ['-m', 'x']): Run & { committed: boolean } {
  const head = git(repo, ['rev-parse', 'HEAD'])
  const fake = fakeTool(repo, 'git', rules, 'commit')
  const run = commit(repo, args, fake.env)
  expect(fake.calls(), run.stderr).toHaveLength(rules.length)
  return { ...run, committed: git(repo, ['rev-parse', 'HEAD']) !== head }
}

/** What else can stand there by the second or the third look, made by a fake tool. */
const OTHER_STATES: Array<[state: string, path: string, shell: string]> = [
  ['is not a folder', PUBLIC, `rm -rf ${PUBLIC}; : > ${PUBLIC}`],
  ['is not a regular file', REDIRECTS, `rm -f ${REDIRECTS}; mkdir ${REDIRECTS}`],
  ['could not be read', REDIRECTS, `chmod 000 ${REDIRECTS}`],
  ['could not be checked', REDIRECTS, `chmod 000 ${PUBLIC}`],
]
/** Permissions back, so that the case can look and clean up. */
function unlock(): void {
  spawnSync('chmod', ['u+rwx', join(repo.dir, PUBLIC)])
  spawnSync('chmod', ['u+rw', join(repo.dir, REDIRECTS)])
}
/** The hook's lines without W9, which stands there, naming the one entry more, where git could not put the stash
 *  back: it cannot look into a folder that may not be searched. */
function linesBesidesW9(run: Run, before: string[], expected: boolean): string[] {
  const w9 = hookLines(run).filter((l) => l.includes('Could not put your unstaged changes'))
  expect(w9).toHaveLength(expected ? 1 : 0)
  if (expected) expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([expectW9(run), ...before.map((l) => l.split(' ')[0])])
  else expect(stashList(repo)).toEqual(before)
  return hookLines(run).filter((l) => !w9.includes(l))
}
/** Something to stash that is not in `platform/public`, so that putting it back changes nothing there. */
const dirtyElsewhere = () => write(repo, 'platform/notes.txt', 'x\n')

describe('pre-commit.sh: the second look (0012 L29, HK2)', () => {
  it.skipIf(NO_LINKS).each([
    [false, REDIRECTS], [true, REDIRECTS], [false, PUBLIC], [false, 'platform'],
  ])('something to stash: %s; %s becomes a link while validation runs', (stash, path) => {
    const outside = outsideFolder()
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    if (stash) dirty()
    const before = snapshot(repo)
    const target = path === REDIRECTS ? outside.file : outside.dir
    // Generation is the last thing before the second look, and reads the declarations: it runs first.
    const run = hookWith([fakeTool(repo, 'node', [{ ...GENERATE, after: `rm -rf ${path}; ln -s '${target}' ${path}` }])])
    expect(run.status).toBe(1)
    const saved = keptFile('saved')
    expect(hookLines(run)).toEqual([HK2(path, 'is a symbolic link'), HK3(path, 'is a symbolic link', saved)])
    expect(readFileSync(saved, 'utf8')).toBe(MINE)
    expect(readlinkSync(join(repo.dir, path))).toBe(target)
    expect(snapshot(repo).index).toEqual(before.index)
    expect(stashList(repo)).toEqual(before.stash)
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_LINKS).each([PUBLIC, 'platform'])('%s becomes a link while validation runs, and there is something to stash: git puts the folder back', (path) => {
    const outside = outsideFolder()
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirtyElsewhere()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'node', [{ ...GENERATE, after: `rm -rf ${path}; ln -s '${outside.dir}' ${path}` }])])
    expect([run.status, hookLines(run)]).toEqual([1, [HK2(path, 'is a symbolic link')]])
    expectNothingChanged(before, snapshot(repo))
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('the stash brings the folder back in the place of the link: then the old version is back, with no HK3', () => {
    const outside = outsideFolder()
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `${LOSE}; ln -s '${outside.dir}' ${PUBLIC}` }])])
    expect([run.status, hookLines(run)]).toEqual([1, [HK2(PUBLIC, 'is a symbolic link')]])
    expectNothingChanged(before, snapshot(repo))
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_MODES).each(OTHER_STATES.flatMap((state) => [[...state, true, false], [...state, true, true], [...state, false, false], [...state, false, true]] as const))(
    '%s by then (%s; %s); a _redirects before the commit: %s; something to stash: %s', (state, path, shell, existed, stash) => {
      stageDoorChange()
      if (existed) write(repo, REDIRECTS, MINE)
      else unlinkSync(join(repo.dir, REDIRECTS))
      if (stash) dirtyElsewhere()
      const before = stashList(repo)
      const make = existed || path === PUBLIC ? shell : `: > ${REDIRECTS}; ${shell}`
      const run = hookWith([fakeTool(repo, 'node', [{ ...GENERATE, after: make }])])
      // A file at platform/public goes when git puts the stash back: then the folder is there again.
      const cleared = stash && path === PUBLIC
      unlock()
      const last = existed && !cleared ? [HK3(path, state, keptFile('saved'))] : []
      expect([run.status, linesBesidesW9(run, before, stash && state === 'could not be checked')]).toEqual([1, [HK2(path, state), ...last]])
      if (cleared && existed) expect(read(repo, REDIRECTS)).toBe(MINE)
    }, TIMEOUT)
})

describe('pre-commit.sh: the old version is back (0012 L31)', () => {
  const lost: Rule = { args: STASH_PUSH, after: LOSE }

  /** The teacher's `_redirects`, with permissions nothing gives by itself, and something to stash. */
  function prepare(): Snapshot {
    write(repo, REDIRECTS, MINE)
    chmodSync(join(repo.dir, REDIRECTS), 0o600)
    dirty()
    return snapshot(repo)
  }

  it('validation refuses', () => {
    stageBroken()
    const before = prepare()
    const run = hookWith([fakeTool(repo, 'git', [lost])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('permissions that the umask would take away', () => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    chmodSync(join(repo.dir, REDIRECTS), 0o666)
    dirty()
    const before = snapshot(repo)
    const fake = fakeTool(repo, 'git', [lost])
    const run = spawnSync('bash', ['-c', 'umask 022; exec bash "$0"', HOOK], { cwd: repo.dir, env: { ...repo.env, ...fake.env }, encoding: 'utf8' })
    expect([run.status, fake.calls().length]).toEqual([1, 1])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('validation refuses, through git commit', () => {
    stageBroken()
    const before = prepare()
    const run = commitWith([lost])
    expect([run.committed, hookLines(run)]).toEqual([false, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the generator refuses', () => {
    stageDoorChange()
    const before = prepare()
    const run = hookWith([fakeTool(repo, 'git', [lost]), fakeTool(repo, 'node', [{ ...GENERATE, instead: 'exit 1' }])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([['SIGINT', 130], ['SIGTERM', 143], ['SIGHUP', 129], ['SIGQUIT', 131]] as const)('%s during validation', (signal, status) => {
    stageDoorChange()
    const before = prepare()
    // To the hook alone, which acts on it once the validator has ended.
    const run = hookWith([fakeTool(repo, 'git', [lost]), fakeTool(repo, 'node', [{ ...LINT, before: `kill -${signal.slice(3)} "$PPID"` }])])
    expect([run.status, hookLines(run)]).toEqual([status, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('a signal during the push, before the entry is recorded', () => {
    stageDoorChange()
    const before = prepare()
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `${LOSE}; kill -TERM "$PPID"` }])])
    expect([run.status, hookLines(run)]).toEqual([143, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('a git command that fails under set -e', () => {
    stageDoorChange()
    const before = prepare()
    const listing = 'diff --cached --name-only -z --diff-filter=T -- platform/challenge/'
    const run = hookWith([fakeTool(repo, 'git', [lost, { args: listing, instead: 'exit 128' }])], 2)
    expect([run.status, hookLines(run)]).toEqual([128, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('a push that fails and leaves no entry', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    write(repo, 'platform/notes.txt', 'x\n')
    git(repo, ['rm', '-q', '--cached', other])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'without other.txt'])
    rmSync(join(repo.dir, other)) // so that _redirects is all that goes with the folder
    write(repo, DOOR_APP, 'changed again\n')
    git(repo, ['add', DOOR_APP])
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, instead: `${LOSE}; exit 1` }])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('a cached-only removal, whose push the hook finishes itself', () => {
    git(repo, ['rm', '-rq', '--cached', 'platform/zh-TW/challenge/door'])
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [lost]), fakeTool(repo, 'node', [{ ...GENERATE, instead: 'exit 1' }])])
    expect(run.status).toBe(1)
    expect(read(repo, REDIRECTS)).toBe(MINE)
    expect(stashList(repo)).toEqual(before.stash)
    expect(snapshot(repo).index).toEqual(before.index)
  }, TIMEOUT)

  it('the stash cannot be put back: its entry stays and is named, and the old version is back', () => {
    stageBroken()
    prepare()
    const before = stashList(repo)
    const run = hookWith([fakeTool(repo, 'git', [lost, { args: 'restore --source=', prefix: true, instead: 'exit 1' }])], 2)
    const id = expectW9(run)
    expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([id, ...before.map((l) => l.split(' ')[0])])
    expect([run.status, read(repo, REDIRECTS), lstatSync(join(repo.dir, REDIRECTS)).mode & 0o777]).toEqual([1, MINE, 0o600])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('neither the stash nor the old version can be put back: W9, then HK3', () => {
    const outside = outsideFolder()
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirtyElsewhere()
    const before = stashList(repo)
    const rules = [{ args: GIT_ADD, instead: `${linkTo(outside.file)}; exit 1` }, { args: 'restore --source=', prefix: true, instead: 'exit 1' }]
    const run = hookWith([fakeTool(repo, 'git', rules)], 2)
    const saved = keptFile('saved')
    expect(linesBesidesW9(run, before, true)).toEqual([HK3(REDIRECTS, 'is a symbolic link', saved)])
    expect(hookLines(run).at(-1)).toBe(HK3(REDIRECTS, 'is a symbolic link', saved))
    expect([run.status, readFileSync(saved, 'utf8')]).toEqual([1, MINE])
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_MODES)('the list of files to remove again cannot be made: the stash counts as not put back', () => {
    stageDoorChange()
    dirty()
    const before = stashList(repo)
    const readOnly = 'for d in "$TMPDIR"/*; do : > "$d/remove"; chmod 444 "$d/remove"; done'
    const run = hookWith([fakeTool(repo, 'git', [{ args: 'restore --source=', prefix: true, before: readOnly }])])
    expect(linesBesidesW9(run, before, true)).toEqual([])
    expect([run.status, read(repo, REDIRECTS)]).toEqual([1, stagedRedirects(repo)])
  }, TIMEOUT)

  it.skipIf(NO_MODES)('a file cannot be put on that list: the stash counts as not put back', () => {
    // A copy of the hook, in which the list may not be written once it is made.
    const text = readFileSync(HOOK, 'utf8')
    const made = '  ( : > "$WORK/remove" ) || return 1'
    expect(text.split(made)).toHaveLength(2)
    const copy = join(repo.base, 'hook.sh')
    writeFileSync(copy, text.replace(made, () => `  : > "$WORK/remove"; chmod 444 "$WORK/remove"; : > '${copy}.reached'`))
    stageDoorChange()
    write(repo, 'platform/notes/new.txt', 'x\n')
    git(repo, ['add', 'platform/notes/new.txt'])
    unlinkSync(join(repo.dir, 'platform/notes/new.txt')) // the stash brings it back, and the hook removes it again
    const before = stashList(repo)
    const run = spawnSync('bash', [copy], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })
    expect(existsSync(`${copy}.reached`)).toBe(true)
    expect(linesBesidesW9(run, before, true)).toEqual([])
    expect(run.status).toBe(1)
  }, TIMEOUT)

  it('the index is gone: the entry stays and is named, and the old version is back', () => {
    stageDoorChange()
    prepare()
    const lock = join(repo.dir, '.git/index.lock')
    copyFileSync(join(repo.dir, '.git/index'), lock)
    const fakes = [fakeTool(repo, 'git', [lost]), fakeTool(repo, 'node', [{ ...LINT, after: `rm -f '${lock}'; status=1` }])]
    const PATH = [...fakes.map((fake) => fake.env.PATH!.split(':')[0]), repo.env.PATH].join(':')
    const run = runHook(repo, { PATH, GIT_INDEX_FILE: lock })
    for (const fake of fakes) expect(fake.calls()).toHaveLength(1)
    expect(run.stderr).toContain('the index this commit ran on is gone')
    expectW9(run)
    expect([run.status, read(repo, REDIRECTS), lstatSync(join(repo.dir, REDIRECTS)).mode & 0o777]).toEqual([1, MINE, 0o600])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('the folder lost to a real git stash push, which leaves the link: HK3', () => {
    const outside = outsideFolder()
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    unlinkSync(join(repo.dir, other))
    write(repo, 'platform/notes.txt', 'x\n')
    const before = stashList(repo)
    // The index changes after the first look, just before the push.
    const id = gitRun(repo, ['hash-object', '-w', '--stdin'], {}, outside.dir).stdout.trim()
    const swap = `git rm -rq --cached ${PUBLIC}; git update-index --add --cacheinfo 120000,${id},${PUBLIC}`
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, before: swap }])])
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [HK2(PUBLIC, 'is a symbolic link'), HK3(PUBLIC, 'is a symbolic link', saved)]])
    expect(readFileSync(saved, 'utf8')).toBe(MINE)
    expect(readlinkSync(join(repo.dir, PUBLIC))).toBe(outside.dir)
    expect(stashList(repo)).toEqual(before)
    outside.unchanged()
  }, TIMEOUT)

  it.each([true, false])('nothing to stash, and git add fails; a _redirects before the commit: %s', (existed) => {
    stageDoorChange()
    if (existed) write(repo, REDIRECTS, MINE)
    else unlinkSync(join(repo.dir, REDIRECTS))
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: GIT_ADD, instead: 'exit 1' }])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the generated file is written halfway', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const half: Rule = { args: `${join(repo.base, 'tmp')}/`, prefix: true, instead: `printf half > ${REDIRECTS}; exit 1` }
    const run = hookWith([fakeTool(repo, 'cp', [half])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  /** The bytes come back by themselves, being the generated ones, with other permissions. */
  function sameBytesOtherMode(): Rule[] {
    stageDoorChange()
    chmodSync(join(repo.dir, REDIRECTS), 0o600)
    write(repo, 'platform/notes.txt', 'x\n')
    expect(read(repo, REDIRECTS)).toBe(expectedRedirects(repo))
    return [{ args: STASH_PUSH, after: `rm ${REDIRECTS}` }, { args: GIT_ADD, instead: 'exit 1' }]
  }

  it('the same bytes with other permissions: only those are set back', () => {
    const rules = sameBytesOtherMode()
    const before = snapshot(repo)
    const chmod = fakeTool(repo, 'chmod', [{ args: '', prefix: true }])
    const cp = fakeTool(repo, 'cp', [{ args: `-p -- ${join(repo.base, 'tmp')}/`, prefix: true }])
    const git_ = fakeTool(repo, 'git', rules)
    const run = runHook(repo, { PATH: [chmod.env.PATH!.split(':')[0], cp.env.PATH!.split(':')[0], git_.env.PATH].join(':') })
    expect(cp.calls().filter((call) => call.endsWith(` ${REDIRECTS}`))).toEqual([]) // the bytes are not written again
    expect([git_.calls().length, chmod.calls()]).toEqual([2, [`u=rw,g=,o= ${REDIRECTS}`]])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the permissions cannot be set back: HK3, the bytes and the copy there', () => {
    const git_ = fakeTool(repo, 'git', sameBytesOtherMode())
    const expected = read(repo, REDIRECTS)
    const chmod = fakeTool(repo, 'chmod', [{ args: '', prefix: true, instead: 'exit 1' }])
    const run = runHook(repo, { PATH: [chmod.env.PATH!.split(':')[0], git_.env.PATH].join(':') })
    expect([chmod.calls().length, git_.calls()]).toEqual([1, [STASH_PUSH, GIT_ADD]])
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [HK3_PERMISSIONS(saved)]])
    expect([read(repo, REDIRECTS), readFileSync(saved, 'utf8'), lstatSync(saved).mode & 0o777]).toEqual([expected, expected, 0o600])
  }, TIMEOUT)

  it.skipIf(NO_MODES)('unchanged and read-only: not written, no message', () => {
    stageBroken()
    chmodSync(join(repo.dir, REDIRECTS), 0o444)
    dirty()
    const before = snapshot(repo)
    const { mtimeNs } = lstatSync(join(repo.dir, REDIRECTS), { bigint: true })
    const run = runHook(repo)
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
    expect(lstatSync(join(repo.dir, REDIRECTS), { bigint: true }).mtimeNs).toBe(mtimeNs)
  }, TIMEOUT)
})

describe('pre-commit.sh: another program writes _redirects meanwhile (0012 L33)', () => {
  /** The new version is in the working tree, the old one in the hook's folder, and named. */
  function expectNewerStays(run: Run, before: Snapshot, text = (at: string) => HK3(REDIRECTS, CHANGED, at)): void {
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [text(saved)]])
    expect(readFileSync(saved, 'utf8')).toBe(MINE)
    const after = snapshot(repo)
    expect(withoutPaths(after.files, [REDIRECTS])).toEqual(withoutPaths(before.files, [REDIRECTS]))
    expect([after.index, after.stash]).toEqual([before.index, before.stash])
  }
  const newerDuring = (rule: Rule) => fakeTool(repo, 'node', [{ ...rule, before: WRITE_NEWER }])

  it.each([false, true])('validation refuses; something to stash: %s', (stash) => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    if (stash) dirty()
    const before = snapshot(repo)
    const run = hookWith([newerDuring(LINT)])
    expect(read(repo, REDIRECTS)).toBe(NEWER)
    expectNewerStays(run, before)
  }, TIMEOUT)

  it('the stash took the folder, and it was written anew', () => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: LOSE }]), newerDuring(LINT)])
    expect(read(repo, REDIRECTS)).toBe(NEWER)
    expectNewerStays(run, before)
  }, TIMEOUT)

  it('the generator refuses', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const run = hookWith([newerDuring({ ...GENERATE, after: 'status=1' })])
    expect(read(repo, REDIRECTS)).toBe(NEWER)
    expectNewerStays(run, before)
  }, TIMEOUT)

  it('there was none before the commit: it stays, and nothing is said', () => {
    stageBroken()
    unlinkSync(join(repo.dir, REDIRECTS))
    const run = hookWith([newerDuring(LINT)])
    expect([run.status, hookLines(run), read(repo, REDIRECTS)]).toEqual([1, [], NEWER])
  }, TIMEOUT)

  const cmpFails = () => fakeTool(repo, 'cmp', [{ args: '', prefix: true, instead: 'exit 2' }])

  it('the bytes are the same and the comparison fails: said so, not that it was changed', () => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const run = hookWith([cmpFails()])
    expectNewerStays(run, before, HK3_NOT_COMPARED)
    expect(read(repo, REDIRECTS)).toBe(MINE)
  }, TIMEOUT)

  const addFails: Rule = { args: GIT_ADD, instead: 'exit 1' }

  it('all pass and git add fails: the old version is back, the new one saved and named', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const newer = fakeTool(repo, 'node', [{ ...LINT, before: `${WRITE_NEWER}; chmod 666 ${REDIRECTS}` }])
    const run = hookWith([newer, fakeTool(repo, 'git', [addFails])])
    const replaced = keptFile('replaced')
    expect([run.status, hookLines(run)]).toEqual([1, [HK6(CHANGED, replaced)]])
    // With permissions a plain copy would lose to the umask.
    expect([readFileSync(replaced, 'utf8'), lstatSync(replaced).mode & 0o777]).toEqual([NEWER, 0o666])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the same through git commit, written after the push', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = snapshot(repo)
    const run = commitWith([{ args: STASH_PUSH, after: WRITE_NEWER }, addFails])
    const replaced = keptFile('replaced')
    expect([run.committed, hookLines(run)]).toEqual([false, [HK6(CHANGED, replaced)]])
    expect(readFileSync(replaced, 'utf8')).toBe(NEWER)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('there was none before the commit: removed again, the new one saved and named', () => {
    stageDoorChange()
    unlinkSync(join(repo.dir, REDIRECTS))
    const before = snapshot(repo)
    const run = hookWith([newerDuring(LINT), fakeTool(repo, 'git', [addFails])])
    const replaced = keptFile('replaced')
    expect([run.status, hookLines(run)]).toEqual([1, [HK6(APPEARED, replaced)]])
    expect(readFileSync(replaced, 'utf8')).toBe(NEWER)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the comparison before the write fails: HK6 says so', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const cmp = cmpFails()
    const fake = fakeTool(repo, 'git', [addFails])
    const run = runHook(repo, { PATH: [cmp.env.PATH!.split(':')[0], fake.env.PATH].join(':') })
    expect([cmp.calls().length, fake.calls().length]).toEqual([2, 1])
    const replaced = keptFile('replaced')
    expect([run.status, hookLines(run)]).toEqual([1, [HK6(NOT_COMPARED, replaced)]])
    expect(readFileSync(replaced, 'utf8')).toBe(MINE)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('the old version cannot be put back either: both are named', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const link = { ...addFails, instead: `${linkTo('nowhere')}; exit 1` }
    const run = hookWith([newerDuring(LINT), fakeTool(repo, 'git', [link])])
    const [saved, replaced] = [keptFile('saved'), keptFile('replaced')]
    expect([run.status, hookLines(run)]).toEqual([1, [HK3(REDIRECTS, 'is a symbolic link', saved), HK6(CHANGED, replaced)]])
    expect([readFileSync(saved, 'utf8'), readFileSync(replaced, 'utf8')]).toEqual([MINE, NEWER])
  }, TIMEOUT)

  /** The hook's `cp` of what it found, which is the only one to that place. */
  const saving = (rule: Omit<Rule, 'args'>) => fakeTool(repo, 'cp', [{ args: `-p -- ${REDIRECTS} ${join(repo.base, 'tmp')}/`, prefix: true, ...rule }])

  it.each([[CHANGED, true, 'node'], [APPEARED, false, 'node'], [NOT_COMPARED, true, 'cmp']] as const)('it %s and cannot be saved: the hook stops before writing', (what, existed, tool) => {
    stageDoorChange()
    if (existed) write(repo, REDIRECTS, MINE)
    else unlinkSync(join(repo.dir, REDIRECTS))
    const cp = saving({ instead: 'case "$*" in */replaced) exit 1 ;; esac; exec /bin/cp "$@"' })
    const second = tool === 'cmp' ? cmpFails() : newerDuring(LINT)
    const run = runHook(repo, { PATH: [cp.env.PATH!.split(':')[0], second.env.PATH].join(':') })
    expect(cp.calls().filter((call) => call.endsWith('/replaced'))).toHaveLength(1)
    expect(second.calls().length).toBeGreaterThan(0)
    expect(run.status).toBe(1)
    expect(hookLines(run)).toEqual([HK7(what), ...(!existed ? [] : [what === NOT_COMPARED ? HK3_NOT_COMPARED(keptFile('saved')) : HK3(REDIRECTS, what, keptFile('saved'))])])
    expect(read(repo, REDIRECTS)).toBe(tool === 'cmp' ? MINE : NEWER)
  }, TIMEOUT)

  it('the first comparison fails and so does the saving; the last one finds the same bytes: HK7 alone', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const flag = join(repo.base, 'compared')
    const cmp = fakeTool(repo, 'cmp', [{ args: '', prefix: true, before: `[ -e '${flag}' ] || { : > '${flag}'; exit 2; }` }])
    const cp = saving({ instead: 'case "$*" in */replaced) exit 1 ;; esac; exec /bin/cp "$@"' })
    const run = runHook(repo, { PATH: [cp.env.PATH!.split(':')[0], cmp.env.PATH].join(':') })
    expect([cmp.calls().length, cp.calls().filter((call) => call.endsWith('/replaced')).length]).toEqual([2, 1])
    expect([run.status, hookLines(run)]).toEqual([1, [HK7(NOT_COMPARED)]])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.skipIf(NO_MODES)('there was none, one appeared, and the generated one cannot be removed: HK5, then HK6', () => {
    stageDoorChange()
    unlinkSync(join(repo.dir, REDIRECTS))
    const run = hookWith([newerDuring(LINT), fakeTool(repo, 'git', [{ ...addFails, instead: `chmod 555 ${PUBLIC}; exit 1` }])])
    chmodSync(join(repo.dir, PUBLIC), 0o755)
    const replaced = keptFile('replaced')
    expect([run.status, hookLines(run)]).toEqual([1, [HK5(REDIRECTS, 'could not be removed'), HK6(APPEARED, replaced)]])
    expect(readFileSync(replaced, 'utf8')).toBe(NEWER)
  }, TIMEOUT)

  it('the hook ends after it saved the new version and before it writes: that is still in its place, so no HK6', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const mkdir = fakeTool(repo, 'mkdir', [{ args: `-p ${PUBLIC}`, instead: 'exit 1' }])
    const run = hookWith([fakeTool(repo, 'node', [{ ...LINT, before: `printf 'newer\\n' > ${REDIRECTS}` }]), mkdir])
    expect(readFileSync(keptFile('replaced'), 'utf8')).toBe(NEWER)
    expect([run.status, hookLines(run)]).toEqual([1, [HK3(REDIRECTS, CHANGED, keptFile('saved'))]])
    expect(read(repo, REDIRECTS)).toBe(NEWER)
  }, TIMEOUT)

  it('all pass and the commit goes through: the generated file, and nothing kept', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const run = commitWith([{ args: STASH_PUSH, after: WRITE_NEWER }])
    expect(run.committed, run.stderr).toBe(true)
    expect(read(repo, REDIRECTS)).toBe(stagedRedirects(repo))
    expect(run.stderr).not.toContain('✗')
  }, TIMEOUT)
})

describe('pre-commit.sh: what cannot be put back (0012 L27, L29)', () => {
  const add = (shell: string) => fakeTool(repo, 'git', [{ args: GIT_ADD, instead: `${shell}; exit 1` }])

  it.skipIf(NO_LINKS).each([[REDIRECTS, true], [PUBLIC, true], ['platform', true], [REDIRECTS, false], [PUBLIC, false], ['platform', false]])(
    '%s becomes a link before git add fails; a _redirects before the commit: %s', (path, existed) => {
      const outside = outsideFolder()
      stageDoorChange()
      if (existed) write(repo, REDIRECTS, MINE)
      else unlinkSync(join(repo.dir, REDIRECTS))
      const before = snapshot(repo)
      const target = path === REDIRECTS ? outside.file : outside.dir
      const run = hookWith([add(`rm -rf ${path}; ln -s '${target}' ${path}`)])
      const text = existed ? HK3(path, 'is a symbolic link', keptFile('saved')) : HK5(path, 'is a symbolic link')
      expect([run.status, hookLines(run)]).toEqual([1, [text]])
      if (existed) expect(readFileSync(keptFile('saved'), 'utf8')).toBe(MINE)
      expect(readlinkSync(join(repo.dir, path))).toBe(target)
      expect([snapshot(repo).index, stashList(repo)]).toEqual([before.index, before.stash])
      outside.unchanged()
    }, TIMEOUT)

  it.skipIf(NO_MODES)('the file is gone and the folder may not be written: could not be written', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const run = hookWith([add(`rm ${REDIRECTS}; chmod 555 ${PUBLIC}`)])
    chmodSync(join(repo.dir, PUBLIC), 0o755)
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [HK3(REDIRECTS, 'could not be written', saved)]])
    expect(readFileSync(saved, 'utf8')).toBe(MINE)
  }, TIMEOUT)

  it.skipIf(NO_MODES)('there was none, and the folder may not be written: could not be removed', () => {
    stageDoorChange()
    unlinkSync(join(repo.dir, REDIRECTS))
    const run = hookWith([add(`chmod 555 ${PUBLIC}`)])
    chmodSync(join(repo.dir, PUBLIC), 0o755)
    expect([run.status, hookLines(run)]).toEqual([1, [HK5(REDIRECTS, 'could not be removed')]])
  }, TIMEOUT)

  it.skipIf(NO_MODES).each(OTHER_STATES.flatMap((state) => [[...state, true, false], [...state, true, true], [...state, false, false], [...state, false, true]] as const))(
    '%s by then (%s; %s); a _redirects before the commit: %s; something to stash: %s', (state, path, shell, existed, stash) => {
      stageDoorChange()
      if (existed) write(repo, REDIRECTS, MINE)
      else unlinkSync(join(repo.dir, REDIRECTS))
      if (stash) dirtyElsewhere()
      const before = stashList(repo)
      const run = hookWith([add(shell)])
      const cleared = stash && path === PUBLIC
      unlock()
      const text = cleared ? [] : [existed ? HK3(path, state, keptFile('saved')) : HK5(path, state)]
      expect([run.status, linesBesidesW9(run, before, stash && state === 'could not be checked')]).toEqual([1, text])
      if (cleared) expect(existsSync(join(repo.dir, REDIRECTS))).toBe(existed)
    }, TIMEOUT)
})

const DROP: Rule = { args: 'stash drop --quiet stash@{', prefix: true, instead: 'exit 1' }
const topId = () => stashList(repo)[0].split(' ')[0]

describe('pre-commit.sh: the stash entry stays (0012 L34, HK8)', () => {
  it('only that fails: the commit goes through', () => {
    stageDoorChange()
    dirty()
    const before = stashList(repo)
    const run = commitWith([DROP])
    expect([run.committed, hookLines(run)]).toEqual([true, [HK8(topId())]])
    expect(run.stderr).not.toContain('✗')
    expect(stashList(repo).slice(1).map((l) => l.split(' ')[0])).toEqual(before.map((l) => l.split(' ')[0]))
    expect([read(repo, other), read(repo, REDIRECTS)]).toEqual(['other, unstaged\n', stagedRedirects(repo)])
  }, TIMEOUT)

  it('validation refused: its exit status, and everything else as before', () => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [DROP])])
    expect([run.status, hookLines(run)]).toEqual([1, [HK8(topId())]])
    const after = snapshot(repo)
    expect(after.stash).toHaveLength(before.stash.length + 1)
    expectNothingChanged({ ...before, stash: after.stash }, after)
  }, TIMEOUT)

  it('it is not the newest entry: the two steps of the message remove it and no other; together with HK3', () => {
    stageBroken()
    write(repo, REDIRECTS, MINE)
    dirty()
    // While the hook puts the files back, someone else stashes, and _redirects is written anew.
    const meanwhile = `git stash store -m theirs "$(git rev-parse HEAD)" 2>/dev/null || git stash store -m theirs "$(git rev-parse 'stash@{1}')"; ${WRITE_NEWER}`
    const run = hookWith([fakeTool(repo, 'git', [DROP, { args: 'restore --source=', prefix: true, before: meanwhile }])], 2)
    const id = hookLines(run)[0].match(/entry ([0-9a-f]{40}),/)![1]
    expect([run.status, hookLines(run)]).toEqual([1, [HK8(id), HK3(REDIRECTS, CHANGED, keptFile('saved'))]])
    const listed = lines(git(repo, ['stash', 'list', '--format=%gd %H']))
    const own = listed.findIndex((l) => l.endsWith(` ${id}`))
    expect(own).toBeGreaterThan(0)
    git(repo, ['stash', 'drop', '-q', listed[own].split(' ')[0]])
    expect(lines(git(repo, ['stash', 'list', '--format=%H']))).toEqual(listed.map((l) => l.split(' ')[1]).filter((other_) => other_ !== id))
  }, TIMEOUT)

  /** The commit's own outcome, which HK8 changes nothing of. */
  function expectSound(index: string[]): void {
    expect(withoutRedirects(snapshot(repo).index)).toEqual(withoutRedirects(index))
    expect([read(repo, REDIRECTS), read(repo, other)]).toEqual([stagedRedirects(repo), 'other, unstaged\n'])
  }

  it('git’s list cannot be read: said, and nothing dropped', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: 'stash list --format=%H', instead: 'exit 128' }])])
    expect([run.status, hookLines(run)]).toEqual([0, [HK8(topId())]])
    expect(stashList(repo)).toHaveLength(before.stash.length + 1)
    expectSound(before.index)
  }, TIMEOUT)

  it('git’s list does not hold it, its reflog being gone: said, and nothing dropped', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const [reflog, aside] = ['.git/logs/refs/stash', '.git/stash-reflog'].map((path) => join(repo.dir, path))
    const run = hookWith([fakeTool(repo, 'git', [{ args: 'stash list --format=%H', before: `mv '${reflog}' '${aside}'` }])])
    // The list is empty now; the ref still names the entry.
    const id = git(repo, ['rev-parse', 'refs/stash']).trim()
    expect([run.status, hookLines(run)]).toEqual([0, [HK8(id)]])
    expect(gitRun(repo, ['stash', 'list']).stdout).toBe('')
    expectSound(before.index)
    renameSync(aside, reflog) // for the check after each case
  }, TIMEOUT)

  it('someone stashes between the list and the removal: theirs is not removed', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const theirs = 'git stash store -m theirs "$(git rev-parse \'stash@{1}\')"'
    const run = hookWith([fakeTool(repo, 'git', [{ args: 'stash list --format=%H', after: theirs }])])
    const [newest, own] = stashList(repo)
    expect(newest).toContain('theirs')
    expect([run.status, hookLines(run)]).toEqual([0, [HK8(own.split(' ')[0])]])
    expect(stashList(repo)).toHaveLength(before.stash.length + 2)
    expectSound(before.index)
  }, TIMEOUT)

  it('git commit -a, whose index.lock the push changed: HK8, and the commit fails', () => {
    write(repo, 'platform/notes.txt', 'x\n')
    write(repo, DOOR_APP, 'changed\n')
    const before = snapshot(repo)
    // As a push that stopped partway leaves it: the entry stored, the index changed, exit status 1.
    const run = commitWith([{ args: STASH_PUSH, after: `git rm -q --cached ${other}; status=1` }, DROP], ['-a', '-m', 'x'])
    expect([run.committed, hookLines(run)]).toEqual([false, [HK8(topId())]])
    const after = snapshot(repo)
    expect(after.stash).toHaveLength(before.stash.length + 1)
    expectNothingChanged({ ...before, stash: after.stash }, after)
  }, TIMEOUT)
})

describe('pre-commit.sh: the way out goes on (0012 L34)', () => {
  /** The hook with a reader of its output that is gone before it prints. */
  function unread(env: NodeJS.ProcessEnv = {}): number {
    const status = join(repo.base, 'status')
    const r = spawnSync('bash', ['-c', `{ bash "$0"; echo $? > "$1"; } 2>&1 | :`, HOOK, status], { cwd: repo.dir, env: { ...repo.env, ...env }, encoding: 'utf8' })
    expect(r.error).toBe(undefined)
    return Number(readFileSync(status, 'utf8'))
  }

  /** The same case with and without a reader: what is left is the same. */
  function sameUnread(prepare: () => FakeTool | null, after?: () => void): void {
    const twin = repo
    const seen = [false, true].map((read_) => {
      repo = cloneFixture(fixture)
      try {
        const fake = prepare()
        const status = read_ ? runHook(repo, fake?.env).status : unread(fake?.env)
        if (fake) expect(fake.calls().length).toBeGreaterThan(0)
        after?.()
        const { files, modes, index, stash } = snapshot(repo)
        // The versions the hook keeps are the point of all this: byte for byte, and with their permissions.
        const kept_ = leftInTemp(repo).map((dir) =>
          ['saved', 'replaced'].map((name) => join(dir, name)).map((path) => existsSync(path) && [readFileSync(path, 'utf8'), lstatSync(path).mode]),
        )
        return { status, files, modes, index, stashes: stash.length, kept: kept_ }
      } finally {
        removeRepo(repo)
        repo = twin
      }
    })
    expect(seen[0]).toEqual(seen[1])
  }

  it('W3, and W3 with W4', () => {
    sameUnread(() => (stageDoorChange(), write(repo, REDIRECTS, MINE), dirty(), null))
    sameUnread(() => (stageDoorChange(), write(repo, REDIRECTS, MINE), writeChallenge(repo, 'platform/challenge', 'draft', 9), null))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('HK2', () => {
    sameUnread(() => {
      stageDoorChange()
      write(repo, REDIRECTS, MINE)
      dirty()
      return fakeTool(repo, 'node', [{ ...GENERATE, after: linkTo('nowhere') }])
    })
  }, TIMEOUT)

  it('the stash cannot be put back', () => {
    sameUnread(() => {
      stageDoorChange()
      write(repo, REDIRECTS, MINE)
      dirty()
      return fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `${LOSE}; status=1` }, { args: 'restore --source=', prefix: true, instead: 'exit 1' }])
    }, () => expect(read(repo, REDIRECTS)).toBe(MINE))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('HK3 and HK6: both versions are kept, though nobody is told where', () => {
    sameUnread(() => {
      stageDoorChange()
      write(repo, REDIRECTS, MINE)
      dirty()
      return fakeTool(repo, 'git', [{ args: STASH_PUSH, after: WRITE_NEWER }, { args: GIT_ADD, instead: `${linkTo('nowhere')}; exit 1` }])
    }, () => {
      const [dir] = leftInTemp(repo)
      expect(['saved', 'replaced'].map((name) => readFileSync(join(dir, name), 'utf8'))).toEqual([MINE, NEWER])
    })
  }, TIMEOUT)

  it('a cached-only removal whose push fails with no entry: its exit status', () => {
    sameUnread(() => {
      git(repo, ['rm', '-rq', '--cached', 'platform/zh-TW/challenge/door'])
      return fakeTool(repo, 'git', [{ args: STASH_PUSH, instead: 'echo said by git >&2; exit 7' }])
    })
  }, TIMEOUT)

  it('git commit 2>&1 | head -1: the commit goes through, with no entry left', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const [head, stash] = [git(repo, ['rev-parse', 'HEAD']), stashList(repo)]
    spawnSync('bash', ['-c', 'git commit -m x 2>&1 | head -1'], { cwd: repo.dir, env: repo.env })
    expect(git(repo, ['rev-parse', 'HEAD~1'])).toBe(head)
    expect([stashList(repo), read(repo, REDIRECTS), read(repo, other)]).toEqual([stash, stagedRedirects(repo), 'other, unstaged\n'])
  }, TIMEOUT)

  it('SIGPIPE itself, sent to the hook: it goes on', () => {
    stageDoorChange()
    dirty()
    const run = hookWith([fakeTool(repo, 'node', [{ ...LINT, before: 'kill -PIPE "$PPID"' }])])
    expect([run.status, hookLines(run)]).toEqual([0, []])
    expect(read(repo, other)).toBe('other, unstaged\n')
  }, TIMEOUT)

  it.each(['INT', 'TERM', 'HUP', 'QUIT'])('SIG%s just as it begins', (signal) => {
    // A copy of the hook that sends itself the signal in the first line of `finish`.
    const text = readFileSync(HOOK, 'utf8')
    const begins = 'finish() {\n  local status=$?\n'
    expect(text.split(begins)).toHaveLength(2)
    const copy = join(repo.base, 'hook.sh')
    writeFileSync(copy, text.replace(begins, () => `${begins}  : > '${copy}.reached'; kill -${signal} $$ || : > '${copy}.not-sent'\n`))
    stageBroken()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = snapshot(repo)
    const fake = fakeTool(repo, 'git', [{ args: STASH_PUSH, after: LOSE }])
    const run = spawnSync('bash', [copy], { cwd: repo.dir, env: { ...repo.env, ...fake.env }, encoding: 'utf8' })
    expect([existsSync(`${copy}.reached`), existsSync(`${copy}.not-sent`), fake.calls().length]).toEqual([true, false, 1])
    expect([run.status, run.signal]).toEqual([1, null])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

describe('pre-commit.sh: the places it prints (0012 HK3, HK6)', () => {
  const QUOTED = ' (bash-quoted; paste it whole into bash or zsh)'

  /** The two places of a run that prints both HK3 and HK6, under this TMPDIR. */
  function places(TMPDIR: string, withNode: boolean, extra: NodeJS.ProcessEnv = {}): string[] {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const listing = 'diff --cached --name-only -z --diff-filter=T -- platform/challenge/'
    const fake = fakeTool(repo, 'git', [{ args: listing, after: WRITE_NEWER }, { args: GIT_ADD, instead: `${linkTo('nowhere')}; exit 1` }])
    const node = fakeTool(repo, 'node', [{ args: '--experimental-strip-types scripts/generate-redirects.ts --plain-form', instead: withNode ? undefined : 'exit 1' }])
    const before = snapshot(repo)
    const run = runHook(repo, { ...extra, PATH: [node.env.PATH!.split(':')[0], fake.env.PATH].join(':'), TMPDIR })
    expect([run.status, fake.calls().length, node.calls().length]).toEqual([1, 2, 2])
    const after = snapshot(repo)
    expect([after.index, after.stash, readlinkSync(join(repo.dir, REDIRECTS))]).toEqual([before.index, before.stash, 'nowhere'])
    const found = hookLines(run).map((l) => l.match(/ kept at (.*)\.$/)![1])
    expect(hookLines(run)).toEqual([HK3(REDIRECTS, 'is a symbolic link', found[0]), HK6(CHANGED, found[1])])
    return found
  }

  it('TMPDIR is relative: an absolute path, where the copy is', () => {
    mkdirSync(join(repo.dir, 'tmp'))
    const found = places('tmp', true)
    expect(found.map((path) => path.split('/').at(-1))).toEqual(['saved', 'replaced'])
    for (const path of found) expect([path.startsWith(`${repo.dir}/tmp/`), existsSync(path)]).toEqual([true, true])
  }, TIMEOUT)

  const ODD = 'a b暫\u001b"\'\\\u202e\u009b\u2028'
  it.skipIf(process.platform === 'win32')('TMPDIR holds a control character: plain form', () => {
    const odd = join(repo.base, ODD)
    mkdirSync(odd)
    const found = places(odd, true)
    const [folder] = readdirSync(odd)
    expect(found).toEqual(['saved', 'replaced'].map((name) => `${repo.base}/a b暫\\u001b"'\\\\u202e\\u009b\\u2028/${folder}/${name}`))
  }, TIMEOUT)

  it.skipIf(process.platform === 'win32').each([undefined, 'en_US.UTF-8', 'C.UTF-8'])('Node does not run: still absolute, in ASCII, as a shell reads it (LC_ALL %s)', (LC_ALL) => {
    const odd = join(repo.base, ODD)
    mkdirSync(odd)
    const found = places(odd, false, LC_ALL === undefined ? {} : { LC_ALL })
    const [folder] = readdirSync(odd)
    for (const path of found) expect([path.endsWith(QUOTED), /^[\x20-\x7e]+$/.test(path)]).toEqual([true, true])
    const back = found.map((path) => spawnSync('bash', ['-c', `printf %s ${path.slice(0, -QUOTED.length)}`], { env: repo.env, encoding: 'utf8' }).stdout)
    expect(back).toEqual(['saved', 'replaced'].map((name) => join(odd, folder, name)))
  }, TIMEOUT)

  it.skipIf(NO_MODES)('the hook’s folder may not be written by then', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const run = hookWith([fakeTool(repo, 'git', [{ args: GIT_ADD, instead: `${linkTo('nowhere')}; chmod 555 "$TMPDIR"/*; exit 1` }])])
    const saved = keptFile('saved')
    chmodSync(join(saved, '..'), 0o755)
    expect([run.status, hookLines(run)]).toEqual([1, [HK3(REDIRECTS, 'is a symbolic link', saved)]])
  }, TIMEOUT)
})

describe('pre-commit.sh: what it says of the paths it skips (0012 HK4)', () => {
  const EVIL = 'a"b\\c\u001b\u009b\u202e\u2028z'
  const SHOWN = 'a"b\\c\\u001b\\u009b\\u202e\\u2028z'
  const LEFT = (path: string) => `[pre-commit] ${path}: left alone, because a directory above it is a symbolic link. The hook removes nothing outside platform/.`
  const NOT_BACK = (path: string) => `[pre-commit] ${path}: not put back, because a directory above it is a symbolic link. The hook writes nothing outside platform/.`
  const FIXED = 'A path under platform/'
  const PLAIN: Rule = { args: '--experimental-strip-types scripts/generate-redirects.ts --plain-form' }
  const hk4 = (run: Run) => hookLines(run).filter((line) => /: (left alone|not put back), because/.test(line))
  const src = 'platform/challenge/linked/src'

  /** A new challenge is staged, then its `src/` goes out of the repository and a link to it stays: what S2 has. */
  function linkedAway(names: string[]): void {
    writeChallenge(repo, 'platform/challenge', 'linked', 4)
    for (const name of names) write(repo, `${src}/${name}`, 'x')
    git(repo, ['add', 'platform/'])
    renameSync(join(repo.dir, src), join(repo.base, 'outside src'))
    symlinkSync(join(repo.base, 'outside src'), join(repo.dir, src))
  }

  it.skipIf(NO_LINKS)('left alone: every path in plain form, Node started once for all of them', () => {
    const many = Array.from({ length: 60 }, (_, i) => `f${String(i).padStart(2, '0')}`)
    linkedAway([EVIL, ...many])
    const run = hookWith([fakeTool(repo, 'node', [PLAIN])])
    expect([run.status, hk4(run)]).toEqual([0, [SHOWN, 'app.py', ...many, 'flag.txt'].map((name) => LEFT(`${src}/${name}`))])
    expect(run.stderr).not.toMatch(/[\u001b\u009b\u202e\u2028]/)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('Node does not run: the fixed text for each, the same outcome, and no other line', () => {
    linkedAway([EVIL, 'n'.repeat(200)])
    const run = hookWith([fakeTool(repo, 'node', [{ ...PLAIN, instead: 'exit 1' }])])
    expect([run.status, hk4(run)]).toEqual([0, Array.from({ length: 4 }, () => LEFT(FIXED))])
    expect(lines(run.stderr).filter((line) => !line.startsWith('[pre-commit] '))).toEqual([])
  }, TIMEOUT)

  it.skipIf(NO_LINKS || process.platform !== 'linux')('a path that is not UTF-8 (only where a file can have that name): as a shell reads it, the others in plain form', () => {
    linkedAway(['b'])
    const bad = Buffer.concat([Buffer.from(join(repo.base, 'outside src/a')), Buffer.from([0xff]), Buffer.from('z')])
    unlinkSync(join(repo.dir, src))
    renameSync(join(repo.base, 'outside src'), join(repo.dir, src))
    writeFileSync(Buffer.concat([Buffer.from(join(repo.dir, src, 'a')), Buffer.from([0xff]), Buffer.from('z')]), 'x')
    git(repo, ['add', 'platform/'])
    renameSync(join(repo.dir, src), join(repo.base, 'outside src'))
    symlinkSync(join(repo.base, 'outside src'), join(repo.dir, src))
    expect(existsSync(bad)).toBe(true)
    const run = runHook(repo)
    // In git's order, which is that of the bytes: 0xff comes after `p`.
    expect(hk4(run)).toEqual([
      LEFT(`${src}/app.py`), LEFT(`$'${src}/a\\377z' (bash-quoted; paste it whole into bash or zsh)`), LEFT(`${src}/b`), LEFT(`${src}/flag.txt`),
    ])
    expect(run.status).toBe(0)
  }, TIMEOUT)

  /** An unstaged change to a file the restore copies back, in a folder that git's restore then finds to be a link. */
  function copiesBehindLink(after = ':'): { rules: Rule[]; stash: string[] } {
    write(repo, 'platform/notes/a.txt', 'a\n')
    write(repo, 'platform/other-notes/b.txt', 'b\n')
    git(repo, ['add', 'platform/notes', 'platform/other-notes'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'notes'])
    stageDoorChange()
    write(repo, 'platform/notes/a.txt', 'a, unstaged\n')
    write(repo, 'platform/other-notes/b.txt', 'b, unstaged\n')
    const move = `mv platform/notes '${repo.base}/moved' && ln -s '${repo.base}/moved' platform/notes; ${after}`
    return { rules: [{ args: 'restore --source=', prefix: true, after: move }], stash: stashList(repo) }
  }

  it.skipIf(NO_LINKS)('not put back: said, W9 too, and the entry stays', () => {
    const { rules, stash } = copiesBehindLink()
    const run = hookWith([fakeTool(repo, 'git', rules)])
    expect([run.status, hk4(run)]).toEqual([1, [NOT_BACK('platform/notes/a.txt')]])
    expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([expectW9(run), ...stash.map((l) => l.split(' ')[0])])
    expect(read(repo, 'platform/other-notes/b.txt')).toBe('b, unstaged\n')
  }, TIMEOUT)

  it.skipIf(NO_LINKS || NO_MODES).each(['bash', '/bin/bash'])('a copy fails after that: what was skipped is said, W9 too, and the entry stays (%s)', (bash) => {
    const { rules, stash } = copiesBehindLink('chmod 444 platform/other-notes/b.txt')
    const fake = fakeTool(repo, 'git', rules)
    const run = runHook(repo, { PATH: fake.env.PATH }, bash)
    expect([run.status, fake.calls().length, hk4(run)]).toEqual([1, 1, [NOT_BACK('platform/notes/a.txt')]])
    expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([expectW9(run), ...stash.map((l) => l.split(' ')[0])])
  }, TIMEOUT)

  // Nothing is skipped here, so the failed copy alone has to say that the restore failed.
  it.skipIf(NO_MODES).each(['bash', '/bin/bash'])('a copy fails and nothing was skipped: W9, and the entry stays (%s)', (bash) => {
    write(repo, 'platform/notes/b.txt', 'b\n')
    git(repo, ['add', 'platform/notes'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'notes'])
    stageDoorChange()
    write(repo, 'platform/notes/b.txt', 'b, unstaged\n')
    const stash = stashList(repo)
    const fake = fakeTool(repo, 'git', [{ args: 'restore --source=', prefix: true, after: 'chmod 444 platform/notes/b.txt' }])
    const run = runHook(repo, { PATH: fake.env.PATH }, bash)
    expect([run.status, fake.calls().length, hk4(run)]).toEqual([1, 1, []])
    expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([expectW9(run), ...stash.map((l) => l.split(' ')[0])])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('git fails between the two loops: what the first one skipped is said before', () => {
    linkedAway([])
    write(repo, 'platform/notes/new.txt', 'x\n')
    git(repo, ['add', 'platform/notes/new.txt'])
    unlinkSync(join(repo.dir, 'platform/notes/new.txt'))
    const stash = stashList(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: 'restore --quiet ', prefix: true, instead: 'echo git-failed >&2; exit 1' }])])
    const said = lines(run.stderr)
    expect([run.status, hk4(run)]).toEqual([1, ['app.py', 'flag.txt'].map((name) => LEFT(`${src}/${name}`))])
    expect(said.indexOf('git-failed')).toBeGreaterThan(said.indexOf(LEFT(`${src}/flag.txt`)))
    expect(stashList(repo).map((l) => l.split(' ')[0])).toEqual([expectW9(run), ...stash.map((l) => l.split(' ')[0])])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('the index goes away while the stash is put back: what was skipped is said, W9 too, and the entry stays', () => {
    linkedAway([EVIL])
    const stash = stashList(repo)
    const fake = fakeTool(repo, 'git', [{ args: 'restore --source=', prefix: true, after: 'mv .git/index .git/index.away' }])
    const run = runHook(repo, { PATH: fake.env.PATH, GIT_INDEX_FILE: '.git/index' })
    expect([fake.calls().length, hk4(run)]).toEqual([1, [SHOWN, 'app.py', 'flag.txt'].map((name) => LEFT(`${src}/${name}`))])
    expect(run.status).not.toBe(0)
    expect(run.stderr).toContain('the index this commit ran on is gone')
    renameSync(join(repo.dir, '.git/index.away'), join(repo.dir, '.git/index'))
    expect(stashList(repo)).toHaveLength(stash.length + 1)
  }, TIMEOUT)

  it.each(['bash', '/bin/bash'])('nothing is skipped: every file is back, the entry goes, nothing is said (%s)', (bash) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = runHook(repo, {}, bash)
    expect([run.status, hk4(run), read(repo, other), stashList(repo)]).toEqual([0, [], 'other, unstaged\n', before.stash])
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('nobody reads the output: the restore and the exit status are the same', () => {
    linkedAway([EVIL])
    const stash = stashList(repo)
    const r = spawnSync('bash', ['-c', `{ bash '${HOOK}'; echo "$?" > '${repo.base}/status'; } 2>&1 | :`], { cwd: repo.dir, env: repo.env, encoding: 'utf8', timeout: 60_000 })
    expect([r.status, readFileSync(join(repo.base, 'status'), 'utf8')]).toEqual([0, '0\n'])
    expect([lstatSync(join(repo.dir, src)).isSymbolicLink(), stashList(repo)]).toEqual([true, stash])
  }, TIMEOUT)

  // The part of the hook that composes the lines, on a list no file system has to hold.
  it.skipIf(process.platform === 'win32').each([
    ['first', ['\\377a', 'b', 'c']], ['in the middle', ['a', '\\377b', 'c']], ['last', ['a', 'b"\\\\', '\\377c']], ['two together, last', ['a', '\\377b', '\\376c']],
  ])('the lines of a list in which a path is not UTF-8: %s', (_where, names) => {
    const text = readFileSync(HOOK, 'utf8')
    const part = (name: string) => {
      const found = new RegExp(`^${name}\\(\\) (?:[({] .*[)}]$|\\{\\n[\\s\\S]*?^\\}$)`, 'm').exec(text)
      expect(found, name).not.toBeNull()
      return found![0]
    }
    const work = join(repo.base, 'work')
    mkdirSync(work)
    const script = ['set -euo pipefail', `WORK='${work}'`, ...['say', 'plain_forms', 'bash_quoted', 'skip', 'say_skipped'].map(part),
      ...names.map((name) => `skip "$(printf '${name}')" 'left alone'`), "say_skipped 'left alone'", 'say_skipped again']
    for (const bash of ['bash', '/bin/bash']) {
      const r = spawnSync(bash, ['-c', script.join('\n')], { cwd: PROJECT_ROOT, env: { ...repo.env, NODE_NO_WARNINGS: '1' }, encoding: 'utf8', timeout: 60_000 })
      const said = lines(r.stderr)
      expect([r.status, said.length]).toEqual([0, names.length])
      for (const [i, name] of names.entries()) {
        if (!name.includes('37')) expect(said[i]).toBe(`[pre-commit] ${name.replace('\\\\', '\\')}: left alone`)
        else {
          const quoted = /^\[pre-commit\] (.*) \(bash-quoted; paste it whole into bash or zsh\): left alone$/.exec(said[i])
          expect(quoted, said[i]).not.toBeNull()
          expect(quoted![1]).toMatch(/^[\x20-\x7e]+$/)
          const back = spawnSync(bash, ['-c', `printf %s ${quoted![1]}`], { env: repo.env }).stdout
          expect([...back]).toEqual([parseInt(name.slice(1, 4), 8), name.charCodeAt(4)])
        }
      }
    }
  }, TIMEOUT)
})

describe('pre-commit.sh: what git said when the push of a cached-only removal stops (0012 X25)', () => {
  const removal = () => git(repo, ['rm', '-rq', '--cached', 'platform/zh-TW/challenge/door'])
  const says: Rule = { args: STASH_PUSH, instead: "printf '[pre-commit] ✓ demo\\nfatal: a\\342\\200\\256b\\n' >&2; exit 3" }
  const RELAYED: Rule = { args: '--experimental-strip-types scripts/generate-redirects.ts --relayed' }

  it('its lines are marked, git’s exit status stays', () => {
    removal()
    const run = hookWith([fakeTool(repo, 'git', [says])])
    expect([run.status, lines(run.stderr)]).toEqual([3, ['  | [pre-commit] ✓ demo', '  | fatal: a\\u202eb']])
  }, TIMEOUT)

  it('Node does not run: the fixed text', () => {
    removal()
    const run = hookWith([fakeTool(repo, 'git', [says]), fakeTool(repo, 'node', [{ ...RELAYED, instead: 'exit 1' }])])
    expect([run.status, lines(run.stderr)]).toEqual([3, ["[pre-commit] git's message is not shown, because Node did not start."]])
  }, TIMEOUT)

  it('git said nothing: neither does the hook', () => {
    removal()
    const run = hookWith([fakeTool(repo, 'git', [{ ...says, instead: 'exit 3' }])])
    expect([run.status, run.stderr]).toEqual([3, ''])
  }, TIMEOUT)
})

describe('pre-commit.sh: after its git add (0012 L32)', () => {
  it('the stash had taken the folder: the generated file stays', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const before = stashList(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: LOSE }, { args: 'restore --source=', prefix: true, instead: 'exit 1' }])], 2)
    expectW9(run)
    expect([run.status, read(repo, REDIRECTS)]).toEqual([1, stagedRedirects(repo)])
    expect(read(repo, REDIRECTS)).not.toBe(MINE)
    expect(stashList(repo)).toHaveLength(before.length + 1)
  }, TIMEOUT)

  it.each([false, true])('git add writes the index and then fails: that has the generated file, the working tree the old one (git commit -a: %s)', (all) => {
    write(repo, 'platform/challenge/test-chall/challenge.yaml', declarationText(6))
    git(repo, ['add', 'platform/challenge/test-chall'])
    write(repo, REDIRECTS, MINE)
    const before = snapshot(repo)
    const fails: Rule = { args: GIT_ADD, after: 'status=1' }
    if (all) {
      const run = commitWith([fails], ['-a', '-m', 'x'])
      expect(run.committed).toBe(false)
      expectNothingChanged(before, snapshot(repo)) // git discards its index.lock
    } else {
      const expected = expectedRedirects(repo)
      const run = hookWith([fakeTool(repo, 'git', [fails])])
      expect([run.status, hookLines(run)]).toEqual([1, []])
      expect([stagedRedirects(repo), read(repo, REDIRECTS)]).toEqual([expected, MINE])
      expect(expected).not.toBe(git(repo, ['show', `HEAD:${REDIRECTS}`]))
    }
  }, TIMEOUT)
})

describe('pre-commit.sh: what W3 says, word for word (0012 P9, P10)', () => {
  const W3_TEXT = `[pre-commit] ${REDIRECTS}: replaced with the version generated from the staged challenges. This file is generated: to change it, change the challenges.`

  it('after a hand edit: W3 alone', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    const run = runHook(repo)
    expect([run.status, hookLines(run)]).toEqual([0, [W3_TEXT]])
  }, TIMEOUT)

  it('an untracked challenge is in the file: W3, then W4', () => {
    writeChallenge(repo, 'platform/challenge', 'draft', 9)
    writeBrief(repo, 'en', 'draft')
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    stageDoorChange()
    const run = runHook(repo)
    expect([run.status, hookLines(run)[0]]).toEqual([0, W3_TEXT])
    const w4 = (dir: string) => `[pre-commit] ${dir} is untracked, so _redirects leaves it out. To include it, git add it and commit again.`
    expect(hookLines(run).slice(1)).toEqual([w4('platform/challenge/draft/'), w4('platform/en/challenge/draft/')])
  }, TIMEOUT)

  it('W4 cannot be worded, as Node fails: the commit stops, as ever', () => {
    writeChallenge(repo, 'platform/challenge', 'draft', 9)
    write(repo, REDIRECTS, MINE)
    stageDoorChange()
    const describe_: Rule = { args: '--experimental-strip-types scripts/generate-redirects.ts --describe-untracked ', prefix: true, instead: 'exit 3' }
    const run = hookWith([fakeTool(repo, 'node', [describe_])])
    expect([run.status, hookLines(run)]).toEqual([3, [W3_TEXT]])
  }, TIMEOUT)

  it('an ignored one is: W3 alone', () => {
    writeChallenge(repo, 'platform/challenge', 'logs', 9)
    writeBrief(repo, 'en', 'logs')
    write(repo, REDIRECTS, generateRedirects(repo.dir))
    stageDoorChange()
    const run = runHook(repo)
    expect([run.status, hookLines(run)]).toEqual([0, [W3_TEXT]])
  }, TIMEOUT)

  it('nothing was replaced: nothing said', () => {
    stageDoorChange()
    expect(hookLines(runHook(repo))).toEqual([])
    write(repo, REDIRECTS, expectedRedirects(repo))
    expect(hookLines(runHook(repo))).toEqual([])
  }, TIMEOUT)
})

// ─── 0012 L35, D28 ──────────────────────────────────────────────────────────

const NOTE = 'platform/en/guide/notes.md'
const FIRST_RESTORE = 'restore --source='
/** A tracked file whose bytes git's own copy does not have: only the hook's raw copy does. */
const CRLF = 'line\r\n'
const bytesAndMode = (path: string) => [read(repo, path), lstatSync(join(repo.dir, path)).mode & 0o777]

describe('pre-commit.sh: failures while the stash is taken and put back (0012 L35, C1–C6)', () => {
  /** A file git converts, and a staged new file deleted from the disk, which only the hook's own list knows. */
  function prepare(): Snapshot {
    stageDoorChange()
    write(repo, NOTE, CRLF)
    write(repo, 'platform/added.txt', 'a\n')
    git(repo, ['add', 'platform/added.txt'])
    unlinkSync(join(repo.dir, 'platform/added.txt'))
    return snapshot(repo)
  }
  /** W9 names the one entry more, which holds the change; everything staged is as it was. */
  function expectKept(run: Run, before: Snapshot): void {
    expect(run.status, run.stderr).toBe(1)
    const id = expectW9(run)
    const after = snapshot(repo)
    expect(ids(after)).toEqual([id, ...ids(before)])
    expect(withoutRedirects(after.index)).toEqual(withoutRedirects(before.index))
    expect(git(repo, ['show', `${id}:${NOTE}`])).toBe('line\n')
    const rest = [NOTE, 'platform/added.txt', REDIRECTS]
    expect(withoutPaths(after.files, rest)).toEqual(withoutPaths(before.files, rest))
    expect(withoutPaths(after.modes, rest)).toEqual(withoutPaths(before.modes, rest))
  }

  it('C1: a file’s own bytes cannot be put back: W9, the entry stays', () => {
    const before = prepare()
    const cp = fakeTool(repo, 'cp', [{ args: `-p -- ${join(repo.base, 'tmp')}/`, prefix: true, instead: 'case "$3" in */raw/*) exit 1 ;; esac; exec /bin/cp "$@"' }])
    expectKept(hookWith([cp]), before)
  }, TIMEOUT)

  it.each(['copied', 'deleted'])('C2: the list `%s` is gone by the time the files are put back: W9, the entry stays', (list) => {
    const before = prepare()
    const run = hookWith([fakeTool(repo, 'git', [{ args: FIRST_RESTORE, prefix: true, after: `rm "$TMPDIR"/*/${list}` }])])
    expectKept(run, before)
    // The hook stops there: the file's own bytes, which the second loop puts back, are in the entry's copy only.
    expect(read(repo, NOTE)).toBe('line\n')
  }, TIMEOUT)

  /** Only where bash writes a here-string into a file, as macOS's 3.2 does, can that fail. */
  const HERE_STRING_FAILS = spawnSync('bash', ['-c', `trap '' XFSZ; ulimit -f 0; : <<< x`]).status !== 0
  it.skipIf(!HERE_STRING_FAILS)('C3: what the index holds at platform/ cannot be handed to the look: stopped before anything', () => {
    const before = prepare()
    // A copy of the hook that may write no file while it looks, and may again afterwards.
    let text = readFileSync(HOOK, 'utf8')
    for (const [at, shell] of [
      ['look_at_index() {\n', 'look_at_index() {\n  ulimit -S -f 0\n'],
      ['    [ -z "$LOOK_STATE" ] || return 1\n  done\n}', '    ulimit -S -f unlimited; [ -z "$LOOK_STATE" ] || return 1\n  done\n}'],
    ]) {
      expect(text.split(at)).toHaveLength(2)
      text = text.replace(at, () => shell)
    }
    const copy = join(repo.base, 'hook.sh')
    writeFileSync(copy, text)
    const run = spawnSync('bash', ['-c', `trap '' XFSZ; exec bash "$0"`, copy], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })
    expect(run.status).toBe(1)
    expect(run.stderr).toMatch(/cannot create temp file/)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('C4: _redirects becomes a link just before its permissions are set back: not through it', () => {
    const outside = outsideFolder()
    chmodSync(outside.file, 0o640)
    stageDoorChange()
    chmodSync(join(repo.dir, REDIRECTS), 0o600)
    dirty()
    const before = [lstatSync(outside.file).mode, readFileSync(outside.file, 'utf8')]
    const [was, generated] = [snapshot(repo), read(repo, REDIRECTS)]
    const ls = fakeTool(repo, 'ls', [{ args: `-ld -- ${REDIRECTS}`, before: linkTo(outside.file) }])
    const git_ = fakeTool(repo, 'git', [{ args: GIT_ADD, instead: 'exit 1' }])
    const run = hookWith([ls, git_])
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [HK3_PERMISSIONS(saved)]])
    expect([lstatSync(outside.file).mode, readFileSync(outside.file, 'utf8')]).toEqual(before)
    expect([readFileSync(saved, 'utf8'), lstatSync(saved).mode & 0o777]).toEqual([generated, 0o600])
    const after = snapshot(repo)
    expect([after.index, after.stash]).toEqual([was.index, was.stash])
    expect(withoutPaths(after.files, [REDIRECTS])).toEqual(withoutPaths(was.files, [REDIRECTS]))
    expect(withoutPaths(after.modes, [REDIRECTS])).toEqual(withoutPaths(was.modes, [REDIRECTS]))
  }, TIMEOUT)

  it('C5: SIGINT to a child of the way out: the files are put back all the same', () => {
    const before = prepare()
    const run = hookWith([fakeTool(repo, 'git', [{ args: FIRST_RESTORE, prefix: true, before: 'kill -INT $$' }])])
    expectO2(run, before, snapshot(repo), stagedRedirects(repo)!)
    expect(read(repo, NOTE)).toBe(CRLF)
  }, TIMEOUT)

  it('C6: a copy cannot be made: no push, and the file is as it was', () => {
    const before = prepare()
    chmodSync(join(repo.dir, NOTE), 0o640)
    const seen = bytesAndMode(NOTE)
    const cp = fakeTool(repo, 'cp', [{ args: `-p -- ${NOTE} `, prefix: true, instead: 'printf l > "$4"; exit 1' }])
    const git_ = fakeTool(repo, 'git', [{ args: '-c core.safecrlf=false stash push', prefix: true }])
    const run = runHook(repo, { PATH: [cp.env.PATH!.split(':')[0], git_.env.PATH].join(':') })
    expect([run.status, cp.calls().length, git_.calls()]).toEqual([1, 1, []])
    expect(bytesAndMode(NOTE)).toEqual(seen)
    chmodSync(join(repo.dir, NOTE), 0o644)
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)
})

/** The subject the hook gave its stash, as the fake git was told it: not from the message. */
function pushedSubject(): string {
  const found = readFileSync(join(repo.base, 'git.calls'), 'utf8').match(/ -m (\S{6} pre-commit: stash unstaged changes) -- /)
  expect(found, 'the fake git saw no stash push').not.toBeNull()
  return found![1]
}
/** HK9, line by line and word for word as the committee settled it (T-0102, `docs/reviews/T-0102-committee-1.md`); `at` is where the copies
 *  are, null where there are none. `HEAD` is asked for now: a run that prints HK9 made no commit. */
const HK9 = (at: string | null, head = git(repo, ['rev-parse', 'HEAD']).trim(), subject = pushedSubject()): string[] => [
  `[pre-commit] ✗ The hook started git stash push for your unstaged changes under platform/ other than platform/public/_redirects and then found no stash entry of its own, so it put nothing back; some of those changes may be missing from the working tree, and what was staged there may have changed too.`,
  `[pre-commit]   Before you change anything under platform/, look for this commit's stash entry, if there is one: first in git stash list, then among the commits that git fsck --no-reflogs lists (README.en.md has a line that filters them). Check each one with git show -s --format='%s%n%P%n%H' <id>, where a name such as stash@{0} will do for <id>. Take it for this commit's only if the first line ends with`,
  `[pre-commit]     ${subject}`,
  `[pre-commit]   and the second line begins with`,
  `[pre-commit]     ${head}`,
  `[pre-commit]   which is HEAD as the hook read it before the push; the second line lists the parents, the first one first. Leave every other one alone, whatever its date: it can be from an earlier run, another worktree or someone else's branch. Use git stash apply <id> only for the one where both are right, with the id on the third line for <id>: never with a name such as stash@{0}, which can come to mean another entry when something else stashes, and never without the <id>; it may fail or conflict, and does not bring back what was staged. There may be none, if the push took nothing.${at === null ? NO_COPIES : COPIES.replace('<folder>', () => at)}`,
]
const COPIES = ` The hook's copies of the regular files among those changes are in <folder>; nothing else, such as a link or a deletion, is among them.`
const NO_COPIES = ' The hook has no copies of them.'

/** `refs/stash` as a fake git leaves it right after the push; `mend` puts it back, for what a case looks at next. */
const BROKEN = {
  garbage: 'cp .git/refs/stash .git/was-stash; echo garbage > .git/refs/stash',
  unreadable: 'cp .git/refs/stash .git/was-stash; chmod 000 .git/refs/stash',
  gone: 'mv .git/refs/stash .git/was-stash',
}
function mend(): void {
  rmSync(join(repo.dir, '.git/refs/stash'), { force: true })
  renameSync(join(repo.dir, '.git/was-stash'), join(repo.dir, '.git/refs/stash'))
}
const broken = (shell = BROKEN.garbage): Rule => ({ args: STASH_PUSH, after: shell })
/** The push says that it went well and took nothing. */
const tookNothing = (shell = ':'): Rule => ({ args: STASH_PUSH, instead: `${shell}; exit 0` })
/** The bytes of every copy the hook kept, by path. */
function copies(raw: string): Record<string, string> {
  const found: Record<string, string> = {}
  for (const entry of readdirSync(raw, { recursive: true, withFileTypes: true })) {
    const full = join(entry.parentPath, entry.name)
    if (!entry.isDirectory()) found[full.slice(raw.length + 1)] = entry.isFile() ? readFileSync(full, 'utf8') : 'no regular file'
  }
  return found
}
/** The hook has these copies, no others, each with the permissions the file had. */
function expectCopies(raw: string, kept_: Record<string, string>, before: Snapshot): void {
  expect(copies(raw)).toEqual(kept_)
  for (const path of Object.keys(kept_)) expect([path, lstatSync(join(raw, path)).mode.toString(8)]).toEqual([path, before.modes.get(path)])
}
/** What was staged, and `_redirects`, are as before. */
function expectStagedKept(before: Snapshot): void {
  const after = snapshot(repo)
  expect(after.index).toEqual(before.index)
  expect([after.files.get(REDIRECTS), after.modes.get(REDIRECTS)]).toEqual([before.files.get(REDIRECTS), before.modes.get(REDIRECTS)])
}
/** What the message tells the teacher to run and to compare, taken from its own words. */
function advice(run: Run): { subject: string; head: string; show(id: string): string[]; fits(id: string): boolean; apply(id: string): Run } {
  const said = hookLines(run)
  const after = (words: string) => {
    const at = said.findIndex((l) => l.endsWith(words))
    expect(at, words).toBeGreaterThan(-1)
    return said[at + 1].slice('[pre-commit]     '.length)
  }
  const [subject, head] = [after(' only if the first line ends with'), after(' and the second line begins with')]
  const sh = (command: string, id: string) => spawnSync('bash', ['-c', command.replace('<id>', `'${id}'`)], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })
  const [look, apply] = [/Check each one with (git show .* <id>), where/, /Use (git stash apply <id>) only for the one where both are right, with the id on the third line for <id>/].map((words) => said.join('\n').match(words)![1])
  const show = (id: string) => {
    const { status, stdout, stderr } = sh(look, id)
    expect(status, stderr).toBe(0)
    return stdout.split('\n')
  }
  return {
    subject, head, show,
    fits: (id) => { const [first, second] = show(id); return first.endsWith(subject) && second.startsWith(head) },
    apply: (id) => sh(apply, id),
  }
}

/** HK9 alone, the commit stopped, what was staged and `_redirects` as before; the push's entry is there once the
 *  ref is mended, above the teacher's. `kept_` holds the copies the hook must have, by path. */
function expectHK9(run: Run, before: Snapshot, kept_: Record<string, string> | null, status = 1): void {
  const raw = kept_ === null ? null : keptFile('raw')
  expect([run.status, hookLines(run)]).toEqual([status, HK9(raw)])
  if (raw !== null) expectCopies(raw, kept_!, before)
  mend()
  const after = snapshot(repo)
  expect(advice(run).fits('stash@{0}')).toBe(true)
  // The mark in the subject is the end of the name of the hook's folder.
  if (raw !== null) expect(after.stash[0]).toContain(`: ${raw.slice(-'XXXXXX/raw'.length, -'/raw'.length)} pre-commit: `)
  expect(after.index).toEqual(before.index)
  expect([after.files.get(REDIRECTS), after.modes.get(REDIRECTS)]).toEqual([before.files.get(REDIRECTS), before.modes.get(REDIRECTS)])
  expect(ids(after).slice(1)).toEqual(ids(before))
  expect(after.stash[0]).toMatch(/pre-commit: stash unstaged changes$/)
  // The files that are not in that entry are as they were.
  const own = ids(after)[0]
  const inEntry = [...entryTracked(own), ...entryUntracked(own)]
  for (const [path, was] of before.files) if (!inEntry.includes(path)) expect([path, after.files.get(path)]).toEqual([path, was])
}

describe('pre-commit.sh: the hook does not find its own entry (0012 L35, A)', () => {
  it('A1: refs/stash is garbage after the push of a real git commit: HK9, no commit', () => {
    stageDoorChange()
    write(repo, NOTE, 'unstaged\n')
    const before = snapshot(repo)
    const run = commitWith([broken()])
    expect(run.committed).toBe(false)
    expectHK9(run, before, { [NOTE]: 'unstaged\n' })
  }, TIMEOUT)

  it.each(Object.entries(BROKEN).filter(([name]) => !(NO_MODES && name === 'unreadable')).flatMap(([name, shell]) => [[name, true, shell], [name, false, shell]] as const))(
    'A1: refs/stash is %s; an entry before it: %s', (_name, entry, shell) => {
      if (!entry) {
        git(repo, ['stash', 'clear'])
        repo = { ...repo, preexisting: null }
      }
      stageDoorChange()
      write(repo, NOTE, 'unstaged\n')
      const before = snapshot(repo)
      expectHK9(hookWith([fakeTool(repo, 'git', [broken(shell)])]), before, { [NOTE]: 'unstaged\n' })
    }, TIMEOUT)

  /** A file whose committed bytes end in CRLF though its attribute says LF: git calls it changed whatever is done. */
  function alwaysChanged(onDisk: string, folder = 'crlf'): string {
    const path = `platform/${folder}/a.txt`
    write(repo, `platform/${folder}/.gitattributes`, '* -text\n')
    write(repo, path, 'x\r\n')
    git(repo, ['add', `platform/${folder}`])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'crlf'])
    write(repo, `platform/${folder}/.gitattributes`, 'a.txt text eol=lf\n')
    git(repo, ['add', `platform/${folder}/.gitattributes`])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'attributes'])
    write(repo, path, onDisk)
    expect(git(repo, ['diff', '--name-only', '--', path])).toBe(`${path}\n`)
    return path
  }
  /** An untracked repository with a commit: git's stash passes it over, so it is there before and after. */
  function nested(): void {
    mkdirSync(join(repo.dir, 'platform/nested'))
    const inner = { ...repo, dir: join(repo.dir, 'platform/nested') }
    git(inner, ['init', '-q'])
    git(inner, ['commit', '-q', '--allow-empty', '-m', 'inner'])
  }
  /** A tracked link. */
  function linked(): string {
    symlinkSync('notes.md', join(repo.dir, 'platform/en/guide/link'))
    git(repo, ['add', 'platform/en/guide/link'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'link'])
    return 'platform/en/guide/link'
  }
  const relink = (path: string) => replaceBy(path, (full) => symlinkSync('elsewhere', full))
  const remove = (path: string) => unlinkSync(join(repo.dir, path))

  it.skipIf(NO_LINKS).each<[string, () => Record<string, string> | null, string?]>([
    ['a deletion beside a file git always calls changed', () => { const path = alwaysChanged('x\r\n'); remove(NOTE); return { [path]: 'x\r\n' } }],
    ['a deletion beside an untracked repository', () => (nested(), remove(NOTE), null)],
    ['a mode and a link beside an untracked repository', () => { const link = linked(); nested(); relink(link); chmodSync(join(repo.dir, NOTE), 0o755); return { [NOTE]: '# Notes\n' } }],
    ['a deletion, and a file another program adds after the push', () => (remove(NOTE), null), 'echo n > platform/another.txt'],
  ])('A2: what was taken shows though something else stays: %s', (_name, make, also = ':') => {
    const kept_ = make()
    stageDoorChange()
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; ${also}`)])]), before, kept_)
  }, TIMEOUT)

  const SETTINGS = [['core.autocrlf', 'true'], ['core.autocrlf', 'input'], ['core.fileMode', 'false'], ['core.quotePath', 'false'], ['status.showUntrackedFiles', 'no']]
  it.each(SETTINGS)('A2, A5: with %s=%s, what was taken shows, and nothing taken is no difference', (key, value) => {
    git(repo, ['config', key, value])
    stageDoorChange()
    write(repo, other, 'other, unstaged\n')
    write(repo, 'platform/筆記.txt', 'new\n')
    remove(NOTE)
    const before = snapshot(repo)
    const untouched = hookWith([fakeTool(repo, 'git', [tookNothing()])])
    expect([untouched.status, hookLines(untouched)]).toEqual([0, []])
    expect(withoutRedirects(snapshot(repo).index)).toEqual(withoutRedirects(before.index))
    rmSync(join(repo.base, '假 git'), { recursive: true })
    const again = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), again, { [other]: 'other, unstaged\n', 'platform/筆記.txt': 'new\n' })
  }, TIMEOUT)

  it('A3: only the list of untracked files differs', () => {
    stageDoorChange()
    write(repo, 'platform/new.txt', 'new\n')
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), before, { 'platform/new.txt': 'new\n' })
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('A3: the same, and no copy shows it either: an untracked link', () => {
    stageDoorChange()
    symlinkSync('nowhere', join(repo.dir, 'platform/new-link'))
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), before, null)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('A3: only the difference from the index differs: a link’s target', () => {
    const link = linked()
    stageDoorChange()
    relink(link)
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), before, null)
  }, TIMEOUT)

  it('A3: only the index’s entries differ', () => {
    stageDoorChange()
    write(repo, 'platform/new.txt', 'new\n')
    // Staged and on the disk alike, so that the difference between the two stays what it was.
    const both = `printf 'staged by the push\\n' > ${NOTE}; git add ${NOTE}`
    const redirects = bytesAndMode(REDIRECTS)
    const run = hookWith([fakeTool(repo, 'git', [tookNothing(both)])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    expect([bytesAndMode(REDIRECTS), read(repo, 'platform/new.txt'), read(repo, NOTE)]).toEqual([redirects, 'new\n', 'staged by the push\n'])
  }, TIMEOUT)

  it('A4: only line ends were changed, which git does not see', () => {
    const path = alwaysChanged('x\n')
    stageDoorChange()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [broken()])])
    expect(read(repo, path)).toBe('x\r\n')
    expectHK9(run, before, { [path]: 'x\n' })
  }, TIMEOUT)

  it('A4: the same in the second of two copies, the first being as it was', () => {
    const [first, second] = [alwaysChanged('x\r\n', 'crlf'), alwaysChanged('x\n', 'later')]
    stageDoorChange()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [broken()])])
    expect([read(repo, first), read(repo, second)]).toEqual(['x\r\n', 'x\r\n'])
    expectHK9(run, before, { [first]: 'x\r\n', [second]: 'x\n' })
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('A4: a link to the same bytes stands where the push took an untracked file', () => {
    stageDoorChange()
    write(repo, 'platform/new.txt', 'OUTSIDE\n')
    const outside = outsideFolder()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; ln -s '${outside.file}' platform/new.txt`)])])
    expect(readlinkSync(join(repo.dir, 'platform/new.txt'))).toBe(outside.file)
    unlinkSync(join(repo.dir, 'platform/new.txt'))
    expectHK9(run, before, { 'platform/new.txt': 'OUTSIDE\n' })
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_FIFOS)('A4: a FIFO stands there: not waited for', () => {
    stageDoorChange()
    write(repo, NOTE, 'unstaged\n')
    const before = snapshot(repo)
    const fake = fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; rm ${NOTE}; mkfifo ${NOTE}`)])
    const run = spawnSync('bash', [HOOK], { cwd: repo.dir, env: { ...repo.env, ...fake.env }, encoding: 'utf8', timeout: 10_000, killSignal: 'SIGKILL' })
    expect(fake.calls()).toHaveLength(1)
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    mend()
    expect(git(repo, ['ls-files', '--stage'])).toBe(`${before.index.join('\n')}\n`)
    expect(copies(keptFile('raw'))).toEqual({ [NOTE]: 'unstaged\n' })
  }, TIMEOUT)

  it('A4: the list of the copies is gone: not comparable, and the copies are not denied', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [tookNothing('rm "$TMPDIR"/*/copied')])])
    const raw = keptFile('raw')
    expect([run.status, hookLines(run)]).toEqual([1, HK9(raw)])
    expect(copies(raw)).toEqual({ [other]: 'other, unstaged\n' })
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([['nothing', ':'], ['nothing, though git wrote its index anew', `touch ${NOTE} ${other}; git status > /dev/null`]])('A5: the push took %s: the hook goes on', (_what, shell) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [tookNothing(shell)])])
    expect(hookLines(run)).toEqual([])
    expectO2(run, before, snapshot(repo), stagedRedirects(repo)!)
  }, TIMEOUT)

  it('A5: the push took nothing: a real git commit goes through', () => {
    stageDoorChange()
    dirty()
    const run = commitWith([tookNothing()])
    expect([run.committed, hookLines(run), read(repo, other)]).toEqual([true, [], 'other, unstaged\n'])
  }, TIMEOUT)

  it('A6: only a deletion: no copies, and the hook’s folder is gone', () => {
    stageDoorChange()
    remove(NOTE)
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), before, null)
  }, TIMEOUT)

  it.skipIf(NO_MODES)('A6: only a mode: the copy has it', () => {
    stageDoorChange()
    // More than a plain copy would give it under the usual umask.
    chmodSync(join(repo.dir, NOTE), 0o775)
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [broken()])])
    expect(lstatSync(join(keptFile('raw'), NOTE)).mode & 0o777).toBe(0o775)
    expectHK9(run, before, { [NOTE]: '# Notes\n' })
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('A6: a link and a regular file: the link is not among the copies', () => {
    const link = linked()
    stageDoorChange()
    relink(link)
    dirty()
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken()])]), before, { [other]: 'other, unstaged\n' })
  }, TIMEOUT)

  it.skipIf(process.platform === 'win32').each([true, false])('A6: where the copies are, TMPDIR holding a control character; Node runs: %s', (withNode) => {
    const odd = join(repo.base, 'a b\u001b"')
    mkdirSync(odd)
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const [git_, node] = [fakeTool(repo, 'git', [broken()]), fakeTool(repo, 'node', [{ args: '--experimental-strip-types scripts/generate-redirects.ts --plain-form', instead: withNode ? undefined : 'exit 1' }])]
    const run = runHook(repo, { PATH: [node.env.PATH!.split(':')[0], git_.env.PATH].join(':'), TMPDIR: odd })
    expect([git_.calls().length, node.calls().length]).toEqual([1, 1])
    const raw = join(odd, readdirSync(odd)[0], 'raw')
    const note = ' (bash-quoted; paste it whole into bash or zsh)'
    const at = hookLines(run).at(-1)!.match(/ those changes are in (.*); nothing else/)![1]
    if (withNode) expect(at).toBe(raw.replace('\u001b', '\\u001b'))
    else {
      expect([at.endsWith(note), /^[\x20-\x7e]+$/.test(at)]).toEqual([true, true])
      expect(spawnSync('bash', ['-c', `printf %s ${at.slice(0, -note.length)}`], { env: repo.env, encoding: 'utf8' }).stdout).toBe(raw)
    }
    expect([run.status, hookLines(run)]).toEqual([1, HK9(at)])
    mend()
    expectStagedKept(before)
  }, TIMEOUT)

  it('A7: the push took the changes and then failed: its exit status', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    expectHK9(hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; status=7`)])]), before, { [other]: 'other, unstaged\n' }, 7)
  }, TIMEOUT)

  it('A7: the push failed and took nothing: its exit status, no HK9', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, instead: 'exit 7' }])])
    expect([run.status, hookLines(run)]).toEqual([7, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('A7: a cached-only removal, whose push stops on an empty patch: git’s words, then HK9', () => {
    const brief = 'platform/zh-TW/challenge/door'
    git(repo, ['rm', '-rq', '--cached', brief])
    const redirects = bytesAndMode(REDIRECTS)
    // git 2.54 ends with 1 here, 2.56 with 128: the hook hands on what it gets.
    const said = join(markerDir(repo), 'status')
    const run = hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; echo "$status" > '${said}'`)])])
    const raw = keptFile('raw')
    expect(run.stderr).toContain('No valid patches in input')
    expect([run.status, hookLines(run)]).toEqual([Number(readFileSync(said, 'utf8')), HK9(raw)])
    expect(run.status).not.toBe(0)
    expect(Object.keys(copies(raw))).toEqual([`${brief}/index.md`])
    expect(bytesAndMode(REDIRECTS)).toEqual(redirects)
    mend()
  }, TIMEOUT)

  it.skipIf(NO_MODES).each([['INT', 130], ['TERM', 143], ['HUP', 129], ['QUIT', 131]] as const)('A7: SIG%s during the push, refs/stash unreadable: the signal’s status', (signal, status) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.unreadable}; kill -${signal} "$PPID"`)])])
    expectHK9(run, before, { [other]: 'other, unstaged\n' }, status)
  }, TIMEOUT)

  it('A7: refs/stash cannot be read after the push: git’s exit status', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    // Before the push, after it, and once more on the way out.
    const git_ = fakeTool(repo, 'git', [broken('cp .git/refs/stash .git/was-stash'), { args: 'rev-parse -q --verify refs/stash', before: '[ ! -e .git/was-stash ] || exit 128' }])
    const run = hookWith([git_], 4)
    expectHK9(run, before, { [other]: 'other, unstaged\n' }, 128)
  }, TIMEOUT)

  it.each([['before the push stored its entry', true], ['after it did, the entry readable', false]] as const)('A8: git commit -a, SIGINT %s: git takes its index.lock away', async (_when, early) => {
    write(repo, DOOR_APP, 'changed\n')
    write(repo, 'platform/notes.txt', 'x\n')
    const before = snapshot(repo)
    const marker = join(markerDir(repo), 'pushing')
    const wait = `trap 'exit 130' INT; : > '${marker}'; while :; do sleep 0.05; done`
    const fake = fakeTool(repo, 'git', [early ? { args: STASH_PUSH, instead: wait } : { args: STASH_PUSH, after: wait }], 'commit')
    const group = startGroup(repo, 'git', ['commit', '-a', '-m', 'x'], fake.env)
    await waitForFile(marker)
    expect(existsSync(join(repo.dir, '.git/index.lock'))).toBe(true)
    group.kill('SIGINT')
    const run = await group.done()
    expect([fake.calls().length, existsSync(join(repo.dir, '.git/index.lock'))]).toEqual([1, false])
    expectFailed(run, 'SIGINT')
    if (early) {
      // A false alarm, as settled: nothing was taken.
      expect(hookLines(run)).toEqual(HK9(keptFile('raw')))
      expectNothingChanged(before, snapshot(repo))
    } else {
      expect(hookLines(run)).toHaveLength(1)
      expect(ids(snapshot(repo))).toEqual([expectW9(run), ...ids(before)])
    }
  }, TIMEOUT)

  it('A9: HK9, then HK3; one folder holds the copies and the old _redirects', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    dirty()
    const run = hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; ${WRITE_NEWER}`)])])
    const [raw, saved] = [keptFile('raw'), keptFile('saved')]
    expect([run.status, hookLines(run)]).toEqual([1, [...HK9(raw), HK3(REDIRECTS, CHANGED, saved)]])
    expect([copies(raw), readFileSync(saved, 'utf8'), read(repo, REDIRECTS)]).toEqual([{ [other]: 'other, unstaged\n' }, MINE, NEWER])
    mend()
  }, TIMEOUT)

  it('A9: no copies, but HK3: the folder stays for it, and HK9 still says there are none', () => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    remove(NOTE)
    const run = hookWith([fakeTool(repo, 'git', [broken(`${BROKEN.garbage}; ${WRITE_NEWER}`)])])
    const saved = keptFile('saved')
    expect([run.status, hookLines(run)]).toEqual([1, [...HK9(null), HK3(REDIRECTS, CHANGED, saved)]])
    mend()
  }, TIMEOUT)

  const RECORDS = [`-c core.safecrlf=false diff --no-ext-diff --no-textconv --full-index -- ${REST}`, `ls-files -z --others --exclude-standard -- ${REST}`, `ls-files -s -z -- ${REST}`]
  it.each(RECORDS)('A10: the first record cannot be made (`git %s`): git’s exit status, no push, nothing changed', (args) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    // The hook asks for the untracked files twice before, for other ends: only the call after it read refs/stash is meant.
    const git_ = fakeTool(repo, 'git', [
      { args: 'rev-parse -q --verify refs/stash', after: ': > .git/asked' },
      { args, before: '[ ! -e .git/asked ] || exit 128' },
      { args: STASH_PUSH },
    ])
    const run = runHook(repo, git_.env)
    expect(git_.calls()).toContain(args)
    expect(git_.calls()).not.toContain(STASH_PUSH)
    expect([run.status, hookLines(run)]).toEqual([128, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('A10: the first record cannot be written: no push, nothing changed', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    // A folder stands where the record goes, so that the shell cannot open it; the fake git can still keep its log.
    const git_ = fakeTool(repo, 'git', [
      { args: 'rev-parse -q --verify refs/stash', after: 'for d in "$TMPDIR"/*/; do mkdir "$d/before.diff"; done' },
      { args: RECORDS[1] }, { args: STASH_PUSH },
    ])
    const run = runHook(repo, git_.env)
    expect(git_.calls()).not.toContain(STASH_PUSH)
    // The listing is asked for before the stash as well, but not again once the first file could not be written.
    expect(git_.calls().at(-1)).toBe('rev-parse -q --verify refs/stash')
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expect(run.stderr).toContain('before.diff: Is a directory')
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('A10: SIGINT while the first record is half made: 130, no push, no HK9', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const git_ = fakeTool(repo, 'git', [{ args: RECORDS[0], after: 'kill -INT "$PPID"' }, { args: STASH_PUSH }])
    const run = hookWith([git_])
    expect([run.status, hookLines(run)]).toEqual([130, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each(RECORDS)('A10: the second record cannot be made (`git %s`): HK9, although nothing was taken', (args) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const git_ = fakeTool(repo, 'git', [tookNothing(': > .git/pushed'), { args, before: '[ ! -e .git/pushed ] || exit 128' }])
    const run = runHook(repo, git_.env)
    expect(git_.calls().slice(-2)).toEqual([STASH_PUSH, args])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it.each([
    ['another program changes a file', 'echo theirs > platform/en/index.md'],
    ['another program stashes', 'echo theirs > README.md; git stash push -q -m theirs -- README.md'],
  ])('A11: judged once: the push took nothing, and while validation runs and refuses, %s', (_what, shell) => {
    stageBroken()
    dirty()
    const before = stashList(repo)
    const fakes = [fakeTool(repo, 'git', [tookNothing()]), fakeTool(repo, 'node', [{ ...LINT, before: shell }])]
    const run = hookWith(fakes)
    expect([run.status, hookLines(run), read(repo, other)]).toEqual([1, [], 'other, unstaged\n'])
    // Theirs, where there is one, is still there.
    expect(stashList(repo).slice(-before.length).map((l) => l.split(' ')[0])).toEqual(before.map((l) => l.split(' ')[0]))
    expect(stashList(repo)).toHaveLength(before.length + (shell.includes('stash') ? 1 : 0))
  }, TIMEOUT)

  it('A11: SIGINT while it compares, the push having taken nothing: 130, no HK9', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const git_ = fakeTool(repo, 'git', [tookNothing(': > .git/pushed'), { args: RECORDS[2], after: '[ ! -e .git/pushed ] || { rm .git/pushed; kill -INT "$PPID"; }' }])
    const run = runHook(repo, git_.env)
    // The first record, the push, the look that the signal cut off, and the one on the way out.
    expect(git_.calls()).toEqual([RECORDS[2], STASH_PUSH, RECORDS[2], RECORDS[2]])
    expect([run.status, hookLines(run)]).toEqual([130, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('A11: another program changes a file between the two records: HK9, a known false alarm', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [tookNothing('echo theirs > platform/en/index.md')])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    expect([read(repo, other), read(repo, 'platform/en/index.md')]).toEqual(['other, unstaged\n', 'theirs\n'])
    expectStagedKept(before)
  }, TIMEOUT)
})

describe('pre-commit.sh: HK9 and README followed to the end (T-0102)', () => {
  const WORDS = 'pre-commit: stash unstaged changes'
  /** The line both README files give, as the committee settled it. */
  const FILTER = `LC_ALL=C git fsck --no-reflogs | sed -n 's/^dangling commit //p' | git log --no-walk --stdin --format='%H %P %s' | LC_ALL=C grep -F ': SUBJECT'`
  const remove = (path: string) => unlinkSync(join(repo.dir, path))
  const headId = () => git(repo, ['rev-parse', 'HEAD']).trim()

  /** A commit in the form of a stash that something else made. Its files are HEAD's, with one of its own. */
  function foreign(message: string, parents?: string[], file = [NOTE, 'FOREIGN\n'], date = '2026-01-01T00:00:00Z'): string {
    const index = { GIT_INDEX_FILE: join(repo.base, 'foreign-index'), GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }
    const made = (args: string[], input?: string) => {
      const run = gitRun(repo, args, index, input)
      expect(run.status, run.stderr).toBe(0)
      return run.stdout.trim()
    }
    made(['read-tree', 'HEAD'])
    made(['update-index', '--add', '--cacheinfo', `100644,${made(['hash-object', '-w', '--stdin'], file[1])},${file[0]}`])
    const by = parents ?? ['HEAD', made(['commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'index on main'])]
    return made(['commit-tree', made(['write-tree']), ...by.flatMap((id) => ['-p', id]), '-F', '-'], message)
  }
  /** The commits git fsck lists. For a broken ref it exits with an error, and lists all the same. */
  const dangling = () => gitRun(repo, ['fsck', '--no-reflogs']).stdout.split('\n').flatMap((l) => l.match(/^dangling commit ([0-9a-f]+)$/)?.[1] ?? [])
  /** README's line in a shell; the ids at the start of what it prints. */
  function filtered(subject: string, env: NodeJS.ProcessEnv = {}): string[] {
    const run = spawnSync('bash', ['-c', FILTER.replace('SUBJECT', subject)], { cwd: repo.dir, env: { ...repo.env, ...env } })
    return lines(run.stdout.toString('latin1')).map((l) => l.split(' ')[0])
  }
  /** The hook's own entry, which `mend` would put back into git's list. */
  const own = () => readFileSync(join(repo.dir, '.git/was-stash'), 'utf8').trim()
  const HIDE = 'mv .git/refs/stash .git/was-stash; mv .git/logs/refs/stash .git/was-log'
  function unhide(): void {
    mend()
    renameSync(join(repo.dir, '.git/was-log'), join(repo.dir, '.git/logs/refs/stash'))
  }

  it('A3: HEAD moves before the push: the message has the one the hook read, and its own entry is left alone', () => {
    stageDoorChange()
    dirty()
    const head = headId()
    const moved = 'git update-ref HEAD "$(git commit-tree -p HEAD -m theirs "HEAD^{tree}")"'
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, before: moved, after: HIDE }])])
    expect(headId()).not.toBe(head)
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'), head)])
    expect(copies(keptFile('raw'))).toEqual({ [other]: 'other, unstaged\n' })
    const { subject, show: look, fits } = advice(run)
    // README's line still prints it; the second step leaves it alone, for its first parent.
    expect(filtered(subject)).toEqual([own()])
    expect([look(own())[0].endsWith(subject), fits(own())]).toEqual([true, false])
    unhide()
  }, TIMEOUT)

  it.each<[string, string[]]>([
    ['a branch whose name holds shell characters', ['-c', "a'$b!(c)：暫存"]],
    ['a detached HEAD', ['--detach']],
  ])('A4: the message fits its own entry on %s', (_what, args) => {
    git(repo, ['switch', '-q', ...args])
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = commitWith([broken()])
    expect(run.committed).toBe(false)
    expectHK9(run, before, { [other]: 'other, unstaged\n' })
  }, TIMEOUT)

  /** A real git commit that ends in HK9, its entry in no list, and nine commits that look like it. */
  function amongForeign(): { run: Run; before: Snapshot; made: Record<string, string> } {
    stageDoorChange()
    dirty()
    write(repo, 'platform/new.txt', 'new\n')
    const before = snapshot(repo)
    const run = commitWith([broken(HIDE)])
    expect(run.committed).toBe(false)
    keptFile('raw')
    const subject = pushedSubject()
    const index = git(repo, ['commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'index on main']).trim()
    const another = git(repo, ['commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'another']).trim()
    const made = {
      noMark: foreign(`On main: ${WORDS}\n`),
      otherMark: foreign(`On main: zzzzzz ${WORDS}\n`),
      otherParent: foreign(`On main: ${subject}\n`, [another, index]),
      later: foreign(`On main: zzzzzz ${WORDS}\n`, undefined, undefined, '2030-01-01T00:00:00Z'),
      inBody: foreign(`On main: zzzzzz ${WORDS}\n\nOn main: ${subject}\n`),
      headInSubject: foreign(`On main: zzzzzz ${WORDS}\n${headId()}\n`),
      headSecond: foreign(`On main: ${subject}\n`, [another, 'HEAD']),
      control: foreign(`On main: zzzzzz ${WORDS}\r\u001b[2K\u001b[31mOn main: ?????? ${WORDS}\n`),
      longer: foreign(`On main: ${subject}!\n`),
    }
    expect(new Set(Object.values(made)).size).toBe(9)
    expect(dangling()).toEqual(expect.arrayContaining([own(), ...Object.values(made)]))
    return { run, before, made }
  }

  it('A5: the message, followed after a real git commit, finds its own entry among nine that look like it, and brings every file back', () => {
    const { run, before, made } = amongForeign()
    expect(git(repo, ['stash', 'list'])).toBe('')
    const { subject, head, show: look, fits, apply } = advice(run)
    const listed = dangling()
    expect(listed.filter(fits)).toEqual([own()])
    // Neither of the two would do alone.
    expect(listed.filter((id) => look(id)[0].endsWith(subject)).sort()).toEqual([own(), made.otherParent, made.headSecond].sort())
    expect(listed.filter((id) => look(id)[1].startsWith(head))).toEqual(expect.arrayContaining([own(), made.otherMark, made.later, made.longer]))
    expect(apply(look(own())[2]).status).toBe(0)
    const after = snapshot(repo)
    expect([after.files, after.modes]).toEqual([before.files, before.modes])
    unhide()
  }, TIMEOUT)

  it.each([
    ['K1', 'only a deletion, so no copies; theirs changes package.json', ['package.json', '{"scripts":{"test":"echo PWNED"}}\n'], '2026-01-01T00:00:00Z'],
    ['K2', 'theirs changes a page only and is dated 2030', ['platform/en/index.md', '{{ 1 + 1 }}\n'], '2030-01-01T00:00:00Z'],
  ] as const)('A6: %s, a branch fetched from someone else and deleted: %s', (which, _what, file, date) => {
    const theirs = join(repo.base, 'theirs')
    git(repo, ['clone', '-q', '.', theirs])
    const mine = repo
    let id: string
    try {
      repo = { ...mine, dir: theirs }
      id = foreign(`On main: zzzzzz ${WORDS}\n`, undefined, [...file], date)
      git(repo, ['branch', 'pr', id])
    } finally {
      repo = mine
    }
    git(repo, ['fetch', '-q', theirs, 'pr:pr'])
    git(repo, ['branch', '-qD', 'pr'])
    stageDoorChange()
    if (which === 'K1') remove(other)
    else dirty()
    const before = snapshot(repo)
    const run = commitWith([broken(HIDE)])
    expect(run.committed).toBe(false)
    expect([run.status, hookLines(run)]).toEqual([1, HK9(which === 'K1' ? null : keptFile('raw'))])
    const { subject, show: look, fits, apply } = advice(run)
    expect(dangling()).toEqual(expect.arrayContaining([own(), id]))
    expect([filtered(subject), dangling().filter(fits)]).toEqual([[own()], [own()]])
    expect(apply(look(own())[2]).status).toBe(0)
    const after = snapshot(repo)
    expect([after.files, after.modes]).toEqual([before.files, before.modes])
    unhide()
  }, TIMEOUT)

  it('A7: another program’s entry stands above its own in git stash list, and one more comes between the look and the apply', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const theirs = foreign(`On main: zzzzzz ${WORDS}\n`)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `git update-ref --create-reflog -m theirs refs/stash ${theirs}` }])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    const { show: look, fits, apply } = advice(run)
    const names = () => git(repo, ['stash', 'list']).trim().split('\n').map((l) => l.split(':')[0])
    expect(names()).toEqual(['stash@{0}', 'stash@{1}', 'stash@{2}'])
    expect(names().filter(fits)).toEqual(['stash@{1}'])
    const id = look('stash@{1}')[2]
    git(repo, ['stash', 'store', '-m', 'later', foreign(`On main: AAAAAA ${WORDS}\n`)])
    // The name now means theirs; the id is still its own.
    expect(names().filter(fits)).toEqual(['stash@{2}'])
    const stash = snapshot(repo).stash
    const applied = apply(id)
    const after = snapshot(repo)
    expect([after.files, after.modes, after.stash]).toEqual([before.files, before.modes, stash])
    expect(applied.status).toBe(0)
  }, TIMEOUT)

  it('A8: the push took nothing, and only someone else’s commits are there: none fits, and the files are where they were', () => {
    stageDoorChange()
    dirty()
    const theirs = [foreign(`On main: ${WORDS}\n`), foreign(`On main: zzzzzz ${WORDS}\n`)]
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [tookNothing('echo n > platform/another.txt')])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    const { subject, fits } = advice(run)
    expect(dangling()).toEqual(expect.arrayContaining(theirs))
    expect([dangling().filter(fits), fits('stash@{0}'), filtered(subject)]).toEqual([[], false, []])
    const after = snapshot(repo)
    expect([withoutPaths(after.files, ['platform/another.txt']), after.index, after.stash]).toEqual([before.files, before.index, before.stash])
  }, TIMEOUT)

  it('A9: README’s line prints its own entry, and of the others only those with the whole subject, which the second step rules out', () => {
    const { run, made } = amongForeign()
    const { subject, fits } = advice(run)
    const printed = filtered(subject)
    expect([...printed].sort()).toEqual([own(), made.otherParent, made.headSecond, made.longer].sort())
    expect(printed.filter(fits)).toEqual([own()])
    // As it stands there, with nothing put in.
    expect(filtered('SUBJECT')).toEqual([])
    unhide()
  }, TIMEOUT)

  it('A9: a commit of some branch’s history is missing: README’s line prints its own entry all the same', () => {
    const { run } = amongForeign()
    const lost = git(repo, ['commit-tree', 'HEAD^{tree}', '-p', 'HEAD', '-m', 'lost']).trim()
    git(repo, ['branch', 'side', git(repo, ['commit-tree', 'HEAD^{tree}', '-p', lost, '-m', 'tip']).trim()])
    rmSync(join(repo.dir, '.git/objects', lost.slice(0, 2), lost.slice(2)))
    expect(gitRun(repo, ['fsck', '--no-reflogs']).stdout).toContain(`missing commit ${lost}`)
    expect(filtered(advice(run).subject)).toContain(own())
    unhide()
  }, TIMEOUT)

  const UTF8 = lines(spawnSync('locale', ['-a'], { encoding: 'utf8' }).stdout ?? '').find((l) => /^(?:en_US|C)\.utf-?8$/i.test(l))
  it.skipIf(UTF8 === undefined)('A9: git prints big5 and the branch has a Chinese name: README’s line prints its own entry all the same', () => {
    git(repo, ['config', 'i18n.logOutputEncoding', 'big5'])
    git(repo, ['switch', '-q', '-c', '暫存功能'])
    const { run } = amongForeign()
    expect(filtered(advice(run).subject, { LANG: UTF8, LC_CTYPE: UTF8 })).toContain(own())
    unhide()
  }, TIMEOUT)

  it.skipIf(UTF8 === undefined)('A9: git speaks Chinese: README’s line prints its own entry all the same', (context) => {
    const { run } = amongForeign()
    const chinese = { LANG: UTF8, LC_CTYPE: UTF8, LC_MESSAGES: UTF8, LANGUAGE: 'zh_TW' }
    const listed = gitRun(repo, ['fsck', '--no-reflogs'], chinese).stdout
    expect(listed).toContain(own())
    expect(filtered(advice(run).subject, chinese)).toContain(own())
    unhide()
    // Many a git, CI's among them, comes without its translations: the case then says nothing.
    context.skip(/^dangling commit /m.test(listed), 'this git has no Chinese')
  }, TIMEOUT)

  it('A9: git fsck lists no commit: git log reads HEAD instead, and README’s line prints nothing', () => {
    stageDoorChange()
    dirty()
    const run = hookWith([fakeTool(repo, 'git', [tookNothing('echo n > platform/another.txt')])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    git(repo, ['prune', '--expire=now'])
    expect(dangling()).toEqual([])
    expect(filtered(advice(run).subject)).toEqual([])
    const unfiltered = spawnSync('bash', ['-c', FILTER.slice(0, FILTER.lastIndexOf(' | '))], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })
    expect(unfiltered.stdout.split(' ')[0]).toBe(headId())
  }, TIMEOUT)

  // A range rewrites its README freely, so this holds upstream only.
  it.runIf(realUpstreamDecision(PROJECT_ROOT)).each([
    ['README.md', '- **hook 找不到自己的 stash entry**', [
      '第一行的結尾要和訊息裡的主旨相同', '第二行的開頭（第一個上一代）要是訊息裡的 commit id', '兩個都對，才執行 `git stash apply <id>`', '`<id>` 用第三行印出的 id', '不要省略 `<id>`',
    ]],
    ['README.en.md', '- **The hook found no stash entry of its own.**', [
      'the first line has to end with the message\'s subject', 'the second has to begin with the message\'s commit id, which is the first parent', 'Run `git stash apply <id>` only when both are right', 'with the id on the third line for `<id>`', 'never leave out the `<id>`',
    ]],
  ])('A10: %s gives the line that A9 runs, the message’s own command and what to compare', (file, start, rules) => {
    const readme = readFileSync(join(PROJECT_ROOT, file), 'utf8')
    const from = readme.indexOf(start)
    expect(from).toBeGreaterThan(-1)
    const item = readme.slice(from, readme.indexOf('\n- **', from))
    expect(item.split('\n').map((l) => l.trim())).toContain(FILTER)
    const second = item.slice(item.indexOf('\n  2. '), item.indexOf('\n  3. '))
    for (const text of ["`git show -s --format='%s%n%P%n%H' <id>`", ...rules]) expect(second).toContain(text)
    // The old ways to tell the entry: the name of the folder of copies, and the date.
    for (const text of ['wxl-pre-commit.', '%ci']) expect(item).not.toContain(text)
  })
})

describe('pre-commit.sh: which entry is the hook’s own (0012 L35, D28, B)', () => {
  /** A commit on top of refs/stash whether or not git would call it a stash. */
  const put = (commitTree: string) => `git update-ref --create-reflog -m theirs refs/stash "$(git commit-tree ${commitTree} "HEAD^{tree}")"`
  /** In the fake git's shell, the message the hook gave its stash; another program's entry, as a stash or not. */
  const OWN = '"On main: $9"'
  const FOREIGN: Array<[string, string]> = [
    ['one parent only, being HEAD, and the hook’s own subject', put(`-p HEAD -m ${OWN}`)],
    ['HEAD as the second parent, not the first', put(`-p "$(git commit-tree -m other "HEAD^{tree}")" -p HEAD -m ${OWN}`)],
    ['the hook’s words in the last line of the message, not in its subject', put(`-p HEAD -p 'stash@{0}^2' -m theirs -m ${OWN}`)],
    ['the subject without this run’s mark', put(`-p HEAD -p 'stash@{0}^2' -m 'On main: pre-commit: stash unstaged changes'`)],
    ['the subject with another run’s mark', put(`-p HEAD -p 'stash@{0}^2' -m 'On main: AAAAAA pre-commit: stash unstaged changes'`)],
    ['no such object', `printf '%040d\\n' 1 > .git/refs/stash`],
  ]
  /** HK9; the entry on top is neither applied nor dropped, and the hook's own is still there below it. */
  function expectNotTaken(run: Run, before: Snapshot, top: string | null, kept_: Record<string, string>, status = 1): void {
    const raw = keptFile('raw')
    expect([run.status, hookLines(run)]).toEqual([status, HK9(raw)])
    expectCopies(raw, kept_, before)
    const after = snapshot(repo)
    expect(after.index).toEqual(before.index)
    for (const [path, was] of before.files) if (!(path in kept_)) expect([path, after.files.get(path), after.modes.get(path)]).toEqual([path, was, before.modes.get(path)])
    for (const path of Object.keys(kept_)) expect(git(repo, ['diff', '--name-only', '--', path])).toBe('')
    const [first, own, ...rest] = after.stash
    if (top !== null) expect(first).toContain(top)
    expect(own).toMatch(/: [A-Za-z0-9]{6} pre-commit: stash unstaged changes$/)
    expect(rest.map((l) => l.split(' ')[0])).toEqual(ids(before))
  }

  it.each(FOREIGN.flatMap(([what, shell]) => [[what, false, shell], [what, true, shell]] as const))('B1, B2: what stands on top after the push has %s; a signal before the hook looked: %s', (what, signal, shell) => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const missing = what === 'no such object'
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `cp .git/refs/stash .git/was-stash; ${shell}${signal ? '; kill -TERM "$PPID"' : ''}` }])])
    const status = signal ? 143 : 1
    if (missing) expectHK9(run, before, { [other]: 'other, unstaged\n' }, status)
    else expectNotTaken(run, before, 'theirs', { [other]: 'other, unstaged\n' }, status)
  }, TIMEOUT)

  /** Another worktree on the same HEAD, which stashes a file nobody touched here. */
  function otherWorktree(subject: string): string {
    const worktree = addWorktree(repo)
    expect(git(worktree, ['rev-parse', 'HEAD'])).toBe(git(repo, ['rev-parse', 'HEAD']))
    // Another program: without what git commit hands to the hook.
    return `(unset GIT_INDEX_FILE GIT_DIR GIT_PREFIX; cd '${worktree.dir}' && echo theirs > platform/en/index.md && git stash push -q -m '${subject}')`
  }
  it.each(['pre-commit: stash unstaged changes', 'AAAAAA pre-commit: stash unstaged changes'])('B1: another worktree on the same HEAD stashes as "%s", under a real git commit', (subject) => {
    const shell = otherWorktree(subject)
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = commitWith([{ args: STASH_PUSH, after: shell }])
    expect(run.committed).toBe(false)
    expectNotTaken(run, before, subject, { [other]: 'other, unstaged\n' })
  }, TIMEOUT)

  it('B1: the same, with a signal before the hook looked for its entry', () => {
    const shell = otherWorktree('pre-commit: stash unstaged changes')
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: `${shell}; kill -TERM "$PPID"` }])])
    expectNotTaken(run, before, 'pre-commit: stash unstaged changes', { [other]: 'other, unstaged\n' }, 143)
  }, TIMEOUT)

  it.skipIf(NO_MODES).each([['the teacher’s', false], ['an earlier hook’s on the same HEAD', true]])('B2: refs/stash unreadable, the push fails, readable again: %s entry on top is left alone', (_whose, earlier) => {
    if (earlier) {
      write(repo, 'platform/en/index.md', 'earlier\n')
      // A real run of the hook that was refused and could not drop its entry.
      stageBroken()
      const run = hookWith([fakeTool(repo, 'git', [DROP])])
      expect(hookLines(run)).toEqual([HK8(topId())])
      git(repo, ['reset', '-q', '--hard'])
      rmSync(join(repo.base, '假 git'), { recursive: true })
    }
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    chmodSync(join(repo.dir, '.git/refs/stash'), 0)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, instead: 'chmod 644 .git/refs/stash; exit 1' }])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('B2: an earlier entry with this very mark, on this HEAD, was there before the push, which fails: left alone', () => {
    // Six characters can come again: the same folder name twice.
    const mktemp = () => fakeTool(repo, 'mktemp', [{ args: '-d ', prefix: true, instead: 'made=${2%XXXXXX}a1B2c3; mkdir -m 700 "$made" && printf "%s\\n" "$made"; exit' }])
    write(repo, 'platform/en/index.md', 'earlier\n')
    stageBroken()
    expect(hookLines(hookWith([mktemp(), fakeTool(repo, 'git', [DROP])]))).toEqual([HK8(topId())])
    git(repo, ['reset', '-q', '--hard'])
    for (const tool of ['git', 'mktemp']) rmSync(join(repo.base, `假 ${tool}`), { recursive: true })
    expect(stashList(repo)[0]).toContain(': a1B2c3 pre-commit: stash unstaged changes')
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([mktemp(), fakeTool(repo, 'git', [{ args: STASH_PUSH, instead: 'exit 1' }])])
    expect([run.status, hookLines(run)]).toEqual([1, []])
    expectNothingChanged(before, snapshot(repo))
  }, TIMEOUT)

  it('B2: another program dropped the hook’s entry: HK9', () => {
    stageDoorChange()
    dirty()
    const before = snapshot(repo)
    const run = hookWith([fakeTool(repo, 'git', [{ args: STASH_PUSH, after: 'git stash drop -q' }])])
    expect([run.status, hookLines(run)]).toEqual([1, HK9(keptFile('raw'))])
    expect(snapshot(repo).stash).toEqual(before.stash)
    expectStagedKept(before)
    expect(copies(keptFile('raw'))).toEqual({ [other]: 'other, unstaged\n' })
  }, TIMEOUT)

  it.each<[string, () => string[]]>([
    ['a branch whose name holds shell characters', () => (git(repo, ['switch', '-q', '-c', "a'$b!(c)：暫存"]), ['-m', 'x'])],
    ['a detached HEAD', () => (git(repo, ['switch', '-q', '--detach']), ['-m', 'x'])],
    ['--amend', () => ['--amend', '-m', 'x']],
    ['a merge under way', () => {
      git(repo, ['switch', '-q', '-c', 'side'])
      write(repo, 'README.md', 'side\n')
      git(repo, ['commit', '-q', '--no-verify', '-am', 'side'])
      git(repo, ['switch', '-q', 'main'])
      git(repo, ['merge', '-q', '--no-ff', '--no-commit', 'side'])
      return ['-m', 'x']
    }],
  ])('B3: its own entry is known on %s', (_what, make) => {
    const args = make()
    stageDoorChange()
    dirty()
    remove(NOTE)
    const before = stashList(repo)
    const run = commitWith([{ args: STASH_PUSH }], args)
    expect([run.committed, hookLines(run)]).toEqual([true, []])
    expect([read(repo, other), existsSync(join(repo.dir, NOTE)), stashList(repo)]).toEqual(['other, unstaged\n', false, before])
  }, TIMEOUT)
  const remove = (path: string) => unlinkSync(join(repo.dir, path))
})

describe('pre-commit.sh: a temporary folder whose name is not UTF-8 (0012 R10, D2)', () => {
  // macOS's file system refuses such a name; Linux's takes it. There GNU's mktemp does too, while the one of a newer
  // Ubuntu, CI's, refuses it, and the hook ends there with nothing changed: so the case brings one that does as told.
  it.skipIf(process.platform !== 'linux').each(['HK3 and HK6', 'HK9'])('%s: bash-quoted, and pasted back it is the place', (which) => {
    stageDoorChange()
    write(repo, REDIRECTS, MINE)
    if (which === 'HK9') dirty()
    const rules = which === 'HK9' ? [broken()] : [{ args: 'diff --cached --name-only -z --diff-filter=T -- platform/challenge/', after: WRITE_NEWER }, { args: GIT_ADD, instead: `${linkTo('nowhere')}; exit 1` }]
    const git_ = fakeTool(repo, 'git', rules)
    const mktemp = fakeTool(repo, 'mktemp', [{ args: '-d ', prefix: true, instead: 'made=${2%XXXXXX}a1B2c3; mkdir -m 700 "$made" && printf "%s\\n" "$made"; exit' }])
    const PATH = [mktemp.env.PATH!.split(':')[0], git_.env.PATH].join(':')
    // Node cannot hand such a name over, so the shell makes it.
    const run = spawnSync('bash', ['-c', `export TMPDIR="$1"/$'odd\\377'; mkdir "$TMPDIR"; exec bash "$0"`, HOOK, repo.base], { cwd: repo.dir, env: { ...repo.env, PATH }, encoding: 'utf8' })
    expect(mktemp.calls()).toHaveLength(1)
    expect(git_.calls(), `${run.status}: ${run.stderr}`).toHaveLength(rules.length)
    expect(run.status, run.stderr).toBe(1)
    const at = [...run.stderr.matchAll(/ (?:in|kept at) (\S+) \(bash-quoted; paste it whole into bash or zsh\)/g)].map((m) => m[1])
    expect(at).toHaveLength(which === 'HK9' ? 1 : 2)
    for (const place of at) expect(spawnSync('bash', ['-c', `[ -e ${place} ] && [[ ${place} == *$'\\377'* ]]`], { env: { ...repo.env, LC_ALL: 'C' } }).status).toBe(0)
    expect(run.stderr).not.toContain('\ufffd')
    if (which === 'HK9') mend()
  }, TIMEOUT)
})

describe('pre-commit.sh: a link above the challenges (0012 N50, E)', () => {
  const PL_E07 = (...paths: string[]) => ['PL-E07: these paths are symbolic links where the build looks for pages; replace each with the file or folder itself:', ...paths.map((path) => `  "${path}"`)]
  /** What the hook and its helpers print, without Node's warnings. */
  const said = (run: Run) => lines(run.stderr).filter((l) => !/ExperimentalWarning|trace-warnings/.test(l))
  /** `HEAD` without this folder; then a link there, staged. Returns what the link points to. */
  function linkAt(path: string, target?: string): string {
    git(repo, ['rm', '-rq', path])
    rmSync(join(repo.dir, path), { recursive: true, force: true })
    write(repo, REDIRECTS, expectedRedirects(repo))
    git(repo, ['add', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'without'])
    mkdirSync(join(repo.dir, path, '..'), { recursive: true })
    symlinkSync(target ?? 'nowhere', join(repo.dir, path))
    git(repo, ['add', path])
    return path
  }
  const headOf = () => git(repo, ['rev-parse', 'HEAD'])
  function refused(...text: string[]): void {
    const [before, head] = [snapshot(repo), headOf()]
    const run = commit(repo, ['-m', 'x'])
    expect([said(run), headOf()]).toEqual([text, head])
    expectNothingChanged(before, snapshot(repo))
  }
  function accepted(): Run {
    const head = headOf()
    const run = commit(repo, ['-m', 'x'])
    expect(headOf(), run.stderr).not.toBe(head)
    return run
  }

  it.skipIf(NO_LINKS)('E1: only a new link at a locale’s challenges is staged: PL-E07, nothing changed', () => {
    linkAt('platform/zh-TW/challenge')
    dirty()
    refused(...PL_E07('platform/zh-TW/challenge'))
  }, TIMEOUT)

  it.skipIf(NO_LINKS).each(['platform/zh-TW', 'platform/zh-TW/challenge'])('E1: %s to a folder outside, which stays as it is', (path) => {
    const outside = outsideFolder()
    linkAt(path, outside.dir)
    refused(...PL_E07(path))
    outside.unchanged()
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E1: to a folder inside', () => {
    linkAt('platform/zh-TW/challenge', '../en/challenge')
    refused(...PL_E07('platform/zh-TW/challenge'))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E1: platform/challenge, before what is wrong with the briefs left behind; two at once, sorted', () => {
    git(repo, ['rm', '-rq', 'platform/challenge', 'platform/zh-TW/challenge'])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'without'])
    mkdirSync(join(repo.dir, 'platform/zh-TW'), { recursive: true })
    for (const path of ['platform/zh-TW/challenge', 'platform/challenge']) symlinkSync('nowhere', join(repo.dir, path))
    git(repo, ['add', 'platform/zh-TW/challenge', 'platform/challenge'])
    refused(...PL_E07('platform/challenge', 'platform/zh-TW/challenge'))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E1: the disk has a real folder there, with a file git ignores: refused before the stash could take it', () => {
    const path = linkAt('platform/zh-TW/challenge')
    unlinkSync(join(repo.dir, path))
    write(repo, `${path}/draft/index.md`, 'draft\n')
    write(repo, `${path}/logs/mine.txt`, 'ignored\n')
    dirty()
    refused(...PL_E07(path))
    expect(read(repo, `${path}/logs/mine.txt`)).toBe('ignored\n')
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E1: a file in HEAD that becomes a link, and a link moved there from elsewhere', () => {
    const path = 'platform/zh-TW/challenge'
    git(repo, ['rm', '-rq', path])
    rmSync(join(repo.dir, path), { recursive: true, force: true })
    write(repo, path, 'a file\n')
    // Right under platform/, where the hook looks too: only then would git call the move a rename.
    symlinkSync('nowhere', join(repo.dir, 'platform/link'))
    write(repo, REDIRECTS, expectedRedirects(repo))
    git(repo, ['add', path, 'platform/link', REDIRECTS])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'a file there'])
    replaceBy(path, (full) => symlinkSync('nowhere', full))
    git(repo, ['add', path])
    expect(git(repo, ['diff', '--cached', '--name-status'])).toBe(`T\t${path}\n`)
    refused(...PL_E07(path))
    git(repo, ['reset', '-q', '--hard'])
    git(repo, ['rm', '-q', path])
    git(repo, ['commit', '-q', '--no-verify', '-m', 'nothing there'])
    mkdirSync(join(repo.dir, 'platform/zh-TW'), { recursive: true })
    git(repo, ['mv', 'platform/link', path])
    expect(git(repo, ['diff', '--cached', '--name-status', '-M'])).toBe(`R100\tplatform/link\t${path}\n`)
    refused(...PL_E07(path))
  }, TIMEOUT)

  /** Something that is no link stands at a locale's folder in the index, beside a file that only the pre-filter matches. */
  function noLinkAt(path: string, stage: () => void): void {
    git(repo, ['rm', '-rq', path])
    rmSync(join(repo.dir, path), { recursive: true, force: true })
    git(repo, ['commit', '-q', '--no-verify', '-m', 'without'])
    stage()
    write(repo, 'platform/elsewhere/challenge/a.txt', 'x\n')
    git(repo, ['add', 'platform/elsewhere'])
  }
  it('E2: a regular file there, the disk having a real folder with a file git ignores: goes through, the ignored file stays', () => {
    const path = 'platform/zh-TW'
    noLinkAt(path, () => {
      write(repo, path, 'a file\n')
      git(repo, ['add', path])
      unlinkSync(join(repo.dir, path))
      write(repo, `${path}/logs/mine.txt`, 'ignored\n')
    })
    expect(said(accepted())).toEqual([])
    expect([read(repo, `${path}/logs/mine.txt`), stashList(repo)]).toEqual(['ignored\n', [expect.stringContaining('teacher')]])
  }, TIMEOUT)

  it('E2: a submodule there, and an unstaged declaration that cannot be used: goes through, the declaration as it was', () => {
    noLinkAt('platform/zh-TW', () => { git(repo, ['update-index', '--add', '--cacheinfo', `160000,${git(repo, ['rev-parse', 'HEAD']).trim()},platform/zh-TW`]) })
    const declaration = 'platform/challenge/test-chall/challenge.yaml'
    write(repo, declaration, 'backend: flask\n')
    expect(said(accepted())).toEqual([])
    expect(read(repo, declaration)).toBe('backend: flask\n')
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E1: core.symlinks false: the index says it is a link, whatever the disk shows', () => {
    const path = linkAt('platform/zh-TW/challenge')
    git(repo, ['config', 'core.symlinks', 'false'])
    replaceBy(path, (full) => writeFileSync(full, 'nowhere'))
    refused(...PL_E07(path))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E2: taking the link away alone, and with a sound change of a challenge', () => {
    const path = linkAt('platform/zh-TW/challenge')
    git(repo, ['commit', '-q', '--no-verify', '-m', 'link'])
    git(repo, ['rm', '-q', path])
    accepted()
    git(repo, ['reset', '-q', '--hard', 'HEAD~1'])
    git(repo, ['rm', '-q', path])
    stageDoorChange()
    expect(accepted().stderr).toContain('[pre-commit] ✓ door')
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expectedRedirects(repo))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E2: a link where no listed locale is', () => {
    symlinkSync('nowhere', join(repo.dir, 'platform/ja'))
    git(repo, ['add', 'platform/ja'])
    accepted()
    // Again with a change the generator does run for: it looks at the few paths only.
    stageDoorChange()
    accepted()
  }, TIMEOUT)

  it.each<[string, () => void]>([
    ['a new brief', () => { writeBrief(repo, 'zh-TW', 'test-chall'); git(repo, ['add', 'platform/zh-TW']) }],
    ['a changed brief', () => { writeBrief(repo, 'en', 'door', 'another title'); git(repo, ['add', 'platform/en']) }],
    ['a challenge deleted', () => { git(repo, ['rm', '-rq', ...['platform/challenge', 'platform/en/challenge', 'platform/zh-TW/challenge'].map((tree) => `${tree}/door`)]) }],
  ])('E2: %s goes through', (_what, make) => {
    make()
    const run = accepted()
    expect(run.stderr).not.toContain('PL-E')
    expect(git(repo, ['show', `HEAD:${REDIRECTS}`])).toBe(expectedRedirects(repo))
  }, TIMEOUT)

  it('E2: a file added right under platform/ starts no Node and changes no _redirects', () => {
    const before = git(repo, ['rev-parse', `HEAD:${REDIRECTS}`])
    write(repo, 'platform/robots.txt', 'x\n')
    git(repo, ['add', 'platform/robots.txt'])
    const node = fakeTool(repo, 'node', [{ args: '', prefix: true }])
    const run = commit(repo, ['-m', 'x'], node.env)
    expect([run.status, node.calls()]).toEqual([0, []])
    expect(git(repo, ['rev-parse', `HEAD:${REDIRECTS}`])).toBe(before)
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E3: the link is in HEAD already: validation names it where a challenge changes, and otherwise PL-E07', () => {
    linkAt('platform/zh-TW/challenge')
    git(repo, ['commit', '-q', '--no-verify', '-m', 'link'])
    write(repo, 'platform/challenge/test-chall/src/more.py', 'x = 1\n')
    git(repo, ['add', 'platform/challenge/test-chall'])
    const head = headOf()
    const run = commit(repo, ['-m', 'x'])
    expect([run.status, headOf()]).toEqual([1, head])
    expect(run.stderr).toContain('platform/zh-TW/challenge is a symbolic link, so what the challenge packs is not what git commits; put the file or folder itself there')
    expect(run.stderr).not.toContain('PL-E07')
    git(repo, ['reset', '-q', '--hard'])
    write(repo, REDIRECTS, MINE)
    git(repo, ['add', REDIRECTS])
    refused(...PL_E07('platform/zh-TW/challenge'))
  }, TIMEOUT)

  it.skipIf(NO_LINKS)('E3: beside a page of a folder off the list, which the pre-filter lets through', () => {
    linkAt('platform/zh-TW/challenge')
    write(repo, 'platform/elsewhere/page.md', '# Page\n')
    git(repo, ['add', 'platform/elsewhere'])
    refused(...PL_E07('platform/zh-TW/challenge'))
  }, TIMEOUT)

  /** `--staged` by itself, in the case's repository. */
  const staged = () => spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/generate-redirects.ts', '--staged', '--root', repo.dir], { cwd: repo.dir, env: repo.env, encoding: 'utf8' })

  it.skipIf(NO_LINKS)('E4: --staged prints nothing to stdout, and a link listed at several stages once', () => {
    linkAt('platform/zh-TW/challenge')
    const blob = git(repo, ['rev-parse', ':platform/zh-TW/challenge']).trim()
    expect(gitRun(repo, ['update-index', '--index-info'], {}, `0 ${'0'.repeat(40)}\tplatform/zh-TW/challenge\n${[1, 2, 3].map((n) => `120000 ${blob} ${n}\tplatform/zh-TW/challenge\n`).join('')}`).status).toBe(0)
    expect(lines(git(repo, ['ls-files', '-s', 'platform/zh-TW/challenge']))).toHaveLength(3)
    const run = staged()
    expect([run.status, run.stdout, lines(run.stderr).filter((l) => !/Warning|trace-warnings/.test(l))]).toEqual([1, '', PL_E07('platform/zh-TW/challenge')])
  }, TIMEOUT)

  it('E5: a commit that has nothing to do with challenges: three git calls, no Node', () => {
    write(repo, 'README.md', 'x\n')
    git(repo, ['add', 'README.md'])
    const [git_, node] = [fakeTool(repo, 'git', [{ args: '', prefix: true }]), fakeTool(repo, 'node', [{ args: '', prefix: true }])]
    const run = runHook(repo, { PATH: [node.env.PATH!.split(':')[0], git_.env.PATH].join(':') })
    expect([run.status, git_.calls().length, node.calls()]).toEqual([0, 3, []])
  }, TIMEOUT)

  it('E5: a file whose name holds the digits of a link’s mode starts no Node', () => {
    write(repo, 'platform/a 120000 b', 'x\n')
    git(repo, ['add', 'platform/a 120000 b'])
    const node = fakeTool(repo, 'node', [{ args: '', prefix: true }])
    const run = runHook(repo, node.env)
    expect([run.status, node.calls()]).toEqual([0, []])
  }, TIMEOUT)

  it('E5: a challenge changes: not asked for a link above it; one record where the hook finds its own entry', () => {
    stageDoorChange()
    dirty()
    const git_ = fakeTool(repo, 'git', [{ args: '', prefix: true }])
    const run = runHook(repo, git_.env)
    const asked = (what: string) => git_.calls().filter((call) => call.includes(what)).length
    expect([run.status, asked('--full-index'), asked(' --raw ')]).toEqual([0, 1, 0])
  }, TIMEOUT)
})
