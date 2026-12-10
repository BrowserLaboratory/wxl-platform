// T-0081, area U: the stops of step 7's moves (U-§4 steps 7a and 7b), run through
// `run(['upgrade'], io, deps)`. Every expected line is a literal from U-§4's canonical sentences.

import { describe, it, expect, afterEach, vi } from 'vitest'
import * as fsp from 'node:fs/promises'
import { appendFile, mkdir, writeFile, readFile, rm, rename, symlink, readlink, stat, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { LB, NT, EN3, BASE_COMMIT, recordFor, withMoveRun, expectNW } from './helpers/move-fixtures.mjs'
import { verifyGit } from './helpers/real-git.mjs'
import { makeGitHomeWithExcludes, makeGitHomeIdentityOnly } from './helpers/git-home.mjs'
import { makeTmpRoot } from './helpers/tmp.mjs'
import { recordingFs } from './helpers/fs-recorder.mjs'
import { failAt, fsError } from './helpers/fail-at.mjs'
import { jsonValue } from '../src/text.mjs'
import { createSpawnGitRunner } from '../src/git-runner.mjs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { snapshotTree, withoutRootMtime } from './helpers/snapshot.mjs'

const BASE_REMEDY =
  '; the base comes from --from <commit> or a commit that is not a release. Name a release with --from <version> and run upgrade again.'
const FROM_BASE = ['upgrade', '--from', BASE_COMMIT]

const e14Lines = (result) => result.stderrLines.filter((l) => l.startsWith('UP-E14'))

// Wave 8: the range side's canonical sentences, typed from traceability.md U-§4 (1560-1570), en.
const RANGE_HEAD = 'UP-E14: the range cannot be moved to the locale-folder layout'
const RANGE_SENTENCES = {
  'target-exists': (to) => `; ${jsonValue(to)} already exists. Move or delete it, commit, and run upgrade again.`,
  symlink: () => '; a symbolic link is in the way. Replace it with the files it points to, or remove it, commit, and run upgrade again.',
  ignored: () =>
    '; it is ignored, so the restore commands could not undo moving it. Track it with git add -f, or delete it, commit, and run upgrade again.',
  submodule: () =>
    '; it is a submodule or inside one, which the restore commands cannot undo. Move its pages out of the submodule, commit, and run upgrade again.',
  // Wave 9: typed from traceability.md U-§4 (1566).
  alias: () =>
    '; its name on disk differs from the name git tracks (letter case, Unicode form or a short name). Rename it with git mv to the tracked name, commit, and run upgrade again.',
  'new-ignored': () =>
    "; the range's rules ignore this new path. Remove the rule (in a .gitignore, .git/info/exclude or core.excludesFile), commit, and run upgrade again.",
  // `slug` / `name` arrive already escaped (E6: `jsonValue`'s escaping, without its two quotes).
  'orphan-brief': (slug) =>
    `; this translation brief has no English brief at platform/challenge/${slug}/index.md and no platform/challenge/${slug}/challenge.yaml. Add the English brief or delete the translation, commit, and run upgrade again.`,
  'legacy-brief': (name) =>
    `; this is the old single-file brief. Move it with git mv to platform/challenge/${name}/index.md, commit, and run upgrade again.`,
  frontmatter: () =>
    '; its front matter cannot be split line by line into challenge.yaml. Start each top-level key on its own line at column 0, without anchors or aliases between keys, commit, and run upgrade again.',
}
/** `E14(token, path, to?)`: one range-side line; `target-exists` names `to`. */
const E14 = (token, path, to) => `${RANGE_HEAD} (${token}): ${jsonValue(path)}${RANGE_SENTENCES[token](to)}`

// Wave 9 helpers (the plan's increment 0).

/** A `prepare` that captures `fixture.root`, so an fs wrapper can match `join(root, 'platform', ...)`
 * exactly and never B's copy under the temporary root, which ends in the same suffix. */
function rootedFs() {
  let root
  return {
    prepare: async (fixture) => {
      root = fixture.root
    },
    root: () => root,
    path: (...parts) => join(root, ...parts),
  }
}

/** A `runGit` that delegates to the real runner except for the one `check-ignore` call whose last
 * argument is `./<path>`: that call returns `answer` (a result object) or rejects with it (an Error). */
function stubCheckIgnore(path, answer) {
  const real = createSpawnGitRunner()
  return vi.fn(async (args, opts) => {
    if (args[0] === 'check-ignore' && args.at(-1) === `./${path}`) {
      if (answer instanceof Error) throw answer
      return answer
    }
    return real(args, opts)
  })
}

/** Probes the temporary volume in a directory of its own (a copy of upgrade-aliases.test.mjs's probe,
 * which that file does not export); only ENOENT means case-sensitive. */
async function isCaseInsensitive() {
  const dir = await makeTmpRoot('create-wxl-case-probe-')
  try {
    await writeFile(join(dir, 'CaseProbe.tmp'), 'x')
    try {
      await stat(join(dir, 'caseprobe.TMP'))
      return true
    } catch (err) {
      if (err?.code === 'ENOENT') return false
      throw err
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/** Skips a case that needs a native `realpath` reporting the stored name (as upgrade-aliases.test.mjs). */
const needCaseInsensitive = async (ctx) => {
  if (!['darwin', 'win32'].includes(process.platform) || !(await isCaseInsensitive())) {
    ctx.skip('P-9 relies on a native realpath reporting the stored name: macOS or Windows, on a case-insensitive file system only')
  }
}

const gitIn = (fixture, args) => verifyGit(args, { cwd: fixture.root, env: fixture.env })

const LR = { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }

/** The stop's shared assertions: the lines, exit 1, no UP-E09, NW, nothing staged. */
async function expectRangeStop(result, fixture, before, lines) {
  expect(e14Lines(result)).toEqual(lines)
  expect(result.exitCode).toBe(1)
  expect(result.stderr).not.toContain('UP-E09')
  await expectNW(before, fixture, result.tmpRoot)
  expect((await verifyGit(['diff', '--cached', '--name-only'], { cwd: fixture.root, env: fixture.env })).stdout).toBe('')
}

describe('U60: content tokens on the base side, at step 7', () => {
  it('(1) an unsplittable English brief in B', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    await withMoveRun(
      { range: LB, base: { ...LB, 'platform/challenge/s1/index.md': brief }, target: NT },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([
          'UP-E14: the base pristine range cannot be moved to the locale-folder layout (frontmatter): "platform/challenge/s1/index.md"' +
            BASE_REMEDY,
        ])
        expect(result.stderr).not.toContain('the range cannot')
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
  const BASE_HEAD = 'UP-E14: the base pristine range cannot be moved to the locale-folder layout'
  async function expectBaseStop(base, line) {
    await withMoveRun({ range: LB, base, target: NT }, { argv: FROM_BASE }, async (fixture, result, before) => {
      expect(e14Lines(result)).toEqual([line])
      expect(result.stderr).not.toContain('already exists')
      expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
      await expectNW(before, fixture, result.tmpRoot)
    })
  }

  it('(2) an orphan zh-TW brief x in B: the line equals U-§4\'s example', async () => {
    await expectBaseStop(
      { ...LB, 'platform/zh-TW/challenge/x/index.md': '---\ntitle: 乙\nlayout: challenge\n---\n\n# 乙\n' },
      `${BASE_HEAD} (orphan-brief): "platform/zh-TW/challenge/x/index.md"${BASE_REMEDY}`,
    )
  })

  it('(3) a single-file brief platform/challenge/x.md in B', async () => {
    await expectBaseStop(
      { ...LB, 'platform/challenge/x.md': '# X\n' },
      `${BASE_HEAD} (legacy-brief): "platform/challenge/x.md"${BASE_REMEDY}`,
    )
  })

  it('(4) both platform/x.md and platform/en/x.md in B: target-exists names the source and holds no "already exists"', async () => {
    const line = `${BASE_HEAD} (target-exists): "platform/x.md"${BASE_REMEDY}`
    await expectBaseStop({ ...LB, 'platform/x.md': '# X\n', 'platform/en/x.md': '# X en\n' }, line)
  })
})

describe('U60 (fix round): base-side lines are sorted and one per (path, token), D96 and E2', () => {
  const line = (token, path) => `${'UP-E14: the base pristine range cannot be moved to the locale-folder layout'} (${token}): "${path}"${BASE_REMEDY}`

  it('(6) one English brief with both destinations in B: one target-exists line, not two', async () => {
    await withMoveRun(
      {
        range: LB,
        base: { ...LB, 'platform/en/challenge/s1/index.md': '# en\n', 'platform/challenge/s1/challenge.yaml': 'number: 1\n' },
        target: NT,
      },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([line('target-exists', 'platform/challenge/s1/index.md')])
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })

  it('(7) failures of three tokens at three paths print sorted by path', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    await withMoveRun(
      {
        range: LB,
        base: {
          ...LB,
          'platform/challenge/s1/index.md': brief,
          'platform/challenge/x.md': '# X\n',
          'platform/a.md': '# A\n',
          'platform/en/a.md': '# A en\n',
        },
        target: NT,
      },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([
          line('target-exists', 'platform/a.md'),
          line('frontmatter', 'platform/challenge/s1/index.md'),
          line('legacy-brief', 'platform/challenge/x.md'),
        ])
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
})

describe("U60 case 5: 7b's own write failure", () => {
  const slash = (p) => String(p).replace(/\\/g, '/')

  it("(5) a write inside B's temporary directory fails -> CW-E09 naming it", async () => {
    let failedPath
    let recorded
    const fs = (tmpRoot) => {
      const { fs: wrapped, calls } = recordingFs({
        writeFile: failAt('writeFile', (_n, args) => {
          const full = slash(args[0])
          if (full.startsWith(slash(tmpRoot)) && full.endsWith('/platform/en/only-b.md')) {
            failedPath = args[0]
            return fsError('EACCES')
          }
          return null
        }),
      })
      recorded = calls
      return wrapped
    }
    await withMoveRun(
      { range: LB, base: { ...LB, 'platform/only-b.md': '# only B\n' }, target: NT },
      { argv: FROM_BASE, fs },
      async (fixture, result, before) => {
        expect(failedPath).toBeDefined()
        expect(result.stderr).not.toContain('UP-E09')
        expect(result.exitCode).toBe(1)
        expect(result.stderrLines[0].startsWith('CW-E09: a file-system error at "')).toBe(true)
        expect(result.stderrLines[0]).toContain(jsonValue(failedPath))
        expect(result.stderr).not.toContain('UP-E14')
        expect(result.stderr).not.toContain('UP-E11')
        await expectNW(before, fixture, result.tmpRoot)

        // step 7: the deletes come before the writes
        const baseTmp = slash(failedPath).slice(0, -'/platform/en/only-b.md'.length)
        const failingAt = recorded.findIndex((c) => c.method === 'writeFile' && c.args[0] === failedPath)
        const unlinkedBefore = recorded
          .slice(0, failingAt)
          .filter((c) => c.method === 'unlink')
          .map((c) => slash(c.args[0]))
        for (const rest of ['platform/only-b.md', 'platform/index.md', 'platform/guide/a.md', 'platform/challenge/s1/index.md']) {
          expect(unlinkedBefore, rest).toContain(`${baseTmp}/${rest}`)
        }
      },
    )
  })
})

/** Appends `rules` to the fixture's `.git/info/exclude`. */
const exclude = (...rules) => async (fixture) => {
  await mkdir(join(fixture.root, '.git', 'info'), { recursive: true })
  await appendFile(join(fixture.root, '.git', 'info', 'exclude'), rules.join('\n') + '\n')
}

describe('U50: a destination exists', () => {
  it('(1) tracked platform/en/guide/a.md', async () => {
    await withMoveRun(
      { range: { ...LB, 'platform/en/guide/a.md': '# existing\n' }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      {},
      (fixture, result, before) =>
        expectRangeStop(result, fixture, before, [E14('target-exists', 'platform/guide/a.md', 'platform/en/guide/a.md')]),
    )
  })

  it('(2) untracked platform/en/guide/a.md ignored by the rule platform/en/guide/a.md in .git/info/exclude', async () => {
    const prepare = async (fixture) => {
      await exclude('platform/en/guide/a.md')(fixture)
      await mkdir(join(fixture.root, 'platform', 'en', 'guide'), { recursive: true })
      await writeFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), '# ignored, untracked\n')
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [
        E14('new-ignored', 'platform/en/guide/a.md'),
        E14('target-exists', 'platform/guide/a.md', 'platform/en/guide/a.md'),
      ]),
    )
  })

  it('(3) platform/en a tracked regular file', async () => {
    await withMoveRun(
      { range: { ...LB, 'platform/en': 'a file, not a folder\n' }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (fixture, result, before) => {
        await expectRangeStop(result, fixture, before, [
          E14('target-exists', 'platform/challenge/s1/index.md', 'platform/en/challenge/s1/index.md'),
          E14('target-exists', 'platform/guide/a.md', 'platform/en/guide/a.md'),
          E14('target-exists', 'platform/index.md', 'platform/en/index.md'),
        ])
        expect(result.stderr).not.toContain('CW-E14')
      },
    )
  })

  const S1_DECL_LINE = E14('target-exists', 'platform/challenge/s1/index.md', 'platform/challenge/s1/challenge.yaml')

  it('(4) tracked platform/challenge/s1/challenge.yaml', async () => {
    await withMoveRun(
      { range: { ...LB, 'platform/challenge/s1/challenge.yaml': 'number: 9\n' }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      {},
      (fixture, result, before) => expectRangeStop(result, fixture, before, [S1_DECL_LINE]),
    )
  })

  it('(5) both platform/en/challenge/s1/index.md and platform/challenge/s1/challenge.yaml tracked', async () => {
    await withMoveRun(
      {
        range: { ...LB, 'platform/en/challenge/s1/index.md': '# en\n', 'platform/challenge/s1/challenge.yaml': 'number: 9\n' },
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
      },
      {},
      (fixture, result, before) => expectRangeStop(result, fixture, before, [S1_DECL_LINE]),
    )
  })

  // B-01. Skipped on win32: a committed symbolic link needs a privilege or developer mode there.
  it.skipIf(process.platform === 'win32')('(6) platform/challenge/s1/challenge.yaml a tracked link to docs-x/s1.yaml', async () => {
    const prepare = withLinks({
      files: { 'docs-x/s1.yaml': 'number: 9\n' },
      links: { 'platform/challenge/s1/challenge.yaml': '../../../docs-x/s1.yaml' },
    })
    await withMoveRun({ ...LR, prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('symlink', 'platform/challenge/s1/challenge.yaml')]),
    )
  })
})

describe('U64: the stops in Traditional Chinese', () => {
  it('U50 case 1 with --lang zh-TW', async () => {
    await withMoveRun(
      { range: { ...LB, 'platform/en/guide/a.md': '# existing\n' }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      { argv: ['upgrade', '--lang', 'zh-TW'] },
      (fixture, result, before) =>
        expectRangeStop(result, fixture, before, [
          'UP-E14：靶場 無法搬到語系資料夾版面（target-exists）："platform/guide/a.md"；"platform/en/guide/a.md" 已經存在。請把它搬走或刪除、commit 之後再執行 upgrade。',
        ]),
    )
  })

  it('U61 case 1 with --lang zh-TW', async () => {
    const r = rootedFs()
    const prepare = async (fixture) => {
      await r.prepare(fixture)
      await exclude('platform/en/guide/a.md')(fixture)
      await mkdir(join(fixture.root, 'platform', 'en', 'guide'), { recursive: true })
      await writeFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), '# ignored, untracked\n')
    }
    const fs = () => ({
      ...fsp,
      realpath: async (p, ...rest) =>
        String(p) === r.path('platform', 'guide', 'a.md')
          ? join(await fsp.realpath(r.root()), 'platform', 'Guide', 'a.md')
          : fsp.realpath(p, ...rest),
    })
    await withMoveRun({ ...LR, prepare }, { argv: ['upgrade', '--lang', 'zh-TW'], fs }, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [
        'UP-E14：靶場 無法搬到語系資料夾版面（new-ignored）："platform/en/guide/a.md"；靶場的規則會忽略這個新路徑。請移除這條規則（在某個 .gitignore、.git/info/exclude 或 core.excludesFile 裡）、commit 之後再執行 upgrade。',
        'UP-E14：靶場 無法搬到語系資料夾版面（alias）："platform/guide/a.md"；它在磁碟上的名稱和 git 追蹤的名稱不同（大小寫、Unicode 形式或短檔名）。請用 git mv 改成追蹤的名稱、commit 之後再執行 upgrade。',
        'UP-E14：靶場 無法搬到語系資料夾版面（target-exists）："platform/guide/a.md"；"platform/en/guide/a.md" 已經存在。請把它搬走或刪除、commit 之後再執行 upgrade。',
      ]),
    )
  })
})

describe('U59: content tokens on the range side', () => {
  const ZH_Q = '---\ntitle: 乙\nlayout: challenge\n---\n\n# 乙\n'
  const stop = (range, lines, extra = {}) =>
    withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), ...extra }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, lines),
    )

  it("(1) the teacher's s1 brief without a closing fence", async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    await withMoveRun(
      { range: { ...LB, 'platform/challenge/s1/index.md': brief }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (fixture, result, before) => {
        await expectRangeStop(result, fixture, before, [E14('frontmatter', 'platform/challenge/s1/index.md')])
        expect(result.stderr).not.toContain('base pristine range')
      },
    )
  })

  it('(2) a tracked platform/zh-TW/challenge/q/index.md with no English brief and no declaration', async () => {
    await stop({ ...LB, 'platform/zh-TW/challenge/q/index.md': ZH_Q }, [E14('orphan-brief', 'platform/zh-TW/challenge/q/index.md', 'q')])
  })

  it('(3) a tracked platform/challenge/x.md', async () => {
    await stop({ ...LB, 'platform/challenge/x.md': '# X\n' }, [E14('legacy-brief', 'platform/challenge/x.md', 'x')])
  })

  it.skipIf(process.platform === 'win32')(
    '(E6) an orphan translation brief whose slug holds ESC (a file name cannot hold 0x1b on win32)',
    async () => {
      const path = 'platform/zh-TW/challenge/q\u001b[31m/index.md'
      await withMoveRun(
        { range: { ...LB, [path]: ZH_Q }, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) },
        {},
        async (fixture, result, before) => {
          // The six characters `\u001b` stand in the line; the control character itself does not.
          const escaped = 'q\\u001b[31m'
          expect(escaped).toHaveLength(11)
          await expectRangeStop(result, fixture, before, [
            `${RANGE_HEAD} (orphan-brief): "platform/zh-TW/challenge/${escaped}/index.md"` +
              `; this translation brief has no English brief at platform/challenge/${escaped}/index.md and no platform/challenge/${escaped}/challenge.yaml. Add the English brief or delete the translation, commit, and run upgrade again.`,
          ])
          expect(result.stderr).not.toContain('\x1b')
        },
      )
    },
  )
})

/** A run env whose global `core.excludesFile` holds `rules` (an extra `HOME`, removed by `done`). */
async function withGlobalExcludes(rules, body) {
  const { homeDir } = await makeGitHomeWithExcludes()
  try {
    await writeFile(join(homeDir, 'global-ignore'), rules)
    await body({ HOME: homeDir, XDG_CONFIG_HOME: join(homeDir, '.config') })
  } finally {
    await rm(homeDir, { recursive: true, force: true })
  }
}

describe('U58: a rule ignores a new path', () => {
  it('(1) rule platform/en/ in a committed .gitignore', async () => {
    const prepare = async (fixture) => {
      await appendFile(join(fixture.root, '.gitignore'), 'platform/en/\n')
      await fixture.commit('ignore platform/en')
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(
        result,
        fixture,
        before,
        EN3.map((to) => E14('new-ignored', to)),
      ),
    )
  })

  it('(3) rule platform/en/index.md only in core.excludesFile', async () => {
    await withGlobalExcludes('platform/en/index.md\n', async (env) => {
      await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, { env }, (fixture, result, before) =>
        expectRangeStop(result, { ...fixture, env: { ...fixture.env, ...env } }, before, [E14('new-ignored', 'platform/en/index.md')]),
      )
    })
  })

  it('(2) rule *.yaml in .git/info/exclude', async () => {
    await withMoveRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare: exclude('*.yaml') },
      {},
      (fixture, result, before) =>
        expectRangeStop(result, fixture, before, [E14('new-ignored', 'platform/challenge/s1/challenge.yaml')]),
    )
  })
})

/** Adds tracked files and links (`links`: link path -> target text), then commits. */
const withLinks = ({ files = {}, links = {} }) => async (fixture) => {
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(fixture.root, ...path.split('/').slice(0, -1)), { recursive: true })
    await writeFile(join(fixture.root, ...path.split('/')), text)
  }
  for (const [path, target] of Object.entries(links)) {
    await mkdir(join(fixture.root, ...path.split('/').slice(0, -1)), { recursive: true })
    await symlink(target, join(fixture.root, ...path.split('/')))
  }
  await fixture.commit('links')
}

/** `check-ignore` calls whose last argument starts with `prefix` (`./platform/...`). */
const checkIgnoreCalls = (result, prefix) =>
  result.runGit.mock.calls.filter(([args]) => args[0] === 'check-ignore' && String(args.at(-1)).startsWith(prefix))

// Needs a symbolic link: skipped on Windows.
describe.skipIf(process.platform === 'win32')('U51: symbolic links', () => {
  const KEEP = { 'docs-en/keep.txt': 'kept\n' }

  async function expectLinkedEn(prepare) {
    const reals = []
    const fs = () => ({ ...fsp, realpath: async (...args) => (reals.push(String(args[0])), fsp.realpath(...args)) })
    await withMoveRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare },
      { fs },
      async (fixture, result, before) => {
        await expectRangeStop(
          result,
          fixture,
          before,
          EN3.map((to) => E14('symlink', to)),
        )
        expect(result.stderr).not.toContain('alias')
        expect(result.stderr).not.toContain('target-exists')
        expect(result.stderr).not.toContain('CW-E14')
        expect(checkIgnoreCalls(result, './platform/en/')).toEqual([])
        expect(reals.filter((p) => /[\\/]platform[\\/]en([\\/]|$)/.test(p))).toEqual([])
      },
    )
  }

  it('(4) platform/en a tracked link to docs-en/ (only keep.txt)', async () => {
    await expectLinkedEn(withLinks({ files: KEEP, links: { 'platform/en': '../docs-en' } }))
  })

  const { 'platform/zh-TW/challenge/s1/index.md': ZH_S1, ...LB_NO_ZH } = LB
  const ZH_BRIEF = 'platform/zh-TW/challenge/s1/index.md'

  it('(5) platform/zh-TW a tracked link to docs-zh/, which holds challenge/s1/index.md (LB\'s zh-TW bytes)', async () => {
    const prepare = withLinks({ files: { 'docs-zh/challenge/s1/index.md': ZH_S1 }, links: { 'platform/zh-TW': '../docs-zh' } })
    await withMoveRun({ range: LB_NO_ZH, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, async (fixture, result, before) => {
      await expectRangeStop(result, fixture, before, [E14('symlink', ZH_BRIEF)])
      expect(checkIgnoreCalls(result, `./${ZH_BRIEF}`)).toEqual([])
    })
  })

  it('(3) an untracked link platform/notes.md to docs-x/a.md, ignored by .git/info/exclude', async () => {
    const prepare = async (fixture) => {
      await withLinks({ files: { 'docs-x/a.md': '# a\n' } })(fixture)
      await exclude('platform/notes.md')(fixture)
      await symlink('../docs-x/a.md', join(fixture.root, 'platform', 'notes.md'))
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, async (fixture, result, before) => {
      await expectRangeStop(result, fixture, before, [E14('symlink', 'platform/notes.md')])
      expect(checkIgnoreCalls(result, './platform/notes.md')).toEqual([])
    })
  })

  it('(2) platform/guide a tracked link to the tracked directory docs-x/ (holds a.md); no platform/guide/a.md in the index', async () => {
    const { 'platform/guide/a.md': _a, ...rest } = LB
    await withMoveRun(
      {
        range: rest,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: withLinks({ files: { 'docs-x/a.md': '# a\n' }, links: { 'platform/guide': '../docs-x' } }),
      },
      {},
      (fixture, result, before) => expectRangeStop(result, fixture, before, [E14('symlink', 'platform/guide')]),
    )
  })

  it('(6) range = NT, B = T = NT, an untracked ignored link platform/link.md', async () => {
    const prepare = async (fixture) => {
      await withLinks({ files: { 'docs-x/a.md': '# a\n' } })(fixture)
      await exclude('platform/link.md')(fixture)
      await symlink('../docs-x/a.md', join(fixture.root, 'platform', 'link.md'))
    }
    await withMoveRun({ range: NT, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('symlink', 'platform/link.md')]),
    )
  })

  it('(1) platform/guide/a.md a tracked link to the tracked file docs-x/a.md', async () => {
    const { 'platform/guide/a.md': _a, ...rest } = LB
    const seen = []
    const watch = (name) => async (...args) => (seen.push([name, String(args[0])]), fsp[name](...args))
    const fs = () => ({ ...fsp, readFile: watch('readFile'), realpath: watch('realpath') })
    await withMoveRun(
      {
        range: rest,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: withLinks({ files: { 'docs-x/a.md': '# a\n' }, links: { 'platform/guide/a.md': '../../docs-x/a.md' } }),
      },
      { fs },
      async (fixture, result, before) => {
        await expectRangeStop(result, fixture, before, [E14('symlink', 'platform/guide/a.md')])
        expect(seen.filter(([, p]) => /[\\/]platform[\\/]guide[\\/]a\.md$/.test(p))).toEqual([])
        expect(seen.length).toBeGreaterThan(0) // the recorder is live: other reads went through it
      },
    )
  })

  it('(4b) as (4) with docs-en/index.md also tracked', async () => {
    await expectLinkedEn(
      withLinks({ files: { ...KEEP, 'docs-en/index.md': '# through the link\n' }, links: { 'platform/en': '../docs-en' } }),
    )
  })
})

const submoduleScratch = []
afterEach(async () => {
  for (const dir of submoduleScratch.splice(0)) await rm(dir, { recursive: true, force: true })
})

/** `prepare`: a clean submodule at `path`, whose source repo holds `files`; committed in the range. */
const withSubmodule = (path, files = { 'kept.txt': 'kept inside the submodule\n' }) => async (fixture) => {
  const root = await makeTmpRoot('create-wxl-upgrade-submodule-src-')
  const home = await makeGitHomeIdentityOnly()
  submoduleScratch.push(root, home)
  const env = { HOME: home, PATH: process.env.PATH, XDG_CONFIG_HOME: join(home, '.config'), LANG: 'en_US.UTF-8' }
  for (const [name, text] of Object.entries(files)) await writeFile(join(root, name), text)
  await verifyGit(['init', '-q'], { cwd: root, env })
  await verifyGit(['add', '-A'], { cwd: root, env })
  await verifyGit(['commit', '-q', '-m', 'submodule fixture'], { cwd: root, env })
  await verifyGit(['-c', 'protocol.file.allow=always', 'submodule', 'add', root, path], { cwd: fixture.root, env: fixture.env })
  await fixture.commit('submodule')
}

describe('U54: gitlinks', () => {
  it('(1) platform/ext a clean submodule', async () => {
    await withMoveRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare: withSubmodule('platform/ext') },
      {},
      (fixture, result, before) => expectRangeStop(result, fixture, before, [E14('submodule', 'platform/ext')]),
    )
  })

  it('(2) platform/en a clean submodule holding only kept.txt', async () => {
    await withMoveRun(
      { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare: withSubmodule('platform/en') },
      {},
      async (fixture, result, before) => {
        await expectRangeStop(
          result,
          fixture,
          before,
          EN3.map((to) => E14('submodule', to)),
        )
        expect(result.stderr).not.toContain('CW-E14')
      },
    )
  })
})

// U1's LR run, typed from the plan: the count line, five path lines and the record line.
const R6_U1 = [
  'R6: moved to the locale-folder layout: 5 paths',
  'R6: "platform/challenge/s1/index.md" -> "platform/en/challenge/s1/index.md"',
  'R6: "platform/challenge/s1/index.md" -> "platform/challenge/s1/challenge.yaml" (declaration)',
  'R6: "platform/guide/a.md" -> "platform/en/guide/a.md"',
  'R6: "platform/index.md" -> "platform/en/index.md"',
  'R6: "platform/zh-TW/challenge/s1/index.md" (declaration removed)',
  'R6: range.json records "primaryLocale": "en"',
]
const r6Lines = (result) => result.stdoutLines.filter((l) => l.startsWith('R6:'))
const lsFilesS = async (fixture, path) => (await verifyGit(['ls-files', '-s', path], { cwd: fixture.root, env: fixture.env })).stdout

describe('U144: excluded areas cause no stop', () => {
  const unchangedIgnored = (path, rule) => async () => {
    const text = `# ignored, left alone: ${path}\n`
    const prepare = async (fixture) => {
      await exclude(rule)(fixture)
      await untracked(fixture, path, text)
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, async (fixture, result) => {
      expect(result.exitCode, result.stderr).toBe(0)
      expect(result.stderr).not.toContain('UP-E14')
      expect(await readFile(join(fixture.root, ...path.split('/')), 'utf8')).toBe(text)
      expect(r6Lines(result)).toEqual(R6_U1)
    })
  }

  const excludedLink = (linkPath) => async () => {
    const link = join(...linkPath.split('/'))
    const up = '../'.repeat(linkPath.split('/').length - 1)
    let targetBefore
    await withMoveRun(
      {
        range: LB,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: async (fixture) => {
          await withLinks({ files: { 'docs-x/a.md': '# a\n' }, links: { [linkPath]: `${up}docs-x/a.md` } })(fixture)
          targetBefore = await readlink(join(fixture.root, link))
        },
      },
      {},
      async (fixture, result) => {
        expect(result.exitCode, result.stderr).toBe(0)
        expect(result.stderr).not.toContain('UP-E14')
        expect(await readlink(join(fixture.root, link))).toBe(targetBefore)
        expect(r6Lines(result)).toEqual(R6_U1)
      },
    )
  }

  // Needs a symbolic link: skipped on Windows.
  it.skipIf(process.platform === 'win32')('(3) a link platform/shared/x.md', excludedLink('platform/shared/x.md'))
  // Added beside (3): the directory skip alone keeps `platform/shared/` out of the walk, so only a
  // link whose own name is excluded exercises the walk's link branch.
  // Needs a symbolic link: skipped on Windows.
  it.skipIf(process.platform === 'win32')('(3b) a link platform/.x.md', excludedLink('platform/.x.md'))

  it('(1) untracked ignored platform/.draft.md', unchangedIgnored('platform/.draft.md', 'platform/.draft.md'))
  it('(2) untracked ignored platform/node_modules/x/README.md', unchangedIgnored('platform/node_modules/x/README.md', 'platform/node_modules/'))

  it('(4) a gitlink platform/shared/ext', async () => {
    let indexBefore
    await withMoveRun(
      {
        range: LB,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: async (fixture) => {
          await withSubmodule('platform/shared/ext')(fixture)
          indexBefore = await lsFilesS(fixture, 'platform/shared/ext')
        },
      },
      {},
      async (fixture, result) => {
        expect(result.exitCode, result.stderr).toBe(0)
        expect(result.stderr).not.toContain('UP-E14')
        expect(indexBefore).toMatch(/^160000 /)
        expect(await lsFilesS(fixture, 'platform/shared/ext')).toBe(indexBefore)
        expect(await readFile(join(fixture.root, 'platform', 'shared', 'ext', 'kept.txt'), 'utf8')).toBe('kept inside the submodule\n')
        expect(r6Lines(result)).toEqual(R6_U1)
      },
    )
  })

  // Fix round (wave 8): the root of an excluded area is excluded as well -- the walk and the gitlink
  // scan test `${path}/` like the directory branch, as the site's own walk does.
  const { 'platform/challenge/s1/src/app.py': SRC_APP, ...LB_NO_SRC } = LB

  it.each(['platform/public', 'platform/shared', 'platform/challenge/s1/src'])('(5) a gitlink at the area root %s', async (path) => {
    let indexBefore
    await withMoveRun(
      {
        range: LB_NO_SRC,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: async (fixture) => {
          await withSubmodule(path)(fixture)
          indexBefore = await lsFilesS(fixture, path)
        },
      },
      {},
      async (fixture, result) => {
        expect(result.exitCode, result.stderr).toBe(0)
        expect(result.stderr).not.toContain('UP-E14')
        expect(indexBefore).toMatch(/^160000 /)
        expect(await lsFilesS(fixture, path)).toBe(indexBefore)
        expect(r6Lines(result)).toEqual(R6_U1)
      },
    )
  })

  // Needs a symbolic link: skipped on Windows.
  it.skipIf(process.platform === 'win32').each(['platform/public', 'platform/shared', 'platform/challenge/s1/src'])(
    '(6) a link to a directory at the area root %s',
    async (linkPath) => {
      const up = '../'.repeat(linkPath.split('/').length - 1)
      let targetBefore
      await withMoveRun(
        {
          range: LB_NO_SRC,
          base: LB,
          target: NT,
          rangeJson: recordFor(BASE_COMMIT),
          prepare: async (fixture) => {
            await withLinks({ files: { 'docs-x/a.md': '# a\n' }, links: { [linkPath]: `${up}docs-x` } })(fixture)
            targetBefore = await readlink(join(fixture.root, ...linkPath.split('/')))
          },
        },
        {},
        async (fixture, result) => {
          expect(result.exitCode, result.stderr).toBe(0)
          expect(result.stderr).not.toContain('UP-E14')
          expect(await readlink(join(fixture.root, ...linkPath.split('/')))).toBe(targetBefore)
          expect(r6Lines(result)).toEqual(R6_U1)
        },
      )
    },
  )

  // RV2-16: the walk does not descend a link, `platform` itself included. The range has no tracked
  // `platform/` path, so there is no move and no stop.
  // Needs a symbolic link: skipped on Windows.
  it.skipIf(process.platform === 'win32')('(7) platform is a tracked link to a directory', async () => {
    const prepare = async (fixture) => {
      await rename(join(fixture.root, 'platform'), join(fixture.root, 'docs-p'))
      await symlink('docs-p', join(fixture.root, 'platform'))
      await fixture.commit('platform becomes a link')
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, async (fixture, result) => {
      expect(result.exitCode, result.stderr).toBe(0)
      expect(result.stderr).not.toContain('CW-E14')
      expect(result.stderr).not.toContain('UP-E14')
      expect(r6Lines(result)).toEqual(['R6: moved to the locale-folder layout: 0 paths'])
      expect(await readlink(join(fixture.root, 'platform'))).toBe('docs-p')
    })
  })
})

/** An untracked page written at `path` (after the fixture's commits). */
const untracked = async (fixture, path, text = '# untracked\n') => {
  await mkdir(join(fixture.root, ...path.split('/').slice(0, -1)), { recursive: true })
  await writeFile(join(fixture.root, ...path.split('/')), text)
}

describe('U53: ignored pages', () => {
  const NOTES = 'platform/notes.md'

  it('(1) untracked platform/notes.md ignored by .gitignore', async () => {
    const prepare = async (fixture) => {
      await appendFile(join(fixture.root, '.gitignore'), 'platform/notes.md\n')
      await fixture.commit('ignore notes')
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('ignored', NOTES)]),
    )
  })

  it('(2) ignored by .git/info/exclude', async () => {
    const prepare = async (fixture) => {
      await exclude(NOTES)(fixture)
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('ignored', NOTES)]),
    )
  })

  // The range of the D125 rows: LB without its zh-TW brief of s1.
  const { 'platform/zh-TW/challenge/s1/index.md': ZH_S1, ...LB_NO_ZH } = LB
  const ZH_BRIEF = 'platform/zh-TW/challenge/s1/index.md'

  it('(4) the zh-TW brief of s1 untracked and ignored', async () => {
    const prepare = async (fixture) => {
      await exclude(ZH_BRIEF)(fixture)
      await untracked(fixture, ZH_BRIEF, ZH_S1)
    }
    await withMoveRun({ range: LB_NO_ZH, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('ignored', ZH_BRIEF)]),
    )
  })

  it('(5) range = NT (no tracked legacy page), B = T = NT, untracked platform/notes.md ignored by .git/info/exclude', async () => {
    const prepare = async (fixture) => {
      await exclude(NOTES)(fixture)
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ range: NT, base: NT, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('ignored', NOTES)]),
    )
  })

  it('(3) ignored by core.excludesFile (makeGitHomeWithExcludes)', async () => {
    await withGlobalExcludes(`${NOTES}\n`, async (env) => {
      await withMoveRun(
        { range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare: (fixture) => untracked(fixture, NOTES) },
        { env },
        (fixture, result, before) =>
          expectRangeStop(result, { ...fixture, env: { ...fixture.env, ...env } }, before, [E14('ignored', NOTES)]),
      )
    })
  })
})

describe('U153: translation briefs the transform cannot see (D125)', () => {
  const { 'platform/zh-TW/challenge/s1/index.md': ZH_S1, ...LB_NO_ZH } = LB
  const ZH_BRIEF = 'platform/zh-TW/challenge/s1/index.md'

  it('(a) zh-TW brief untracked and ignored', async () => {
    const prepare = async (fixture) => {
      await exclude(ZH_BRIEF)(fixture)
      await untracked(fixture, ZH_BRIEF, ZH_S1)
    }
    await withMoveRun({ range: LB_NO_ZH, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('ignored', ZH_BRIEF)]),
    )
  })

  // Needs a symbolic link: skipped on Windows.
  describe.skipIf(process.platform === 'win32')('links (non-Windows)', () => {
    const noZhCheckIgnore = (result) => expect(checkIgnoreCalls(result, './platform/zh-TW/')).toEqual([])
    const stop = async (range, prepare, lines) =>
      withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT), prepare }, {}, async (fixture, result, before) => {
        await expectRangeStop(result, fixture, before, lines)
        noZhCheckIgnore(result)
      })

    it('(b) platform/zh-TW a tracked link to a directory holding the brief', async () => {
      await stop(
        LB_NO_ZH,
        withLinks({ files: { 'docs-zh/challenge/s1/index.md': ZH_S1 }, links: { 'platform/zh-TW': '../docs-zh' } }),
        [E14('symlink', ZH_BRIEF)],
      )
    })

    it('(c) platform/zh-TW/challenge a tracked link', async () => {
      await stop(
        LB_NO_ZH,
        withLinks({ files: { 'docs-zh/challenge/s1/index.md': ZH_S1 }, links: { 'platform/zh-TW/challenge': '../../docs-zh/challenge' } }),
        [E14('symlink', ZH_BRIEF)],
      )
    })

    it('(d) as (b) with three slugs', async () => {
      const brief = (n) => LB['platform/challenge/s1/index.md'].replace('title: S1', `title: S${n}`)
      await stop(
        { ...LB_NO_ZH, 'platform/challenge/s2/index.md': brief(2), 'platform/challenge/s3/index.md': brief(3) },
        withLinks({
          files: Object.fromEntries([1, 2, 3].map((n) => [`docs-zh/challenge/s${n}/index.md`, ZH_S1])),
          links: { 'platform/zh-TW': '../docs-zh' },
        }),
        [1, 2, 3].map((n) => E14('symlink', `platform/zh-TW/challenge/s${n}/index.md`)),
      )
    })
  })
})

// Needs a symbolic link: skipped on Windows.
describe.skipIf(process.platform === 'win32')('U52: a dangling non-page link', () => {
  it('LR + tracked dangling link platform/x.png: exit 0, the link kept, no UP-E14, R6 is U1\'s lines', async () => {
    const link = join('platform', 'x.png')
    let before
    await withMoveRun(
      {
        range: LB,
        base: LB,
        target: NT,
        rangeJson: recordFor(BASE_COMMIT),
        prepare: async (fixture) => {
          await withLinks({ links: { 'platform/x.png': '../nowhere/x.png' } })(fixture)
          before = await readlink(join(fixture.root, link))
        },
      },
      {},
      async (fixture, result) => {
        expect(result.exitCode, result.stderr).toBe(0)
        expect(result.stderr).not.toContain('UP-E14')
        expect(await readlink(join(fixture.root, link))).toBe(before)
        expect(r6Lines(result)).toEqual(R6_U1)
      },
    )
  })
})

// Wave 9: RC3's name-on-disk test (U56, U55, U57), read errors (U62, U154), git failures (U63).
describe('U56: realpath models through a wrapped deps.fs', () => {
  /** An fs whose `realpath` answers `modelled(path, real)` for the paths it names, else the real one. */
  const modelFs = (answer) => () => ({
    ...fsp,
    realpath: async (p, ...rest) => (await answer(String(p))) ?? fsp.realpath(p, ...rest),
  })

  it('(1) realpath of platform/guide/a.md -> <root>/platform/Guide/a.md', async () => {
    const r = rootedFs()
    const fs = modelFs(async (p) =>
      p === r.path('platform', 'guide', 'a.md') ? join(await fsp.realpath(r.root()), 'platform', 'Guide', 'a.md') : undefined,
    )
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs }, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [E14('alias', 'platform/guide/a.md')]),
    )
  })

  it('(3) realpath of platform -> <root>/PLATFO~1 (only that call)', async () => {
    const r = rootedFs()
    const fs = modelFs(async (p) => (p === r.path('platform') ? join(await fsp.realpath(r.root()), 'PLATFO~1') : undefined))
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs }, async (fixture, result, before) => {
      await expectRangeStop(
        result,
        fixture,
        before,
        EN3.map((to) => E14('alias', to)),
      )
      expect(result.stderr).not.toContain('platform/challenge/s1/challenge.yaml')
    })
  })

  it('(2b) LR plus a page committed under an NFD name (macOS precomposes it to NFC in the index)', async (ctx) => {
    if (process.platform !== 'darwin') ctx.skip('git precomposes Unicode names only on macOS')
    const PAGE = '# Caf\u00e9\n\nline 1\nline 2\n'
    await withMoveRun({ ...LR, range: { ...LB, 'platform/café.md': PAGE } }, {}, async (fixture, result) => {
      const tracked = (await gitIn(fixture, ['ls-files', '-z'])).stdout.split('\0')
      if (!tracked.includes('platform/café.md')) ctx.skip('core.precomposeunicode is off: the index holds the NFD name')
      expect(result.exitCode).toBe(0)
      expect(result.stderr).not.toContain('UP-E14')
      expect(r6Lines(result)).toContain('R6: "platform/café.md" -> "platform/en/café.md"')
    })
  })

  it('(2) LR plus platform/café.md whose realpath returns the NFD form', async () => {
    const PAGE = '# Café\n\nline 1\nline 2\n'
    const fs = modelFs(async (p) => (p.normalize('NFC').endsWith('café.md') ? (await fsp.realpath(p)).normalize('NFD') : undefined))
    await withMoveRun({ ...LR, range: { ...LB, 'platform/café.md': PAGE } }, { fs }, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stderr).not.toContain('UP-E14')
      expect(await readFile(join(fixture.root, 'platform', 'en', 'café.md'), 'utf8')).toBe(PAGE)
      expect(await stat(join(fixture.root, 'platform', 'café.md')).catch((err) => err.code)).toBe('ENOENT')
      expect(r6Lines(result)).toContain('R6: moved to the locale-folder layout: 6 paths')
      expect(r6Lines(result)).toContain('R6: "platform/café.md" -> "platform/en/café.md"')
    })
  })
})

describe('U61: three failures at two paths; a failing transform runs no range check', () => {
  it('(1) U50 case 2 fixture + realpath of platform/guide/a.md -> Guide', async () => {
    const r = rootedFs()
    const prepare = async (fixture) => {
      await r.prepare(fixture)
      await exclude('platform/en/guide/a.md')(fixture)
      await mkdir(join(fixture.root, 'platform', 'en', 'guide'), { recursive: true })
      await writeFile(join(fixture.root, 'platform', 'en', 'guide', 'a.md'), '# ignored, untracked\n')
    }
    const fs = () => ({
      ...fsp,
      realpath: async (p, ...rest) =>
        String(p) === r.path('platform', 'guide', 'a.md')
          ? join(await fsp.realpath(r.root()), 'platform', 'Guide', 'a.md')
          : fsp.realpath(p, ...rest),
    })
    await withMoveRun({ ...LR, prepare }, { fs }, (fixture, result, before) =>
      expectRangeStop(result, fixture, before, [
        E14('new-ignored', 'platform/en/guide/a.md'),
        E14('alias', 'platform/guide/a.md'),
        E14('target-exists', 'platform/guide/a.md', 'platform/en/guide/a.md'),
      ]),
    )
  })

  it('(2) SC2-failing s1 brief + tracked platform/challenge/x.md + rule platform/en/ in a committed .gitignore', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    const prepare = async (fixture) => {
      await appendFile(join(fixture.root, '.gitignore'), 'platform/en/\n')
      await fixture.commit('ignore platform/en')
    }
    await withMoveRun(
      { ...LR, range: { ...LB, 'platform/challenge/s1/index.md': brief, 'platform/challenge/x.md': '# X\n' }, prepare },
      {},
      async (fixture, result, before) => {
        await expectRangeStop(result, fixture, before, [
          E14('frontmatter', 'platform/challenge/s1/index.md'),
          E14('legacy-brief', 'platform/challenge/x.md', 'x'),
        ])
        expect(result.stderr).not.toContain('new-ignored')
      },
    )
  })
})

describe('U55: letter case on disk', () => {
  it('(2) LR plus an empty directory platform/EN/', async (ctx) => {
    await needCaseInsensitive(ctx)
    const prepare = (fixture) => mkdir(join(fixture.root, 'platform', 'EN'))
    await withMoveRun({ ...LR, prepare }, {}, (fixture, result, before) =>
      expectRangeStop(
        result,
        fixture,
        before,
        EN3.map((to) => E14('alias', to)),
      ),
    )
  })

  it('(1) the index holds platform/Guide/a.md while the disk holds platform/guide/a.md', async (ctx) => {
    await needCaseInsensitive(ctx)
    const prepare = async (fixture) => {
      const blob = (await gitIn(fixture, ['rev-parse', 'HEAD:platform/guide/a.md'])).stdout.trim()
      await gitIn(fixture, ['rm', '--cached', '-q', 'platform/guide/a.md'])
      await gitIn(fixture, ['update-index', '--add', '--cacheinfo', `100644,${blob},platform/Guide/a.md`])
      await gitIn(fixture, ['commit', '-q', '-m', 'track the page under another letter case'])
      // The fixture's own claims: the index names the page with a capital G, the disk with a small g.
      const listed = (await gitIn(fixture, ['ls-files'])).stdout.split('\n')
      expect(listed).toContain('platform/Guide/a.md')
      expect(listed).not.toContain('platform/guide/a.md')
      expect(await readdir(join(fixture.root, 'platform'))).toContain('guide')
      expect((await gitIn(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout).toBe('')
    }
    await withMoveRun({ ...LR, prepare }, {}, async (fixture, result, before) => {
      await expectRangeStop(result, fixture, before, [
        E14('alias', 'platform/Guide/a.md'),
        E14('alias', 'platform/en/Guide/a.md'),
        E14('alias', 'platform/guide/a.md'),
      ])
      expect(result.stderr).not.toContain('(ignored)')
    })
  })
})

describe('U57: fold collision of two legacy pages', () => {
  const FOUR = [
    E14('alias', 'platform/Guide.md'),
    E14('alias', 'platform/en/Guide.md'),
    E14('alias', 'platform/en/guide.md'),
    E14('alias', 'platform/guide.md'),
  ]

  it('LR plus tracked platform/Guide.md and platform/guide.md', async (ctx) => {
    if (await isCaseInsensitive()) ctx.skip('needs a case-sensitive file system: two names differing only in case')
    const range = { ...LB, 'platform/Guide.md': '# Big\n\nline 1\n', 'platform/guide.md': '# small\n\nline 1\n' }
    await withMoveRun({ ...LR, range }, {}, (fixture, result, before) => expectRangeStop(result, fixture, before, FOUR))
  })

  it('(local model) both names in the index over one file on a case-insensitive file system', async (ctx) => {
    await needCaseInsensitive(ctx)
    const range = { ...LB, 'platform/guide.md': '# Guide\n\nline 1\n' }
    const prepare = async (fixture) => {
      const blob = (await gitIn(fixture, ['rev-parse', 'HEAD:platform/guide.md'])).stdout.trim()
      await gitIn(fixture, ['update-index', '--add', '--cacheinfo', `100644,${blob},platform/Guide.md`])
      await gitIn(fixture, ['commit', '-q', '-m', 'track the page under both letter cases'])
      const listed = (await gitIn(fixture, ['ls-files'])).stdout.split('\n')
      expect(listed).toContain('platform/Guide.md')
      expect(listed).toContain('platform/guide.md')
      expect((await gitIn(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout).toBe('')
    }
    await withMoveRun({ ...LR, range, prepare }, {}, (fixture, result, before) => expectRangeStop(result, fixture, before, FOUR))
  })
})

describe('U62: read errors are UP-E11', () => {
  const PAGE = 'platform/guide/a.md'
  const UP_E11 = `UP-E11: planning the merge failed at ${jsonValue(PAGE)}: "EACCES: permission denied"`

  /** An fs whose `<method>` of the root's page rejects EACCES; every call is recorded. */
  const rejectAt = (r, method) => () =>
    recordingFs({
      [method]: failAt(method, (_n, [p]) => String(p) === r.path(...PAGE.split('/')) && fsError('EACCES', 'EACCES: permission denied')),
    }).fs

  async function expectReadStop(result, fixture, before) {
    expect(result.exitCode).toBe(1)
    expect(result.stderrLines[0]).toBe(UP_E11)
    expect(result.stderr).not.toContain('UP-E14')
    await expectNW(before, fixture, result.tmpRoot)
  }

  it('(1) lstat of platform/guide/a.md rejects EACCES', async () => {
    const r = rootedFs()
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs: rejectAt(r, 'lstat') }, (fixture, result, before) =>
      expectReadStop(result, fixture, before),
    )
  })

  it('(2) readFile of platform/guide/a.md rejects EACCES; the range also holds platform/challenge/x.md', async () => {
    const r = rootedFs()
    await withMoveRun(
      { ...LR, range: { ...LB, 'platform/challenge/x.md': '# X\n' }, prepare: r.prepare },
      { fs: rejectAt(r, 'readFile') },
      (fixture, result, before) => expectReadStop(result, fixture, before),
    )
  })

  it("(3) RC3's listing of the base temporary directory B' rejects EACCES", async () => {
    const r = rootedFs()
    let atStep8 = false
    let failed
    const fs = () =>
      recordingFs({
        readdir: failAt('readdir', (_n, [p, opts]) => {
          if (!atStep8 || failed !== undefined || !opts?.withFileTypes || String(p).startsWith(r.root())) return undefined
          failed = String(p)
          return fsError('EACCES', 'EACCES: permission denied')
        }),
      }).fs
    const checkpoint = (name) => {
      if (name === 'step-8') atStep8 = true
    }
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs, checkpoint }, async (fixture, result, before) => {
      expect(failed).toBeDefined()
      expect(result.exitCode).toBe(1)
      expect(result.stderrLines[0]).toBe(`UP-E11: planning the merge failed at ${jsonValue(failed)}: "EACCES: permission denied"`)
      expect(result.stderr).not.toContain('UP-E14')
      expect(result.stderr).not.toContain('CW-E14')
      await expectNW(before, fixture, result.tmpRoot)
    })
  })
})

describe('U154: reading only regular files (D139)', () => {
  const PAGE = 'platform/guide/a.md'
  const UP_E11_HEAD = `UP-E11: planning the merge failed at ${jsonValue(PAGE)}: `

  /** An fs whose `lstat` of the root's page reports `kind` (the real stats, with the type predicates
   * replaced); every `readFile` is recorded in `reads`. */
  function kindFs(r, kind, reads) {
    const is = { isFile: () => false, isFIFO: () => false, isSymbolicLink: () => false, isDirectory: () => false, ...kind }
    return () =>
      recordingFs({
        lstat: async (p, ...rest) => {
          const real = await fsp.lstat(p, ...rest)
          return String(p) === r.path(...PAGE.split('/')) ? Object.assign(Object.create(real), is) : real
        },
        readFile: async (p, ...rest) => {
          reads.push(String(p))
          return fsp.readFile(p, ...rest)
        },
      }).fs
  }

  it('(b) lstat of platform/guide/a.md reports a FIFO', async () => {
    const r = rootedFs()
    const reads = []
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs: kindFs(r, { isFIFO: () => true }, reads) }, async (fixture, result, before) => {
      expect(result.exitCode).toBe(1)
      expect(result.stderrLines[0]).toBe(`UP-E11: planning the merge failed at ${jsonValue(PAGE)}: not a regular file.`)
      expect(result.stderr).not.toContain('UP-E14')
      expect(reads).not.toContain(r.path(...PAGE.split('/')))
      await expectNW(before, fixture, result.tmpRoot)
    })
  })

  it('(b) in zh-TW the FIFO line says 不是一般檔案', async () => {
    const r = rootedFs()
    const reads = []
    await withMoveRun(
      { ...LR, prepare: r.prepare },
      { argv: ['upgrade', '--lang', 'zh-TW'], fs: kindFs(r, { isFIFO: () => true }, reads) },
      async (fixture, result, before) => {
        expect(result.exitCode).toBe(1)
        expect(result.stderrLines[0]).toBe('UP-E11：規劃合併時在 "platform/guide/a.md" 失敗：不是一般檔案。')
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })

  it('(d) (b) plus an SC2-failing s1 brief', async () => {
    const r = rootedFs()
    const reads = []
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    await withMoveRun(
      { ...LR, range: { ...LB, 'platform/challenge/s1/index.md': brief }, prepare: r.prepare },
      { fs: kindFs(r, { isFIFO: () => true }, reads) },
      async (fixture, result, before) => {
        expect(result.exitCode).toBe(1)
        expect(result.stderrLines[0].slice(0, UP_E11_HEAD.length)).toBe(UP_E11_HEAD)
        expect(result.stderr).not.toContain('UP-E14')
        expect(result.stderr).not.toContain('frontmatter')
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })

  it('(a) lstat of platform/guide/a.md reports a symbolic link', async () => {
    const r = rootedFs()
    const reads = []
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs: kindFs(r, { isSymbolicLink: () => true }, reads) }, async (fixture, result, before) => {
      await expectRangeStop(result, fixture, before, [E14('symlink', PAGE)])
      expect(reads).not.toContain(r.path(...PAGE.split('/')))
    })
  })

  it("(e) lstat of the page's parent platform/guide reports a symbolic link", async () => {
    const r = rootedFs()
    const reads = []
    // Only `lstat` is wrapped: `stat` stays real, so the walk's `linksToDirectory` sees a directory.
    const fs = () =>
      recordingFs({
        lstat: async (p, ...rest) => {
          const real = await fsp.lstat(p, ...rest)
          return String(p) === r.path('platform', 'guide') ? Object.assign(Object.create(real), { isSymbolicLink: () => true }) : real
        },
        readFile: async (p, ...rest) => {
          reads.push(String(p))
          return fsp.readFile(p, ...rest)
        },
      }).fs
    await withMoveRun({ ...LR, prepare: r.prepare }, { fs }, async (fixture, result, before) => {
      // The walk's own line for the linked folder, then D139's line for the page below it.
      await expectRangeStop(result, fixture, before, [E14('symlink', 'platform/guide'), E14('symlink', PAGE)])
      expect(reads).not.toContain(r.path(...PAGE.split('/')))
    })
  })

  // mkfifo is POSIX-only: skipped on Windows.
  it.skipIf(process.platform === 'win32')('(c) the tracked page replaced on disk by mkfifo', async () => {
    const reads = []
    const fs = () =>
      recordingFs({
        readFile: async (p, ...rest) => {
          reads.push(String(p))
          return fsp.readFile(p, ...rest)
        },
      }).fs
    let porcelainBefore
    const prepare = async (fixture) => {
      await rm(join(fixture.root, ...PAGE.split('/')))
      await promisify(execFile)('mkfifo', [join(fixture.root, ...PAGE.split('/'))])
      porcelainBefore = (await gitIn(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout
      expect(porcelainBefore).not.toBe('')
    }
    const tree = async (root) =>
      Object.fromEntries(Object.entries(withoutRootMtime(await snapshotTree(root))).filter(([k]) => k !== '.git' && !k.startsWith('.git/')))
    await withMoveRun({ ...LR, prepare }, { fs }, async (fixture, result, before) => {
      expect(result.stderrLines[0]).toBe('UP-E03: the range is not clean ("changes"); run git status to see what changed.')
      expect(result.exitCode).toBe(1)
      expect(reads).not.toContain(join(fixture.root, ...PAGE.split('/')))
      // Nothing written (the matrix cell): the fixture itself is not clean, so NW's empty porcelain does not apply.
      expect((await gitIn(fixture, ['status', '--porcelain=v1', '--untracked-files=all'])).stdout).toBe(porcelainBefore)
      expect(await tree(fixture.root)).toEqual(before.tree)
      expect((await gitIn(fixture, ['rev-parse', 'HEAD'])).stdout).toBe(before.head)
      expect(await readFile(join(fixture.root, 'range.json')).catch(() => null)).toEqual(before.rangeJson)
      expect((await readdir(result.tmpRoot)).filter((n) => n.startsWith('create-wxl-upgrade-'))).toEqual([])
    })
  })
})

describe('U63: git failures are CW-E14', () => {
  const STUBBED = { code: 128, stdout: '', stderr: 'stubbed' }
  const EIO = () => new Error('EIO: i/o error')
  const failedWith = (path) => `CW-E14: an unexpected error happened: "git check-ignore -- ./${path} failed (exit code 128): stubbed".`
  const rejectedWith = (path) => `CW-E14: an unexpected error happened: "git check-ignore -- ./${path} failed: EIO: i/o error".`
  const lastArg = (result) => result.runGit.mock.calls.at(-1)[0].at(-1)

  /** The run's shared assertions: the one line first, no range or read line, NW, and the failing call last. */
  async function expectGitFailure(result, fixture, before, path, line) {
    expect(result.exitCode).toBe(1)
    expect(result.stderrLines[0]).toBe(line)
    for (const code of ['UP-E14', 'UP-E09', 'UP-E11']) expect(result.stderr).not.toContain(code)
    expect(lastArg(result)).toBe(`./${path}`)
    await expectNW(before, fixture, result.tmpRoot)
  }

  const MINE = 'platform/guide/mine.md'
  const MINE_TO = 'platform/en/guide/mine.md'
  const mine = { ...LR, range: { ...LB, [MINE]: '# Mine\n' } }

  it('(a) RC6: the call for a `to` returns exit code 128', async () => {
    const runGit = stubCheckIgnore(MINE_TO, STUBBED)
    await withMoveRun(mine, { runGit }, (fixture, result, before) => expectGitFailure(result, fixture, before, MINE_TO, failedWith(MINE_TO)))
  })

  it('(b) RC6: the call for a `to` rejects', async () => {
    const runGit = stubCheckIgnore(MINE_TO, EIO())
    await withMoveRun(mine, { runGit }, (fixture, result, before) => expectGitFailure(result, fixture, before, MINE_TO, rejectedWith(MINE_TO)))
  })

  it('(c) (a) plus an untracked ignored platform/a-notes.md, whose call came earlier and exited 0', async () => {
    const NOTES = 'platform/a-notes.md'
    const runGit = stubCheckIgnore(MINE_TO, STUBBED)
    const prepare = async (fixture) => {
      await exclude(NOTES)(fixture)
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ ...mine, prepare }, { runGit }, async (fixture, result, before) => {
      await expectGitFailure(result, fixture, before, MINE_TO, failedWith(MINE_TO))
      const calls = result.runGit.mock.calls
      const earlier = calls.findIndex(([args]) => args[0] === 'check-ignore' && args.at(-1) === `./${NOTES}`)
      expect(earlier).toBeGreaterThanOrEqual(0)
      expect(earlier).toBeLessThan(calls.length - 1)
      expect((await result.runGit.mock.results[earlier].value).code).toBe(0)
    })
  })

  it('(d) the walk: the call for an untracked ignored platform/b-notes.md returns exit code 128', async () => {
    const NOTES = 'platform/b-notes.md'
    const runGit = stubCheckIgnore(NOTES, STUBBED)
    const prepare = async (fixture) => {
      await exclude(NOTES)(fixture)
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ ...LR, prepare }, { runGit }, (fixture, result, before) =>
      expectGitFailure(result, fixture, before, NOTES, failedWith(NOTES)),
    )
  })

  it('(e) the walk: the call for platform/b-notes.md rejects', async () => {
    const NOTES = 'platform/b-notes.md'
    const runGit = stubCheckIgnore(NOTES, EIO())
    const prepare = async (fixture) => {
      await exclude(NOTES)(fixture)
      await untracked(fixture, NOTES)
    }
    await withMoveRun({ ...LR, prepare }, { runGit }, (fixture, result, before) =>
      expectGitFailure(result, fixture, before, NOTES, rejectedWith(NOTES)),
    )
  })

  it('(f) D125: U53 (4) fixture, the call for the zh-TW brief of s1 returns exit code 128', async () => {
    const { 'platform/zh-TW/challenge/s1/index.md': ZH_S1, ...LB_NO_ZH } = LB
    const ZH_BRIEF = 'platform/zh-TW/challenge/s1/index.md'
    const runGit = stubCheckIgnore(ZH_BRIEF, STUBBED)
    const prepare = async (fixture) => {
      await exclude(ZH_BRIEF)(fixture)
      await untracked(fixture, ZH_BRIEF, ZH_S1)
    }
    await withMoveRun({ ...LR, range: LB_NO_ZH, prepare }, { runGit }, (fixture, result, before) =>
      expectGitFailure(result, fixture, before, ZH_BRIEF, failedWith(ZH_BRIEF)),
    )
  })
})

describe('U148: a failing side ends the run', () => {
  it('a failing base and a failing range: only the base side prints', async () => {
    const brief = LB['platform/challenge/s1/index.md'].replace('tags: [ a, b ]\n---\n', 'tags: [ a, b ]\n')
    expect(brief).not.toBe(LB['platform/challenge/s1/index.md'])
    const base = { ...LB, 'platform/zh-TW/challenge/x/index.md': '---\ntitle: 乙\nlayout: challenge\n---\n\n# 乙\n' }
    await withMoveRun(
      { range: { ...LB, 'platform/challenge/s1/index.md': brief }, base, target: NT, rangeJson: recordFor(BASE_COMMIT) },
      { argv: FROM_BASE },
      async (fixture, result, before) => {
        expect(e14Lines(result)).toEqual([
          'UP-E14: the base pristine range cannot be moved to the locale-folder layout (orphan-brief): "platform/zh-TW/challenge/x/index.md"' +
            BASE_REMEDY,
        ])
        for (const line of result.stderrLines) expect(line).not.toContain('the range cannot')
        expect(result.exitCode).toBe(1)
        await expectNW(before, fixture, result.tmpRoot)
      },
    )
  })
})
