// 0006-S1 step 5's base resolution (traceability.md "Step order" row 5): a valid `range.json`
// names the base (U06), its absence, or a missing `upstream` key, without `--from` is UP-E04
// (0011 U1, U2, in place of U07), `--from <version>`/
// `--from <commit>` resolve the base directly whether or not `range.json` exists and `--from`
// wins when both are present (U08, U09), every J1/J3/J4 shape failure of `range.json` without
// `--from` is UP-E06 with its token (U10), and J5's repository comparison (U11). T-0061: a base
// read from `range.json` is downloaded through its tag (U06) and must be the commit the tag names
// (J6, U65).

import { describe, it, expect, vi } from 'vitest'
import { rm, writeFile, symlink, mkdir } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { run } from '../src/run.mjs'
import { makeDeps, FIXED_COMMIT } from './helpers/deps.mjs'
import { makeIo } from './helpers/io.mjs'
import { makeTmpRoot } from './helpers/tmp.mjs'
import { makeFixtureRange } from './helpers/fixture-range.mjs'
import { makeRefFetchArchive, pristineArchive } from './helpers/ref-fetch-archive.mjs'
import { snapshotTree } from './helpers/snapshot.mjs'
import { captureBefore, expectNW, cleanupMoveFixture } from './helpers/move-fixtures.mjs'
import { PRISTINE_FIXTURE } from './helpers/fixtures.mjs'
import { createSpawnGitRunner } from '../src/git-runner.mjs'
import { jsonValue } from '../src/text.mjs'
import * as engineModule from '../../scripts/fork-init.ts'

const BASE_COMMIT = '1111111111111111111111111111111111111111'

describe('U06: valid range.json -> base is its own commit and version, downloaded through its tag (J6, D11)', () => {
  it("fetchArchive is called for refs/tags/v<version> first, then for the target's commit; R1 names the recorded version and commit", async () => {
    const fixture = await makeFixtureRange({
      rangeJson: { upstream: { repository: engineModule.UPSTREAM_SLUG, version: '3.0.0', commit: BASE_COMMIT } },
    })
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const fetchArchive = makeRefFetchArchive({
        [BASE_COMMIT]: { body: pristineArchive(BASE_COMMIT) },
        [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
      }, { releases: { ['3.0.0']: BASE_COMMIT } })
      const deps = makeDeps({
        cwd: fixture.root,
        tmpRoot,
        env: fixture.env,
        runGit: vi.fn(createSpawnGitRunner()),
        packageVersion: '3.1.0',
        source: { version: '3.1.0' },
        fetchArchive,
      })
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade'], ioHelper.io, deps)

      expect(exitCode).toBe(0)
      const refs = fetchArchive.mock.calls.map((call) => call[1])
      expect(refs).toEqual(['refs/tags/v3.0.0', FIXED_COMMIT])
      const r1 = ioHelper.stdoutText.split('\n').find((line) => line.startsWith('R1:'))
      expect(r1).toContain('"3.0.0"')
      expect(r1).toContain(BASE_COMMIT)
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

describe('U08: no range.json, --from <version> / --from <commit>', () => {
  it('(a) --from 3.1.0 -> ref refs/tags/v3.1.0', async () => {
    const fixture = await makeFixtureRange()
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const fetchArchive = makeRefFetchArchive({
        'refs/tags/v3.1.0': { body: pristineArchive(FIXED_COMMIT) },
        [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
      })
      const deps = makeDeps({
        cwd: fixture.root,
        tmpRoot,
        env: fixture.env,
        runGit: vi.fn(createSpawnGitRunner()),
        packageVersion: '3.2.0',
        source: { version: '3.2.0' },
        fetchArchive,
      })
      const ioHelper = makeIo()
      await run(['upgrade', '--from', '3.1.0'], ioHelper.io, deps)

      const refs = fetchArchive.mock.calls.map((call) => call[1])
      expect(refs).toContain('refs/tags/v3.1.0')
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })

  it('(b) --from <40 hex commit> -> ref is that commit (confirmation)', async () => {
    const fixture = await makeFixtureRange()
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const fetchArchive = makeRefFetchArchive({
        [BASE_COMMIT]: { body: pristineArchive(BASE_COMMIT) },
        [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
      }, { releases: { ['3.0.0']: BASE_COMMIT } })
      const deps = makeDeps({
        cwd: fixture.root,
        tmpRoot,
        env: fixture.env,
        runGit: vi.fn(createSpawnGitRunner()),
        packageVersion: '3.2.0',
        source: { version: '3.2.0' },
        fetchArchive,
      })
      const ioHelper = makeIo()
      await run(['upgrade', '--from', BASE_COMMIT], ioHelper.io, deps)

      const refs = fetchArchive.mock.calls.map((call) => call[1])
      expect(refs).toContain(BASE_COMMIT)
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
      await rm(tmpRoot, { recursive: true, force: true })
    }
  })
})

const OTHER_COMMIT = '2222222222222222222222222222222222222222'

describe('--from overrides range.json', () => {
  async function runWithRangeJson({ rangeJson, rangeJsonRaw, beforeCommit }) {
    const fixture = await makeFixtureRange({ rangeJson, rangeJsonRaw, beforeCommit })
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const fetchArchive = makeRefFetchArchive({
        'refs/tags/v3.1.0': { body: pristineArchive(FIXED_COMMIT) },
        [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
      })
      const deps = makeDeps({
        cwd: fixture.root,
        tmpRoot,
        env: fixture.env,
        runGit: vi.fn(createSpawnGitRunner()),
        packageVersion: '3.2.0',
        source: { version: '3.2.0' },
        fetchArchive,
      })
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade', '--from', '3.1.0'], ioHelper.io, deps)
      return { exitCode, ioHelper, fetchArchive }
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
      await rm(tmpRoot, { recursive: true, force: true })
    }
  }

  it('(a) valid range.json with another commit -> --from wins, repository argument is deps.source.repository', async () => {
    const { fetchArchive } = await runWithRangeJson({
      rangeJson: { upstream: { repository: engineModule.UPSTREAM_SLUG, version: '3.0.0', commit: OTHER_COMMIT } },
    })
    const refs = fetchArchive.mock.calls.map((call) => call[1])
    expect(refs).toContain('refs/tags/v3.1.0')
    expect(refs).not.toContain(OTHER_COMMIT)
    expect(fetchArchive.mock.calls[0][0]).toBe(engineModule.UPSTREAM_SLUG)
  })

  it('(b) upstream.repository is another string -> --from wins (J5 skipped)', async () => {
    const { fetchArchive } = await runWithRangeJson({
      rangeJson: { upstream: { repository: 'other-owner/other-repo', version: '3.0.0', commit: OTHER_COMMIT } },
    })
    const refs = fetchArchive.mock.calls.map((call) => call[1])
    expect(refs).toContain('refs/tags/v3.1.0')
    expect(refs).not.toContain(OTHER_COMMIT) // F12 (stage 6 disposition)
  })

  it('(c) range.json is broken JSON -> UP-E06 not-json, fetchArchive not called', async () => {
    const { exitCode, ioHelper, fetchArchive } = await runWithRangeJson({ rangeJsonRaw: '{not json' })
    expect(exitCode).toBe(1)
    expect(ioHelper.stderrText).toMatch(/^UP-E06/m)
    expect(ioHelper.stderrText).toContain('not-json')
    expect(fetchArchive).not.toHaveBeenCalled()
  })

  it('(d) upstream.version is broken (J4 skipped) -> --from wins', async () => {
    const { fetchArchive } = await runWithRangeJson({
      rangeJson: { upstream: { repository: engineModule.UPSTREAM_SLUG, version: 'v3.0.0', commit: OTHER_COMMIT } },
    })
    const refs = fetchArchive.mock.calls.map((call) => call[1])
    expect(refs).toContain('refs/tags/v3.1.0')
    expect(refs).not.toContain(OTHER_COMMIT) // F12 (stage 6 disposition)
  })

  it.skipIf(process.platform === 'win32')(
    '(e) range.json is a symbolic link to another committed JSON file -> UP-E06 not-a-file',
    async () => {
      const { exitCode, ioHelper, fetchArchive } = await runWithRangeJson({
        beforeCommit: async (root) => {
          await writeFile(join(root, 'other.json'), JSON.stringify({ a: 1 }) + '\n')
          await symlink('other.json', join(root, 'range.json'))
        },
      })
      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^UP-E06/m)
      expect(ioHelper.stderrText).toContain('not-a-file')
      expect(fetchArchive).not.toHaveBeenCalled()
    },
  )
})

describe('U10: J1/J3/J4 failures, without --from', () => {
  const VALID_COMMIT = '3333333333333333333333333333333333333333'
  const VALID_REPO = engineModule.UPSTREAM_SLUG

  async function runCase({ rangeJson, rangeJsonRaw, beforeCommit }) {
    const fixture = await makeFixtureRange({ rangeJson, rangeJsonRaw, beforeCommit })
    try {
      const deps = makeDeps({ cwd: fixture.root, env: fixture.env, runGit: vi.fn(createSpawnGitRunner()) })
      const before = await snapshotTree(fixture.root)
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade'], ioHelper.io, deps)
      const after = await snapshotTree(fixture.root)
      return { exitCode, ioHelper, fetchArchive: deps.fetchArchive, before, after }
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
    }
  }

  const CASES = [
    [
      'J1: directory at range.json',
      'not-a-file',
      {
        beforeCommit: async (root) => {
          await mkdir(join(root, 'range.json'))
          await writeFile(join(root, 'range.json', 'inner.txt'), 'x\n')
        },
      },
    ],
    ['J3: BOM', 'not-json', { rangeJsonRaw: '\uFEFF{"a":1}\n' }], // F21 (stage 6 disposition): the escape, not a literal invisible character
    ['J3: not valid JSON', 'not-json', { rangeJsonRaw: '{not json' }],
    ['J3: a JSON array', 'not-object', { rangeJsonRaw: '[]\n' }],
    ['J3: literal null', 'not-object', { rangeJsonRaw: 'null\n' }],
    ['J4: upstream not an object', 'upstream', { rangeJson: { upstream: 'nope' } }],
    // 0011 U3 (D14): present and wrong stays UP-E06; only a missing key is UP-E04.
    ['0011 U3: upstream null', 'upstream', { rangeJson: { upstream: null } }],
    ['0011 U3: upstream 5', 'upstream', { rangeJson: { upstream: 5 } }],
    ['0011 U3: upstream []', 'upstream', { rangeJson: { upstream: [] } }],
    ['0011 U3: upstream {}', 'upstream.repository', { rangeJson: { upstream: {} } }],
    [
      'J4: upstream.repository not a string',
      'upstream.repository',
      { rangeJson: { upstream: { repository: 123, version: '3.0.0', commit: VALID_COMMIT } } },
    ],
    [
      'J4: repository, version and commit all broken (repository reported first)',
      'upstream.repository',
      { rangeJson: { upstream: { repository: 123, version: 'bad', commit: 'bad' } } },
    ],
    [
      'J4: version and commit broken, repository valid',
      'upstream.version',
      { rangeJson: { upstream: { repository: VALID_REPO, version: 'bad', commit: 'bad' } } },
    ],
    [
      'J4: only commit broken',
      'upstream.commit',
      { rangeJson: { upstream: { repository: VALID_REPO, version: '3.0.0', commit: 'bad' } } },
    ],
    [
      'J4: version boundary v3.0.0 (leading v)',
      'upstream.version',
      { rangeJson: { upstream: { repository: VALID_REPO, version: 'v3.0.0', commit: VALID_COMMIT } } },
    ],
    [
      'J4: version boundary 3.0 (missing patch)',
      'upstream.version',
      { rangeJson: { upstream: { repository: VALID_REPO, version: '3.0', commit: VALID_COMMIT } } },
    ],
    [
      'J4: commit boundary 39 hex characters',
      'upstream.commit',
      { rangeJson: { upstream: { repository: VALID_REPO, version: '3.0.0', commit: '1'.repeat(39) } } },
    ],
    [
      'J4: commit boundary 40 characters, one uppercase',
      'upstream.commit',
      { rangeJson: { upstream: { repository: VALID_REPO, version: '3.0.0', commit: `${'1'.repeat(39)}A` } } },
    ],
    [
      'J4 (F03/A3): version is an array ["3.0.0"], not a string',
      'upstream.version',
      { rangeJson: { upstream: { repository: VALID_REPO, version: ['3.0.0'], commit: VALID_COMMIT } } },
    ],
    [
      'J4 (F03/A3): commit is an array [<40 hex>], not a string',
      'upstream.commit',
      { rangeJson: { upstream: { repository: VALID_REPO, version: '3.0.0', commit: [VALID_COMMIT] } } },
    ],
  ]

  it.each(CASES)('%s -> UP-E06 %s', async (_label, token, fixtureArgs) => {
    const { exitCode, ioHelper, fetchArchive, before, after } = await runCase(fixtureArgs)
    expect(exitCode).toBe(1)
    expect(ioHelper.stderrText).toMatch(/^UP-E06/m)
    // F05 (stage 6 disposition): the full token, through `jsonValue` (the message's own
    // rendering) -- `toContain(token)` alone would also pass for e.g. 'upstream' when the actual
    // token printed is 'upstream.repository'.
    expect(ioHelper.stderrText).toContain(jsonValue(token))
    expect(fetchArchive).not.toHaveBeenCalled()
    expect(after).toEqual(before)
  })

  it.skipIf(process.platform === 'win32')('J1: a symbolic link to a valid JSON file -> UP-E06 not-a-file', async () => {
    const { exitCode, ioHelper, fetchArchive, before, after } = await runCase({
      beforeCommit: async (root) => {
        await writeFile(join(root, 'other.json'), JSON.stringify({ a: 1 }) + '\n')
        await symlink('other.json', join(root, 'range.json'))
      },
    })
    expect(exitCode).toBe(1)
    expect(ioHelper.stderrText).toMatch(/^UP-E06/m)
    expect(ioHelper.stderrText).toContain('not-a-file')
    expect(fetchArchive).not.toHaveBeenCalled()
    expect(after).toEqual(before)
  })
})

function swapCase(str) {
  return str.replace(/[A-Za-z]/g, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
}

describe('U11: repository comparison (J5)', () => {
  it('(a) a different repository -> UP-E05 with both repositories, fetchArchive not called', async () => {
    const fixture = await makeFixtureRange({
      rangeJson: { upstream: { repository: 'other-owner/other-repo', version: '3.0.0', commit: BASE_COMMIT } },
    })
    try {
      const deps = makeDeps({ cwd: fixture.root, env: fixture.env, runGit: vi.fn(createSpawnGitRunner()) })
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade'], ioHelper.io, deps)

      expect(exitCode).toBe(1)
      expect(ioHelper.stderrText).toMatch(/^UP-E05/m)
      expect(ioHelper.stderrText).toContain(jsonValue('other-owner/other-repo'))
      expect(ioHelper.stderrText).toContain(jsonValue(engineModule.UPSTREAM_SLUG))
      expect(deps.fetchArchive).not.toHaveBeenCalled()
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
    }
  })

  it('(b) repository differs only in ASCII letter case -> accepted (UP-I01)', async () => {
    const fixture = await makeFixtureRange({
      rangeJson: { upstream: { repository: swapCase(engineModule.UPSTREAM_SLUG), version: '3.0.0', commit: FIXED_COMMIT } },
    })
    try {
      const deps = makeDeps({ cwd: fixture.root, env: fixture.env, runGit: vi.fn(createSpawnGitRunner()) })
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade'], ioHelper.io, deps)

      expect(exitCode).toBe(0)
      expect(ioHelper.stdoutText).toMatch(/^UP-I01/m)
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
    }
  })
})

// 0011 U1 and U2 (D14; they replace 0006 U07 and U10's "missing upstream"): one text for every
// range that does not record its upstream version, copied from 0011's "Canonical strings".
const UP_E04 = {
  en: 'UP-E04: this range does not record which upstream version it came from (range.json is missing or has no "upstream"), and no --from was given; pass --from <version> or --from <commit>.\n',
  'zh-TW': 'UP-E04：這個靶場沒有記下它從哪一版上游建立（沒有 range.json，或裡面沒有 "upstream"），也沒有帶 --from；請帶上 --from <version> 或 --from <commit>。\n',
}

describe('0011 U1, U2: the upstream version is not recorded, no --from -> UP-E04', () => {
  const INPUTS = [
    ['no range.json', {}],
    ['{"primaryLocale":"en"}', { rangeJson: { primaryLocale: 'en' } }],
    ['{}', { rangeJson: {} }],
  ]
  const cases = INPUTS.flatMap(([label, fixtureArgs]) => Object.keys(UP_E04).map((lang) => [label, lang, fixtureArgs]))

  it.each(cases)('%s, %s: the whole text, exit 1, nothing downloaded or written', async (_label, lang, fixtureArgs) => {
    const fixture = await makeFixtureRange(fixtureArgs)
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const deps = makeDeps({ cwd: fixture.root, tmpRoot, env: fixture.env, runGit: vi.fn(createSpawnGitRunner()) })
      const before = await captureBefore(fixture)
      const ioHelper = makeIo()
      const exitCode = await run(['upgrade', '--lang', lang], ioHelper.io, deps)

      expect(ioHelper.stderrText).toBe(UP_E04[lang])
      expect(ioHelper.stdoutText).toBe('')
      expect(exitCode).toBe(1)
      expect(deps.fetchArchive).not.toHaveBeenCalled()
      await expectNW(before, fixture, tmpRoot)
    } finally {
      await cleanupMoveFixture(fixture, tmpRoot)
    }
  })
})

// U65 (traceability.md revision 3.1, J6, D11, D18; T-0061): a base read from range.json is
// downloaded through refs/tags/v<version>, and that archive's pax comment must equal the recorded
// commit. `TAG_COMMIT` is the commit upstream's tag names; `BASE_COMMIT` is what range.json claims
// (a fork-network commit, or a commit the tag no longer names).
describe('U65: range.json names a commit that is not its tag\'s (J6)', () => {
  const TAG_COMMIT = 'a'.repeat(40)
  const RANGE_JSON = { upstream: { repository: engineModule.UPSTREAM_SLUG, version: '3.0.0', commit: BASE_COMMIT } }

  async function runCase(byRef) {
    const fixture = await makeFixtureRange({ rangeJson: RANGE_JSON })
    const tmpRoot = await makeTmpRoot('create-wxl-upgrade-tmp-')
    try {
      const fetchArchive = makeRefFetchArchive(byRef)
      const deps = makeDeps({
        cwd: fixture.root,
        tmpRoot,
        env: fixture.env,
        runGit: vi.fn(createSpawnGitRunner()),
        packageVersion: '3.1.0',
        source: { version: '3.1.0' },
        fetchArchive,
      })
      const ioHelper = makeIo()
      const before = await snapshotTree(fixture.root)
      const exitCode = await run(['upgrade'], ioHelper.io, deps)
      const after = await snapshotTree(fixture.root)
      const leftovers = readdirSync(tmpRoot).filter((name) => name.startsWith('create-wxl-upgrade-'))
      return { exitCode, ioHelper, before, after, leftovers, refs: fetchArchive.mock.calls.map((call) => call[1]) }
    } finally {
      await rm(fixture.root, { recursive: true, force: true })
      await rm(fixture.env.HOME, { recursive: true, force: true })
      await rm(tmpRoot, { recursive: true, force: true })
    }
  }

  function expectRemediesInOrder(text) {
    const version = text.indexOf('--from <version>')
    const commit = text.indexOf('--from <commit>')
    const log = text.indexOf('git log -p -- range.json')
    expect(version).toBeGreaterThan(-1)
    expect(commit).toBeGreaterThan(version)
    expect(log).toBeGreaterThan(commit)
  }

  it('(a) the tag archive names another commit -> UP-E12 with the version, both commits and D18\'s remedies in order; exit 1, nothing written, no temporary entry left', async () => {
    const result = await runCase({
      'refs/tags/v3.0.0': { body: pristineArchive(TAG_COMMIT) },
      [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
    })
    expect(result.exitCode).toBe(1)
    expect(result.ioHelper.stderrText).toMatch(/^UP-E12/m)
    expect(result.ioHelper.stderrText).toContain('3.0.0')
    expect(result.ioHelper.stderrText).toContain(BASE_COMMIT)
    expect(result.ioHelper.stderrText).toContain(TAG_COMMIT)
    expectRemediesInOrder(result.ioHelper.stderrText)
    expect(result.after).toEqual(result.before)
    expect(result.leftovers).toEqual([])
  })

  it('(b) the same, with the tag archive also holding a `git~1` and a `.git` component -> UP-E12, not CW-E08 (the comment checks come first)', async () => {
    const entries = [
      ...PRISTINE_FIXTURE,
      { path: 'git~1/', type: 'dir', mode: 0o755 },
      { path: 'git~1/x', type: 'file', mode: 0o644, content: 'x\n' },
      { path: '.git/', type: 'dir', mode: 0o755 },
      { path: '.git/x', type: 'file', mode: 0o644, content: 'x\n' },
    ]
    const result = await runCase({
      'refs/tags/v3.0.0': { body: pristineArchive(TAG_COMMIT, { entries }) },
      [FIXED_COMMIT]: { body: pristineArchive(FIXED_COMMIT) },
    })
    expect(result.exitCode).toBe(1)
    expect(result.ioHelper.stderrText).toMatch(/^UP-E12/m)
    expect(result.ioHelper.stderrText).not.toContain('CW-E08')
    expect(result.after).toEqual(result.before)
    expect(result.leftovers).toEqual([])
  })

  it('(c) the same, with the target\'s download failing -> CW-E07 for the target (both archives are downloaded before either is validated)', async () => {
    const result = await runCase({
      'refs/tags/v3.0.0': { body: pristineArchive(TAG_COMMIT) },
      [FIXED_COMMIT]: new Error('network down'),
    })
    expect(result.exitCode).toBe(1)
    expect(result.ioHelper.stderrText).toMatch(/^CW-E07/m)
    expect(result.ioHelper.stderrText).toContain(FIXED_COMMIT)
    expect(result.ioHelper.stderrText).not.toContain('UP-E12')
    expect(result.refs).toEqual(['refs/tags/v3.0.0', FIXED_COMMIT])
    expect(result.after).toEqual(result.before)
    expect(result.leftovers).toEqual([])
  })
})
