import { afterEach, describe, expect, it } from 'vitest'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

// 0012 S9: `challenge-tools-upstream.test.ts` in a range that has none of upstream's challenges and skills:
// every case is skipped with the reason in its name; none fails, and none is missing.

const REPO_ROOT = resolve(__dirname, '../../..')
const FILE = 'tests/unit/site/challenge-tools-upstream.test.ts'
const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) {
    unlinkSync(join(root, 'node_modules')) // the link first, as in `glossary-range.test.ts`
    rmSync(root, { recursive: true, force: true })
  }
})

describe('0012 S9: the cases on upstream\'s own content, in a range', () => {
  it.each([['without GITHUB_REPOSITORY', {}], ["with the teacher's, as in CI", { GITHUB_REPOSITORY: 'ada/r' }]])('%s', (_label, extra) => {
    const root = mkdtempSync(join(tmpdir(), 'wxl-tools-range-'))
    symlinkSync(resolve(REPO_ROOT, 'node_modules'), join(root, 'node_modules'), 'junction')
    roots.push(root)
    const files = {
      'vitest.config.ts': `export default { test: { include: ['tests/**/*.test.ts'] } }\n`,
      'package.json': JSON.stringify({ name: 'r', type: 'module' }),
      'scripts/fork-init.ts': "export const UPSTREAM_SLUG = 'example-org/upstream-range'\n",
      'range.json': '{"primaryLocale":"en"}\n',
    }
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), content)
    }
    for (const path of [FILE, 'tests/__helpers__/upstreamDecision.ts']) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      copyFileSync(join(REPO_ROOT, path), join(root, path))
    }
    const env: NodeJS.ProcessEnv = { ...process.env }
    const home = join(root, 'home')
    const isolated = { HOME: home, XDG_CONFIG_HOME: join(home, 'xdg'), GIT_CONFIG_GLOBAL: join(home, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1', GIT_CEILING_DIRECTORIES: dirname(root) }
    for (const key of Object.keys(env)) {
      if (/^(VITEST|GIT_)/.test(key) || ['GITHUB_REPOSITORY', 'WXL_EXPECT_UPSTREAM', 'NODE_OPTIONS'].includes(key)) delete env[key]
    }
    const report = join(root, 'report.json')
    const child = spawnSync(
      process.execPath,
      [join(REPO_ROOT, 'node_modules/vitest/vitest.mjs'), 'run', '--no-cache', '--reporter=json', `--outputFile=${report}`],
      { cwd: root, env: { ...env, ...isolated, ...extra }, encoding: 'utf8', timeout: 50_000 },
    )
    expect(existsSync(report), `the child vitest wrote no report:\n${child.stdout}\n${child.stderr}`).toBe(true)
    const [file] = JSON.parse(readFileSync(report, 'utf8')).testResults as [{ message: string; assertionResults: { fullName: string; status: string }[] }]
    expect([child.status, file.message]).toEqual([0, ''])
    expect(file.assertionResults.map((t) => t.status)).toEqual(Array(5).fill('skipped'))
    for (const { fullName } of file.assertionResults) expect(fullName).toContain('[skipped: not upstream: this tree has its own range.json (a range)]')
  }, 60_000)
})
