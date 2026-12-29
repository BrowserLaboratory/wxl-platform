/**
 * 0012 N10 and N13: every entry of the name rule (D3), asked about the same tree. `fork:init` is asked in
 * `fork-init.test.ts` (N9), the hook itself in `pre-commit-sh.test.ts` (N7, N8), create-wxl in its own tests (N42).
 */
import { afterEach, describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { isolatedEnv } from '../../__helpers__/preCommitRepo'
import { run as createChallenge } from '../../../scripts/create-challenge'
import { run as createTranslation } from '../../../scripts/create-translation'
import { validateChallenge } from '../../../scripts/challenge-validate'
import { runLintStaged } from '../../../scripts/challenge-lint-staged'
import { redirectsFor } from '../../../scripts/generate-redirects'

const GENERATOR = resolve(__dirname, '../../../scripts/generate-redirects.ts')
const RESERVED = '"dist" is reserved: the site never builds a page from a folder with that name.'
const RENAME =
  ' Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep pointing at the challenge, links that carry the old name do not.'

// `runLintStaged` reads the index with the environment of this process: nothing of a hook that runs the tests.
for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) delete process.env[key]

const temps: string[] = []
afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true })
})
function temp(): string {
  const dir = mkdtempSync(join(realpathSync.native(tmpdir()), 'wxl-name-entries-'))
  temps.push(dir)
  return dir
}

const BRIEF = '---\ntitle: T\nlayout: challenge\n---\n\n# T\n'

/** A range whose index holds one sound challenge called `name`, number 7, with both briefs. */
function range(name: string): string {
  const root = temp()
  const files: Record<string, string> = {
    'platform/public/.gitkeep': '',
    'platform/zh-TW/index.md': '# Home\n',
    'platform/en/index.md': '# Home\n',
    [`platform/challenge/${name}/challenge.yaml`]: 'number: 7\ndifficulty: easy\nbackend: flask\napp: app.py\n',
    [`platform/challenge/${name}/src/app.py`]: 'from flask import Flask\napp = Flask(__name__)\n',
    [`platform/challenge/${name}/src/flag.txt`]: 'FLAG{a_flag_long_enough}',
    [`platform/zh-TW/challenge/${name}/index.md`]: BRIEF,
    [`platform/en/challenge/${name}/index.md`]: BRIEF,
  }
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true })
    writeFileSync(join(root, rel), text)
  }
  stage(root)
  return root
}

function stage(root: string): void {
  const env = isolatedEnv(temp())
  for (const args of [['init', '-q'], ['add', '-A', '-f', '.']]) {
    const res = spawnSync('git', args, { cwd: root, encoding: 'utf8', env })
    expect(res.status, res.stderr).toBe(0)
  }
}

/** The entries are asked about the name, not about what git ignores. */
const CLEAR = () => ({ state: 'clear' as const })

/** What the entry says about the challenge called `name`; '' when it says nothing against it. */
type Entry = (root: string, name: string) => string

function command(run: typeof createChallenge | typeof createTranslation, argv: string[], root: string): string {
  let err = ''
  const status = run(argv, { root, git: CLEAR, runKeygen: () => ({ ok: true, output: '' }), stdout: () => {}, stderr: (s) => { err += s } })
  return status === 1 ? err.split('\n')[0] : ''
}
function generator(...flags: string[]): Entry {
  return (root) => {
    const res = spawnSync(process.execPath, ['--experimental-strip-types', GENERATOR, ...flags, '--root', root], {
      encoding: 'utf8',
      timeout: 30_000,
      env: { ...isolatedEnv(temp()), NODE_NO_WARNINGS: '1' },
    })
    return res.status === 0 ? '' : res.stderr.trimEnd()
  }
}
const nameCheck: Entry = (root, name) => {
  const check = validateChallenge(root, name, 'zh-TW', CLEAR).checks.find((c) => c.label === 'name')
  return check === undefined ? 'no check `name`' : check.passed ? '' : check.message
}

const GRAMMAR = '^[a-z0-9]([a-z0-9-]*[a-z0-9])?$'
const NOT_VALID = '"Foo" is not a valid slug: lowercase letters, digits and hyphens only, and no hyphen at either end'
const REFUSED = `redirects: challenge slug "dist" is refused: ${RESERVED}${RENAME}`
const OUTSIDE = `redirects: challenge slug "Foo" is outside ${GRAMMAR}`

const ENTRIES: Array<[entry: string, ask: Entry, dist: string, foo: string]> = [
  ['create:challenge', (root, name) => command(createChallenge, ['--name', name], root),
    `Error: Invalid --name "dist". ${RESERVED}`,
    'Error: Invalid --name "Foo". Must be kebab-case (lowercase alphanumeric and hyphens only).'],
  ['create:translation', (root, name) => command(createTranslation, ['--name', name, '--locale', 'en'], root),
    `Error: Invalid --name "dist". ${RESERVED}${RENAME}`,
    'Error: Invalid --name "Foo". Must be kebab-case (lowercase alphanumeric and hyphens only).'],
  ['validateChallenge', nameCheck, RESERVED + RENAME, NOT_VALID],
  ['runLintStaged', (root, name) => runLintStaged(root, [name], undefined, CLEAR).errors.flatMap((e) => e.messages).join('\n'),
    `name: ${RESERVED}${RENAME}`, `name: ${NOT_VALID}`],
  ['redirectsFor', (root) => {
    try {
      redirectsFor(root, 'zh-TW')
      return ''
    } catch (e) {
      return (e as Error).message
    }
  }, REFUSED, OUTSIDE],
  ['generate-redirects.ts', generator(), REFUSED, OUTSIDE],
  ['generate-redirects.ts --staged', generator('--staged'), REFUSED, OUTSIDE],
]

describe('the entries of the name rule (0012 N10)', () => {
  it.each(ENTRIES)('%s refuses dist with its own text', (_entry, ask, dist) => {
    expect(ask(range('dist'), 'dist')).toBe(dist)
  }, 60_000)

  it.each(ENTRIES)('%s keeps the text of the grammar for Foo', (_entry, ask, _dist, foo) => {
    expect(ask(range('Foo'), 'Foo')).toBe(foo)
  }, 60_000)
})

describe('after the rename that the text describes (0012 N13)', () => {
  it('no entry refuses the name, and only the target of the numbered rules changed', () => {
    const root = range('dist')
    for (const tree of ['platform/challenge', 'platform/zh-TW/challenge', 'platform/en/challenge']) {
      renameSync(join(root, tree, 'dist'), join(root, tree, 'renamed'))
    }
    stage(root)
    // The two creating commands get past the name, and stop because the challenge is there.
    for (const [entry, ask] of ENTRIES) {
      const said = ask(root, 'renamed')
      if (entry.startsWith('create:')) expect(said, entry).toMatch(/already exists/)
      else expect(said, entry).toBe('')
    }
    const rules = redirectsFor(root, 'zh-TW').split('\n').filter((l) => l.includes('/c/007')).map((l) => l.split(/\s+/).slice(0, 2))
    expect(rules).toEqual([
      ['/c/007', '/challenge/renamed/'],
      ['/en/c/007', '/en/challenge/renamed/'],
      ['/zh/c/007', '/challenge/renamed/'],
      ['/zh-TW/c/007', '/challenge/renamed/'],
    ])
  }, 60_000)
})
