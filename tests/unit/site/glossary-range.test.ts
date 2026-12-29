import { describe, it, expect, afterEach } from 'vitest'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { hasRootRangeJson, isGitWorkTree, readManifest, upstreamOnlySkipReason, upstreamOnlyTitle } from '../../__helpers__/upstreamDecision'

// 0012 D1 (G1-G7): `glossary.test.ts` compares the glossary with the project's prose only upstream,
// so a coined word in a teacher's page fails nothing there. A second vitest runs the real file in a
// tree of this test's own. Of this repository that tree has the two copied files and a link to
// `node_modules`; the glossary, the page, the interface strings and `scripts/` are written here, so
// what a teacher changes in those cannot change these results (0012 S9). T6, at the end, is the
// exception: it reads the real GLOSSARY.md, and runs only upstream.

const REPO_ROOT = resolve(__dirname, '../../..')
const COPIED = ['tests/unit/site/glossary.test.ts', 'tests/__helpers__/upstreamDecision.ts']

/** Made up: this file is not on the upstream guard's keep list, and the copied helper compares only
 *  with what the tree's own `scripts/fork-init.ts` exports. */
const FIXTURE_UPSTREAM = 'example-org/upstream-range'
const TEACHER_REPO = 'ada/r'

const CORPUS_SUITE = 'Chinese terms are backed by the corpus or declared as coined'
const RANGE_REASON = ' [skipped: not upstream: this tree has its own range.json (a range)]'
const FORK_REASON = ' [skipped: not upstream: this tree is not the upstream repository (a fork)]'

/** 甲詞 is declared coined and the page uses it; 乙詞 is not declared and nothing uses it. Each breaks
 *  one direction of the corpus rule. 丙詞 is an ordinary term in use. */
const FIXTURE_GLOSSARY = `# 詞彙表

## 詞

**alpha（甲詞）**:
第一個詞。
_新造詞_: 測試用。

**beta（乙詞）**:
第二個詞。

**gamma（丙詞）**:
第三個詞。
`

const CORPUS_CASES = [
  'alpha（甲詞） is in use or declares itself new',
  'beta（乙詞） is in use or declares itself new',
  'gamma（丙詞） is in use or declares itself new',
  'alpha（甲詞） does not declare itself new while already in use',
]

interface Tree {
  repository: string
  rangeJson: boolean
  workTree: boolean
}
const RANGE: Tree = { repository: TEACHER_REPO, rangeJson: true, workTree: false }
const FORK: Tree = { repository: TEACHER_REPO, rangeJson: false, workTree: true }
/** Shaped like upstream's own checkout, so that without GITHUB_REPOSITORY the manifest, the work tree
 *  and the missing range.json decide, as they do on a maintainer's machine. */
const UPSTREAM: Tree = { repository: FIXTURE_UPSTREAM, rangeJson: false, workTree: true }

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) {
    // The link first, so that no platform's recursive delete can reach the real node_modules.
    unlinkSync(join(root, 'node_modules'))
    rmSync(root, { recursive: true, force: true })
  }
})

/** This process's environment without what decides a run or changes how git and Node start, so that
 *  the machine cannot change a result. Git gets the tree's own configuration, as in
 *  `preCommitRepo.ts`'s `isolatedEnv`, and does not look for a repository above the tree. */
function childEnv(root: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env }
  for (const key of Object.keys(env)) {
    if (key.startsWith('VITEST') || key.startsWith('GIT_') || ['GITHUB_REPOSITORY', 'WXL_EXPECT_UPSTREAM', 'NODE_OPTIONS'].includes(key)) delete env[key]
  }
  const home = join(root, 'home')
  return { ...env, HOME: home, GIT_CONFIG_GLOBAL: join(home, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1', GIT_CEILING_DIRECTORIES: dirname(root) }
}

function buildTree({ repository, rangeJson, workTree }: Tree, extra: Record<string, string> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'wxl-glossary-range-'))
  symlinkSync(resolve(REPO_ROOT, 'node_modules'), join(root, 'node_modules'), 'junction')
  roots.push(root)
  const files: Record<string, string> = {
    'vitest.config.ts': `export default { test: { include: ['tests/**/*.test.ts'] } }\n`,
    'package.json': JSON.stringify({ name: 'r', type: 'module', repository: { type: 'git', url: `git+https://github.com/${repository}.git` } }),
    'scripts/fork-init.ts': `export const UPSTREAM_SLUG = '${FIXTURE_UPSTREAM}'\n`,
    '.vitepress/theme/i18n/messages/zh-TW.json': '{}\n',
    'platform/zh-TW/index.md': '# 甲詞挑戰賽\n\n這一頁寫到甲詞，也寫到丙詞。\n',
    'GLOSSARY.md': FIXTURE_GLOSSARY,
    'home/gitconfig': '[init]\n\tdefaultBranch = main\n',
    ...(rangeJson ? { 'range.json': '{"primaryLocale":"zh-TW"}\n' } : {}),
    ...extra,
  }
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  for (const path of COPIED) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    copyFileSync(resolve(REPO_ROOT, path), join(root, path))
  }
  if (workTree) {
    const git = spawnSync('git', ['init', '-q'], { cwd: root, env: childEnv(root), encoding: 'utf8' })
    expect(git.status, `git init failed: ${git.error?.message ?? git.stderr}`).toBe(0)
  }
  return root
}

// A link to nothing: `statSync` throws on it. As a junction it needs no privilege on Windows.
const addUnreadablePage = (root: string): void => symlinkSync(join(root, 'no-such-page'), join(root, 'platform/zh-TW/broken.md'), 'junction')

interface Result {
  /** Full names, `<suite> <case>`, by status. */
  passed: string[]
  failed: string[]
  skipped: string[]
  /** The error of the file itself, for example that it could not be loaded; '' when there is none. */
  fileError: string
}

function runGlossaryTest(root: string, env: Record<string, string> = {}): Result {
  const outputFile = join(root, 'report.json')
  // `--no-cache`: `node_modules` is a link, so the child would write its results into the real cache.
  const res = spawnSync(
    process.execPath,
    [resolve(REPO_ROOT, 'node_modules/vitest/vitest.mjs'), 'run', '--no-cache', '--reporter=json', `--outputFile=${outputFile}`],
    { cwd: root, env: { ...childEnv(root), ...env }, encoding: 'utf8', timeout: 50_000 },
  )
  let report: { testResults: Array<{ message: string; assertionResults: Array<{ fullName: string; status: string }> }> }
  try {
    report = JSON.parse(readFileSync(outputFile, 'utf8'))
  } catch {
    throw new Error(`the child vitest wrote no report:\n${res.stdout}\n${res.stderr}`)
  }
  expect(report.testResults).toHaveLength(1)
  const [file] = report.testResults
  const named = (...statuses: string[]) => file.assertionResults.filter((t) => statuses.includes(t.status)).map((t) => t.fullName).sort()
  const result = { passed: named('passed'), failed: named('failed'), skipped: named('skipped', 'pending'), fileError: file.message }
  // Every case is in exactly one of the three lists, so no status is lost.
  expect(result.passed.length + result.failed.length + result.skipped.length).toBe(file.assertionResults.length)
  return result
}

const corpusCases = (reason: string): string[] => CORPUS_CASES.map((name) => `${CORPUS_SUITE}${reason} ${name}`).sort()

/** The file loaded, nothing failed, and exactly the corpus cases were skipped, `reason` in each name. */
function expectOnlyCorpusSkipped(result: Result, reason: string): void {
  expect(result.fileError).toBe('')
  expect(result.failed).toEqual([])
  expect(result.skipped).toEqual(corpusCases(reason))
  expect(result.passed.length).toBeGreaterThan(0)
}

/** Nothing was skipped, and the rule reported both of its directions: both corpus tests ran. */
function expectCorpusRuleApplied(result: Result): void {
  expect(result.fileError).toBe('')
  expect(result.skipped).toEqual([])
  expect(result.failed).toEqual([
    `${CORPUS_SUITE} alpha（甲詞） does not declare itself new while already in use`,
    `${CORPUS_SUITE} beta（乙詞） is in use or declares itself new`,
  ])
}

describe('0012 D1: the glossary tests in a range', () => {
  it('T1 (G2, G3): a page that uses a coined word fails nothing; only the corpus cases are skipped, with the reason', () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree(RANGE)), RANGE_REASON)
  }, 60_000)

  it("T2 (G7): the same with GITHUB_REPOSITORY set to the teacher's repository, as in CI", () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree(RANGE), { GITHUB_REPOSITORY: TEACHER_REPO }), RANGE_REASON)
  }, 60_000)

  it("T3 (G4): a fork without range.json, with the fork's reason", () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree(FORK)), FORK_REASON)
  }, 60_000)

  it('T9 (G2, G3): a range that is a git work tree, with the reason of a range', () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree({ ...RANGE, workTree: true })), RANGE_REASON)
  }, 60_000)

  it('T8 (D1): a range registers the same cases as upstream', () => {
    // A case that is not registered is in no list of the report. One that returns early is not seen.
    const names = (tree: Tree): string[] => {
      const { passed, failed, skipped } = runGlossaryTest(buildTree(tree))
      return [...passed, ...failed, ...skipped].map((name) => name.replace(RANGE_REASON, '')).sort()
    }
    expect(names(RANGE)).toEqual(names(UPSTREAM))
  }, 120_000)

  it('T5 (G5): a digit in a definition and a repeated term still fail', () => {
    const broken = FIXTURE_GLOSSARY.replace('第三個詞。', '第 3 個詞。') + '\n**gamma（丙詞）**:\n重複的詞。\n'
    const result = runGlossaryTest(buildTree(RANGE, { 'GLOSSARY.md': broken }))
    expect(result.fileError).toBe('')
    expect(result.failed).toEqual([
      'GLOSSARY.md is the single root glossary names each term once',
      'definitions carry no implementation fact gamma（丙詞） has no Arabic digit',
    ])
    // The repeated term has a corpus case of its own.
    expect(result.skipped).toEqual([...corpusCases(RANGE_REASON), `${CORPUS_SUITE}${RANGE_REASON} gamma（丙詞） is in use or declares itself new`].sort())
  }, 60_000)

  it('T7 (D1): a page of the range that cannot be read does not stop the rest of the file', () => {
    const root = buildTree(RANGE)
    addUnreadablePage(root)
    expectOnlyCorpusSkipped(runGlossaryTest(root), RANGE_REASON)
  }, 60_000)
})

describe('0012 D1: the glossary tests in a copy of upstream that nobody has set up', () => {
  it("T2b (G4, G7): GITHUB_REPOSITORY names the teacher's repository, as in its first CI run", () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree(UPSTREAM), { GITHUB_REPOSITORY: TEACHER_REPO }), FORK_REASON)
  }, 60_000)

  it('T3b (G4): not a git work tree, as in a downloaded ZIP', () => {
    expectOnlyCorpusSkipped(runGlossaryTest(buildTree({ ...UPSTREAM, workTree: false })), FORK_REASON)
  }, 60_000)
})

describe('0012 D1: the glossary tests upstream', () => {
  it('T4 (G1, G7): with GITHUB_REPOSITORY set to upstream, as in CI, both corpus tests run', () => {
    expectCorpusRuleApplied(runGlossaryTest(buildTree(UPSTREAM), { GITHUB_REPOSITORY: FIXTURE_UPSTREAM }))
  }, 60_000)

  it("T4b (G1): without GITHUB_REPOSITORY, as on a maintainer's machine, both corpus tests run", () => {
    expectCorpusRuleApplied(runGlossaryTest(buildTree(UPSTREAM)))
  }, 60_000)

  it('T7 (D1): a page that cannot be read still fails the run', () => {
    const root = buildTree(UPSTREAM)
    addUnreadablePage(root)
    expect(runGlossaryTest(root).fileError).toContain('broken.md')
  }, 60_000)
})

// G6. Upstream only: a teacher may rewrite the glossary. Only the phrase is held, not the sentence.
const REAL_SKIP = upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(REPO_ROOT), isGitWorkTree(REPO_ROOT), hasRootRangeJson(REPO_ROOT))
describe.skipIf(REAL_SKIP !== undefined)(upstreamOnlyTitle('T6 (G6): GLOSSARY.md says that the two corpus tests run only upstream', REAL_SKIP), () => {
  it.each([
    ['the paragraph on the corpus', '- **語料範圍**'],
    ['the paragraph on what is checked by machine', '機械檢查擋的也只有'],
  ])('%s', (_label, start) => {
    const paragraphs = readFileSync(join(REPO_ROOT, 'GLOSSARY.md'), 'utf8').split(/\r?\n\r?\n/)
    const blocks = paragraphs.flatMap((p) => p.split(/\r?\n(?=- )/))
    const found = blocks.filter((p) => p.startsWith(start))
    expect(found).toHaveLength(1)
    // Without white space, so that where the lines break does not matter.
    expect(found[0].replace(/\s+/g, '')).toContain('只在上游自己的repository執行')
  })
})
