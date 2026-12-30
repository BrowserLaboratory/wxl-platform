/**
 * The 0007-S5 fixture: a temporary git repository for running the real
 * `scripts/pre-commit.sh`, plus the snapshots its cases compare.
 *
 * The repository sits at `<mkdtemp>/暫存 repo`, so its path holds a space and
 * non-ASCII characters. It is built in the layout of spec 0010: a challenge is a
 * declaration `platform/challenge/<slug>/{challenge.yaml,src/}` plus one brief
 * `platform/<L>/challenge/<slug>/index.md` per locale `L` it is translated into
 * (`writeChallenge`, `writeBrief`). `buildFixture(variant)` makes one of two:
 * - `en`: `range.json` `{"primaryLocale":"en"}`; test-chall (#1) has only an `en`
 *   brief, door (#2) has both an `en` and a `zh-TW` brief;
 * - `zh-TW`: no `range.json` (the default primary locale is `zh-TW`); test-chall
 *   has only a `zh-TW` brief, door has both;
 * and in both `.archive/challenge/old-chall/` (#3), a valid retired challenge, and a page
 * `platform/<variant>/guide/notes.md` (the old-address section of a `zh-TW` primary names its folder, D154). Each holds:
 * - `platform/public/` with a `_redirects` that matches the tree, and one other file;
 * - copies of the scripts the hook calls and every module they import (`COPIED_FILES`);
 * - a `node_modules` link to this checkout's packages, excluded through `.git/info/exclude`;
 * - a `.gitignore` holding `logs/` and `tmp/`, and this checkout's `.gitattributes`
 *   (`* text=auto eol=lf`), so git normalizes line endings as it does in a range;
 * - one stash entry made before any case runs, which changes `platform/public/` files;
 * - the hook installed as `.git/hooks/pre-commit`, running this checkout's hook by path.
 *
 * A commit-form case may replace that installed hook with a recording shim
 * (`recordingShim`), and may add a linked worktree under the same temporary
 * directory (`addWorktree`).
 *
 * The first-commit fixture (H27, H28, `buildFirstCommitFixture`) is a new
 * repository at the same kind of path with no commit and no stash entry. It
 * holds the copied scripts, the `node_modules` link, `.gitignore`,
 * `.gitattributes`, the `en` `range.json`, `test-chall` (#1, an `en` brief) and
 * `platform/public/other.txt`, and no `_redirects`.
 *
 * Child processes get the test's environment without the machine's own settings
 * (every inherited `GIT_*` variable, the language, what bash and Node read), `HOME` set to a temporary directory and `GIT_CONFIG_GLOBAL`
 * set to a temporary file holding the identity, so an outer hook cannot point
 * them at the real repository.
 */

import {
  appendFileSync,
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { spawn, spawnSync } from 'node:child_process'
import { generateRedirects } from '../../scripts/generate-redirects'
import type { Locale } from '../../.vitepress/locales'

export const PROJECT_ROOT = resolve(import.meta.dirname, '../..')
export const HOOK = join(PROJECT_ROOT, 'scripts/pre-commit.sh')
export const REDIRECTS = 'platform/public/_redirects'

/** The primary locale's home page, which the layout check of the full generator mode requires (PL-E10). */
const HOME = '---\ntitle: Home\n---\n'

/** The scripts the hook calls, and every module they import (the closure of the hook's two Node entry points). */
const COPIED_FILES = [
  'scripts/pre-commit.sh',
  'scripts/challenge-lint-staged.ts',
  'scripts/challenge-analyze.ts',
  'scripts/challenge-validate.ts',
  'scripts/ask-git.ts',
  'scripts/challenge-utils.ts',
  'scripts/challenge-numbers.ts',
  'scripts/challenge-source-display.ts',
  'scripts/fsignore.ts',
  'scripts/generate-redirects.ts',
  '.vitepress/challenge/config.ts',
  '.vitepress/challenge/shortLink.ts',
  '.vitepress/challenge/challengeName.ts',
  '.vitepress/challenge/reserved-keys.ts',
  '.vitepress/challenge/declaration.ts',
  '.vitepress/locales.ts',
  '.vitepress/primary-locale.ts',
  '.vitepress/layout-error.ts',
  '.vitepress/source-layout.ts',
]

export interface Repo {
  /** The fixture's primary locale, when it is one of the fixtures (`writeChallenge`'s default brief locale). */
  primary?: Locale
  /** The temporary directory holding the repository, its home and its logs. */
  base: string
  /** The repository's top level, as a physical path. */
  dir: string
  env: NodeJS.ProcessEnv
}

export interface Fixture extends Repo {
  /** The commit id of the stash entry made before any case runs; null for the first-commit fixture, which has none. */
  preexisting: string | null
}

export interface Run {
  status: number | null
  stdout: string
  stderr: string
}

/** What of the machine's environment changes how git, bash or Node behave, or the words they print. */
const FROM_THE_MACHINE = /^(?:GIT_.*|BASH_ENV|ENV|POSIXLY_CORRECT|CDPATH|NODE_OPTIONS|LANG|LANGUAGE|LC_.*)$/

/** The test's environment without the machine's own settings, and an isolated home. */
export function isolatedEnv(home: string): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (!FROM_THE_MACHINE.test(key)) env[key] = value
  }
  // git's and bash's own words, whatever language the machine speaks.
  env.LC_MESSAGES = 'C'
  env.HOME = home
  // git reads `$XDG_CONFIG_HOME/git/ignore`, and the hook asks git what it ignores.
  env.XDG_CONFIG_HOME = join(home, 'xdg')
  env.GIT_CONFIG_GLOBAL = join(home, 'gitconfig')
  env.GIT_CONFIG_NOSYSTEM = '1'
  return env
}

export function gitRun(repo: Repo, args: string[], extraEnv: NodeJS.ProcessEnv = {}, input?: string): Run {
  const r = spawnSync('git', args, {
    cwd: repo.dir,
    env: { ...repo.env, ...extraEnv },
    encoding: 'utf8',
    input,
  })
  return { status: r.status, stdout: r.stdout, stderr: r.stderr }
}

/** Run git and return its stdout; throw when it fails. */
export function git(repo: Repo, args: string[], extraEnv: NodeJS.ProcessEnv = {}): string {
  const r = gitRun(repo, args, extraEnv)
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed (${r.status}): ${r.stderr}`)
  return r.stdout
}

/** Run this checkout's hook directly, with `bash` (or the given shell), at the repository's top level. */
export function runHook(repo: Repo, extraEnv: NodeJS.ProcessEnv = {}, bash = 'bash'): Run {
  const r = spawnSync(bash, [HOOK], { cwd: repo.dir, env: { ...repo.env, ...extraEnv }, encoding: 'utf8' })
  return { status: r.status, stdout: r.stdout, stderr: r.stderr }
}

/** Run a real `git commit`, which runs the installed hook. */
export function commit(repo: Repo, args: string[], extraEnv: NodeJS.ProcessEnv = {}): Run {
  return gitRun(repo, ['commit', ...args], extraEnv)
}

export function write(repo: Repo, path: string, content: string | Buffer): void {
  const full = join(repo.dir, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}

export function read(repo: Repo, path: string): string {
  return readFileSync(join(repo.dir, path), 'utf8')
}

export interface ChallengeOptions {
  title?: string
  /** Write `src/app.py`; true by default. */
  app?: boolean
  /** Write `src/flag.txt`; true by default. */
  flag?: boolean
  /** The locales whose brief is written; the fixture's primary locale by default. `[]` writes none (a retired challenge). */
  briefs?: Locale[]
}

/** The text of a `challenge.yaml` the validator accepts. */
export function declarationText(number: number): string {
  return [`number: ${number}`, 'backend: flask', 'app: app.py', ''].join('\n')
}

/**
 * A complete challenge, as the validator accepts it: its declaration and `src/` under `tree`
 * (`platform/challenge` or `.archive/challenge`) and, for a tree under `platform/`, one brief per
 * locale of `options.briefs` (the fixture's primary locale by default).
 */
export function writeChallenge(repo: Repo, tree: string, slug: string, number: number, options: ChallengeOptions = {}): void {
  const dir = `${tree}/${slug}`
  write(repo, `${dir}/challenge.yaml`, declarationText(number))
  if (options.app !== false) write(repo, `${dir}/src/app.py`, 'from flask import Flask\napp = Flask(__name__)\n')
  if (options.flag !== false) write(repo, `${dir}/src/flag.txt`, `FLAG{${slug}-flag}`)
  if (tree.startsWith('platform/')) {
    for (const locale of options.briefs ?? [repo.primary ?? 'en']) writeBrief(repo, locale, slug, options.title ?? slug)
  }
}

/** A brief: a directory `platform/<locale>/challenge/<slug>/` holding only `index.md`. */
export function writeBrief(repo: Repo, locale: Locale, slug: string, title = `${slug} ${locale}`): void {
  write(repo, `platform/${locale}/challenge/${slug}/index.md`, ['---', `title: "${title}"`, 'layout: challenge', '---', '', `${title} content`, ''].join('\n'))
}

/** `isolatedEnv`, with a temporary folder of the repository's own, where the hook makes its folder. */
function repoEnv(base: string): NodeJS.ProcessEnv {
  return { ...isolatedEnv(join(base, 'home')), TMPDIR: join(base, 'tmp') }
}

/** What is left in the repository's temporary folder: the hook's own folder, when it keeps one. */
export function leftInTemp(repo: Repo): string[] {
  return readdirSync(join(repo.base, 'tmp')).map((name) => join(repo.base, 'tmp', name))
}

/** A new repository at `<mkdtemp>/暫存 repo` holding the copied scripts, the `node_modules` link and the attributes. */
function initRepo(): Repo {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'wxl-pre-commit-')))
  const home = join(base, 'home')
  mkdirSync(home)
  writeFileSync(join(home, 'gitconfig'), '[user]\n\tname = Test\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[maintenance]\n\tauto = false\n[gc]\n\tauto = 0\n')
  const dir = join(base, '暫存 repo')
  mkdirSync(dir)
  mkdirSync(join(base, 'tmp'))
  const repo: Repo = { base, dir, env: repoEnv(base) }

  git(repo, ['init', '-q'])
  for (const file of COPIED_FILES) write(repo, file, readFileSync(join(PROJECT_ROOT, file)))
  symlinkSync(join(PROJECT_ROOT, 'node_modules'), join(dir, 'node_modules'))
  appendFileSync(join(dir, '.git/info/exclude'), '/node_modules\n')
  write(repo, '.gitignore', 'logs/\ntmp/\n')
  write(repo, '.gitattributes', readFileSync(join(PROJECT_ROOT, '.gitattributes')))
  return repo
}

function installHook(repo: Repo): void {
  const hook = join(repo.dir, '.git/hooks/pre-commit')
  mkdirSync(dirname(hook), { recursive: true })
  writeFileSync(hook, `#!/bin/sh\nexec bash '${HOOK}'\n`)
  chmodSync(hook, 0o755)
}

/** The first-commit fixture (H27, H28): no commit, no stash entry, nothing staged yet, no `_redirects`. Primary locale `en`. */
export function buildFirstCommitFixture(): Fixture {
  const repo: Repo = { ...initRepo(), primary: 'en' }
  write(repo, 'range.json', '{"primaryLocale":"en"}\n')
  write(repo, 'platform/en/index.md', HOME)
  writeChallenge(repo, 'platform/challenge', 'test-chall', 1, { title: 'Test Challenge' })
  write(repo, 'platform/public/other.txt', 'other\n')
  installHook(repo)
  return { ...repo, preexisting: null }
}

/** The two fixtures' primary locales: `en` through its `range.json`, `zh-TW` as the default (no `range.json`). */
export type FixtureVariant = 'en' | 'zh-TW'

/** Build a fixture once; cases start from a copy (`cloneFixture`). */
export function buildFixture(variant: FixtureVariant = 'en'): Fixture {
  const repo: Repo = { ...initRepo(), primary: variant }
  const { dir } = repo
  write(repo, 'README.md', '# Fixture\n')
  if (variant === 'en') write(repo, 'range.json', '{"primaryLocale":"en"}\n')
  write(repo, `platform/${variant}/index.md`, HOME)
  // A top-level folder of pages besides `challenge/`: with `zh-TW` primary it gives an old-address rule (D154).
  write(repo, `platform/${variant}/guide/notes.md`, '# Notes\n')

  // test-chall has only the primary locale's brief; door has both.
  writeChallenge(repo, 'platform/challenge', 'test-chall', 1, { title: 'Test Challenge', briefs: [variant] })
  writeChallenge(repo, 'platform/challenge', 'door', 2, { briefs: ['en', 'zh-TW'] })
  writeChallenge(repo, '.archive/challenge', 'old-chall', 3)
  write(repo, 'platform/public/other.txt', 'other\n')
  write(repo, REDIRECTS, generateRedirects(dir))

  git(repo, ['add', '.'])
  git(repo, ['commit', '-q', '--no-verify', '-m', 'fixture'])

  // The teacher's own stash entry. It changes platform/public/ files, so
  // applying or dropping it by mistake shows in the byte comparison.
  write(repo, 'platform/public/other.txt', 'other, stashed by the teacher\n')
  write(repo, REDIRECTS, `${read(repo, REDIRECTS)}# stashed by the teacher\n`)
  git(repo, ['stash', 'push', '-q', '-m', "teacher's own entry"])
  const preexisting = git(repo, ['rev-parse', 'refs/stash']).trim()
  installHook(repo)

  return { ...repo, preexisting }
}

/** A fresh copy of the fixture, in a new temporary directory. */
export function cloneFixture(fixture: Fixture): Fixture {
  const base = realpathSync(mkdtempSync(join(tmpdir(), 'wxl-pre-commit-')))
  cpSync(fixture.base, base, { recursive: true, verbatimSymlinks: true })
  return { base, dir: join(base, '暫存 repo'), env: repoEnv(base), preexisting: fixture.preexisting, primary: fixture.primary }
}

export function removeRepo(repo: Repo): void {
  // A case that failed before it gave a permission back must not hide its failure behind this one's.
  if (process.platform !== 'win32') spawnSync('chmod', ['-R', 'u+rwX', repo.base])
  rmSync(repo.base, { recursive: true, force: true })
}

// ─── Snapshots ──────────────────────────────────────────────────────────────

export interface Snapshot {
  /** `git ls-files --stage` of the repository's own index. */
  index: string[]
  /** Every working-tree file and link except `.git`: file bytes (with the executable bit) or a link's target. */
  files: Map<string, string>
  /** Every working-tree path except `.git`, folders included, by `lstat`: its kind and every permission bit. */
  modes: Map<string, string>
  /** The untracked lines of `git status --porcelain=v1 --untracked-files=all`. */
  untracked: string[]
  /** `git stash list`, with each entry's commit id. */
  stash: string[]
}

/** By `lstat`: nothing is followed, and what is neither file nor link is not opened. */
function walk(root: string, rel: string, out: Map<string, string>, modes: Map<string, string>): void {
  for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
    const path = rel === '' ? entry.name : `${rel}/${entry.name}`
    if (path === '.git') continue
    const full = join(root, path)
    modes.set(path, lstatSync(full).mode.toString(8))
    if (entry.isSymbolicLink()) out.set(path, `link:${readlinkSync(full)}`)
    else if (entry.isDirectory()) walk(root, path, out, modes)
    else if (!entry.isFile()) out.set(path, 'neither file nor folder')
    else {
      const exec = (lstatSync(full).mode & 0o111) !== 0 ? 'x' : '-'
      out.set(path, `${exec}:${readable(full)?.toString('base64') ?? 'unreadable'}`)
    }
  }
}

function readable(path: string): Buffer | null {
  try {
    return readFileSync(path)
  } catch {
    return null
  }
}

/** The non-empty lines of `s`. */
export function lines(s: string): string[] {
  return s.split('\n').filter((l) => l !== '')
}

export function snapshot(repo: Repo): Snapshot {
  const files = new Map<string, string>()
  const modes = new Map<string, string>()
  walk(repo.dir, '', files, modes)
  return {
    modes,
    index: lines(git(repo, ['ls-files', '--stage'])),
    files,
    untracked: lines(git(repo, ['status', '--porcelain=v1', '--untracked-files=all'])).filter((l) => l.startsWith('??')),
    stash: stashList(repo),
  }
}

export function stashList(repo: Repo): string[] {
  return lines(git(repo, ['stash', 'list', '--format=%H %gd %gs']))
}

/** The staged `_redirects`, or null when the index has none. */
export function stagedRedirects(repo: Repo): string | null {
  const r = gitRun(repo, ['show', `:${REDIRECTS}`])
  return r.status === 0 ? r.stdout : null
}

/** A copy of a byte map without the given paths; compare two of them to check that a change touched only those paths. */
export function withoutPaths(files: Map<string, string>, paths: string[]): Map<string, string> {
  const copy = new Map(files)
  for (const p of paths) copy.delete(p)
  return copy
}

// ─── The oracle ─────────────────────────────────────────────────────────────

/**
 * The expected `_redirects` of the staged snapshot: `generateRedirects` from
 * this checkout over `git checkout-index --all` into a directory outside the
 * repository. Taken after the case has staged its change and before the hook runs.
 */
export function expectedRedirects(repo: Repo, extraEnv: NodeJS.ProcessEnv = {}): string {
  const out = realpathSync(mkdtempSync(join(tmpdir(), 'wxl-pre-commit-oracle-')))
  try {
    git(repo, ['checkout-index', '--all', `--prefix=${out}/`], extraEnv)
    return generateRedirects(out)
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
}

/** The rule lines of a `_redirects`, as `<from> <to>`. */
export function rulesOf(content: string): string[] {
  return content
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l !== '' && !l.startsWith('#'))
    .map((l) => l.split(/\s+/).slice(0, 2).join(' '))
}

// ─── The real repository (H30) ──────────────────────────────────────────────

export interface RealState {
  redirects: string
  index: string
  stash: string
}

export function realRepoState(): RealState {
  // Only reads run here, so no identity is needed: the developer's global and
  // system configuration are both left out, as is every inherited GIT_* variable.
  const env = isolatedEnv(tmpdir())
  env.GIT_CONFIG_GLOBAL = '/dev/null'
  const run = (args: string[]) => {
    const r = spawnSync('git', args, { cwd: PROJECT_ROOT, env, encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed in the real repository: ${r.stderr}`)
    return r.stdout
  }
  return {
    redirects: readFileSync(join(PROJECT_ROOT, REDIRECTS), 'utf8'),
    index: run(['ls-files', '--stage']),
    stash: run(['stash', 'list', '--format=%H %gd %gs']),
  }
}

// ─── Recording stubs ────────────────────────────────────────────────────────

/** A stub's expression for the commit ids `git stash list` gives, newest first. */
const STASH_IDS = `spawnSync('git', ['stash', 'list', '--format=%H'], { encoding: 'utf8' }).stdout.split('\\n').filter((l) => l !== '')`

/**
 * Rename a script the hook calls to `real-<name>` and put a stub at its path
 * that runs `prelude`, then the renamed copy with the same arguments, and
 * exits with its status. The renamed name still ends with the original one, so
 * the copy's own direct-run check passes. `prelude` sees `args`, and the
 * imports `appendFileSync`, `writeFileSync` and `spawnSync`.
 */
function wrapScript(repo: Repo, script: string, prelude: string, afterChild = '', captureStdout = false): void {
  const path = join(repo.dir, 'scripts', script)
  renameSync(path, join(repo.dir, 'scripts', `real-${script}`))
  // With `captureStdout` the child's stdout is read here and written on, so that `afterChild`
  // can see its byte count as `stdoutBytes`.
  // The hook also asks the generator for its challenge-tree list (`--challenge-trees`, S80, before
  // anything else) and for W4's wording (`--describe-untracked`, S47, after generation). Those are
  // no runs of the generation, so every stub passes them straight to the real script, unrecorded,
  // and its prelude and epilogue never see them.
  writeFileSync(path, `import { appendFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const args = process.argv.slice(2)
const real = fileURLToPath(new URL('./real-${script}', import.meta.url))
if (args.includes('--challenge-trees') || args.includes('--describe-untracked')) {
  const listing = spawnSync(process.execPath, ['--experimental-strip-types', real, ...args], { stdio: 'inherit' })
  process.exit(listing.status ?? 1)
}
${prelude}
const r = spawnSync(process.execPath, ['--experimental-strip-types', real, ...args], { stdio: ['inherit', '${captureStdout ? 'pipe' : 'inherit'}', 'inherit'] })
${captureStdout ? 'if (r.stdout) process.stdout.write(r.stdout)\nconst stdoutBytes = r.stdout ? r.stdout.length : 0' : ''}
${afterChild}
process.exit(r.status ?? 1)
`)
}

/**
 * Put a stub at a script the hook calls that appends a JSON line to `log`
 * (outside the repository), then runs the real script (`wrapScript`).
 *
 * `recordStash` also records `git stash list` while the stub runs. `recordStdout`
 * records the number of bytes the real script wrote to stdout (`stdoutBytes`),
 * in a line written once the real script has ended.
 */
export function recordScript(repo: Repo, script: string, log: string, recordStash = false, recordStdout = false): void {
  if (recordStdout) {
    wrapScript(repo, script, '', `appendFileSync(${JSON.stringify(log)}, JSON.stringify({ argv: args, stdoutBytes }) + '\\n')`, true)
    return
  }
  wrapScript(repo, script, `const entry: Record<string, unknown> = { argv: args }
if (${recordStash}) entry.stash = ${STASH_IDS}
appendFileSync(${JSON.stringify(log)}, JSON.stringify(entry) + '\\n')`)
}

export interface Recorded {
  argv: string[]
  stash?: string[]
  /** The bytes the real script wrote to stdout, when `recordScript` was asked for them. */
  stdoutBytes?: number
}

export function readRecord(log: string): Recorded[] {
  let raw = ''
  try {
    raw = readFileSync(log, 'utf8')
  } catch {
    return []
  }
  return lines(raw).map((l) => JSON.parse(l) as Recorded)
}

// ─── Commit forms (H32, H34–H38) ────────────────────────────────────────────

/** A path as a physical absolute path, resolved against `cwd`; its last component need not exist. */
export function physicalPath(cwd: string, path: string): string {
  const full = resolve(cwd, path)
  return join(realpathSync(dirname(full)), full.slice(dirname(full).length + 1))
}

export interface Shim {
  /** The copy of the index file git handed the hook, taken before the hook ran. */
  index: string
  /** Each run's `GIT_INDEX_FILE`, as git handed it, or `<unset>`. */
  recorded(): string[]
}

/**
 * Replace the installed `.git/hooks/pre-commit` (which every worktree of the
 * repository shares) with a shim that appends `GIT_INDEX_FILE` to a log under
 * `<base>/索引 記錄/`, copies the file it names there, then runs this
 * checkout's hook with `exec bash`, as the installed hook does. It changes no
 * tracked file. For `-p` and `-i` the copy is the only index that holds the
 * staged snapshot before the hook runs.
 */
export function recordingShim(repo: Repo): Shim {
  const dir = join(repo.base, '索引 記錄')
  mkdirSync(dir, { recursive: true })
  const log = join(dir, 'log')
  const index = join(dir, 'index')
  writeFileSync(join(repo.dir, '.git/hooks/pre-commit'), `#!/bin/sh
printf '%s\\n' "\${GIT_INDEX_FILE-<unset>}" >> ${shQuote(log)}
if [ -n "\${GIT_INDEX_FILE+set}" ]; then cp -- "$GIT_INDEX_FILE" ${shQuote(index)} || exit 1; fi
exec bash ${shQuote(HOOK)}
`)
  return {
    index,
    recorded: () => (existsSync(log) ? lines(readFileSync(log, 'utf8')) : []),
  }
}

/**
 * A linked worktree of the fixture repository at `<base>/連結 worktree`, on a
 * new branch `wt` (without `-b`, git derives the branch name from the path,
 * which is not a valid one). It gets its own `node_modules` link, which the
 * shared `.git/info/exclude` already excludes. It lives under `<base>`, so
 * `removeRepo` removes it with the repository.
 */
export function addWorktree(repo: Repo): Repo {
  const path = join(repo.base, '連結 worktree')
  git(repo, ['worktree', 'add', '-q', '-b', 'wt', path])
  symlinkSync(join(PROJECT_ROOT, 'node_modules'), join(path, 'node_modules'))
  return { base: repo.base, dir: realpathSync(path), env: repo.env, primary: repo.primary }
}

// ─── Interruption and failure stubs (H25, H26, H46–H49, H52) ────────────────

/** The directory the stubs and the wrapper write their markers into: `<base>/標記 dir/`. */
export function markerDir(repo: Repo): string {
  const dir = join(repo.base, '標記 dir')
  mkdirSync(dir, { recursive: true })
  return dir
}

/** Poll for a file against a deadline: a condition, never a fixed sleep. */
export async function waitForFile(path: string, timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs
  while (!existsSync(path)) {
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${path}`)
    await new Promise((r) => setTimeout(r, 20))
  }
}

export interface GroupRun extends Run {
  /** The signal that ended the group's leader, when one did. */
  signal: NodeJS.Signals | null
  /** True when a process of the group was still alive after the deadline and had to be killed. */
  leftover: boolean
}

export interface Group {
  /** Send a signal to every process of the group. */
  kill(signal: NodeJS.Signals): void
  /** Send a signal to the group's leader alone, as `kill <pid>` does. */
  killLeader(signal: NodeJS.Signals): void
  /** Wait for the leader's exit, then for the whole group to be gone; kill whatever is left. */
  done(): Promise<GroupRun>
}

function groupAlive(pgid: number): boolean {
  try {
    process.kill(-pgid, 0)
    return true
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ESRCH') return false
    throw e
  }
}

/** The groups `startGroup` started that may still be alive. */
const groups = new Set<number>()

/**
 * Kill every group `startGroup` started that is still alive, for a file's
 * `afterEach`: a case that failed before its `done()` would otherwise leave a
 * blocked stub or wrapper running.
 */
export function killStrayGroups(): void {
  for (const pgid of groups) {
    if (groupAlive(pgid)) process.kill(-pgid, 'SIGKILL')
  }
  groups.clear()
}

/**
 * Start a command at the repository's top level as the leader of a new
 * process group (`detached`), so a signal can go to the hook and every
 * process it started, as a terminal's Ctrl-C does.
 */
export function startGroup(repo: Repo, command: string, args: string[], extraEnv: NodeJS.ProcessEnv = {}): Group {
  const child = spawn(command, args, { cwd: repo.dir, env: { ...repo.env, ...extraEnv }, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })
  const pgid = child.pid
  if (pgid === undefined) throw new Error(`could not start ${command}`)
  groups.add(pgid)
  let stdout = ''
  let stderr = ''
  child.stdout.setEncoding('utf8').on('data', (d: string) => { stdout += d })
  child.stderr.setEncoding('utf8').on('data', (d: string) => { stderr += d })
  const closed = new Promise<{ status: number | null; signal: NodeJS.Signals | null }>((res) => {
    child.on('close', (status, signal) => res({ status, signal }))
  })
  return {
    kill: (signal) => process.kill(-pgid, signal),
    killLeader: (signal) => process.kill(pgid, signal),
    async done() {
      let leftover = false
      try {
        const { status, signal } = await closed
        const deadline = Date.now() + 30_000
        while (groupAlive(pgid)) {
          if (Date.now() > deadline) {
            leftover = true
            break
          }
          await new Promise((r) => setTimeout(r, 20))
        }
        return { status, signal, stdout, stderr, leftover }
      } finally {
        // Cleanup only: a group still alive here was reported as leftover above.
        if (groupAlive(pgid)) process.kill(-pgid, 'SIGKILL')
        groups.delete(pgid)
      }
    },
  }
}

export interface BlockingOptions {
  /** Where the stub writes its marker once it blocks. */
  marker: string
  /** A JSON file where the stub records `git stash list` ids and `GIT_INDEX_FILE` before blocking. */
  record?: string
  /** Remove the file `GIT_INDEX_FILE` names before writing the marker. */
  removeIndexFile?: boolean
}

export interface BlockingRecord {
  stash: string[]
  indexFile: string | null
}

/**
 * Replace the fixture's generator with a stub that writes a marker and blocks
 * (`setInterval`). node dies of SIGINT, SIGTERM and SIGHUP by default.
 */
export function blockingGenerator(repo: Repo, options: BlockingOptions): void {
  const path = join(repo.dir, 'scripts/generate-redirects.ts')
  renameSync(path, join(repo.dir, 'scripts/real-generate-redirects.ts'))
  writeFileSync(path, `import { rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
// The hook's challenge-tree listing (S80) and W4's wording (S47) are no runs of the generation: they go to the real script.
if (process.argv.includes('--challenge-trees') || process.argv.includes('--describe-untracked')) {
  const real = fileURLToPath(new URL('./real-generate-redirects.ts', import.meta.url))
  const listing = spawnSync(process.execPath, ['--experimental-strip-types', real, ...process.argv.slice(2)], { stdio: 'inherit' })
  process.exit(listing.status ?? 1)
}
const options = ${JSON.stringify(options)}
const indexFile = process.env.GIT_INDEX_FILE ?? null
if (options.record) writeFileSync(options.record, JSON.stringify({ stash: ${STASH_IDS}, indexFile }))
if (options.removeIndexFile && indexFile) rmSync(indexFile)
writeFileSync(options.marker, '')
setInterval(() => {}, 1000)
`)
}

export function readBlockingRecord(path: string): BlockingRecord {
  return JSON.parse(readFileSync(path, 'utf8')) as BlockingRecord
}

/**
 * Put a stub at the fixture's generator that creates `<gitdir>/index.lock`,
 * then runs the real generator (`wrapScript`) (H26).
 */
export function lockingGenerator(repo: Repo): void {
  wrapScript(repo, 'generate-redirects.ts', `writeFileSync(${JSON.stringify(join(repo.dir, '.git/index.lock'))}, '')`)
}

export type WrapperMode =
  /** Exit 128 without running git. */
  | 'fail'
  /** Run git, then exit 1 whatever it returned. */
  | 'run-then-fail'
  /** Write the `blocked` marker, wait for the `release` file, then run git. Dies with a signal. */
  | 'block'
  /** As `block`, but ignoring INT, TERM and HUP itself (`trap '' INT TERM HUP`). */
  | 'block-ignoring'
  /** Run git, then write the `blocked` marker, wait for the `release` file and exit with git's status. Dies with a signal. */
  | 'run-then-block'
  /** Remove the file `GIT_INDEX_FILE` names, as git does with its `index.lock` when an interrupted commit ends, then run git. */
  | 'remove-index-then-run'

export interface Wrapper {
  /** The environment that puts the wrapper first on `PATH`. */
  env: NodeJS.ProcessEnv
  /** Written once the wrapper blocks. */
  blocked: string
  /** Let a blocked wrapper go on. */
  release(): void
  /** True once the wrapper matched an invocation. */
  matched(): boolean
}

function shQuote(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`
}

/** An argument list as a shell pattern; `<run>` is any six characters. */
const pattern = (args: string): string => shQuote(args).replace('<run>', "'??????'")

/**
 * A `git` on `PATH` (`<base>/bin 工具/git`) that runs the real git, resolved
 * once by absolute path, and acts on the first invocation whose arguments,
 * joined with spaces, equal `args` (or start with it, with `prefix`). Every
 * other invocation runs git unchanged.
 */
export function gitWrapper(repo: Repo, args: string, mode: WrapperMode, prefix = false): Wrapper {
  const realGit = spawnSync('sh', ['-c', 'command -v git'], { env: repo.env, encoding: 'utf8' }).stdout.trim()
  if (!realGit.startsWith('/')) throw new Error(`git not found: ${realGit}`)
  const bin = join(repo.base, 'bin 工具')
  const dir = join(repo.base, 'wrapper 標記')
  mkdirSync(bin, { recursive: true })
  mkdirSync(dir, { recursive: true })
  const test = prefix ? `case "$*" in ${shQuote(args)}*) true ;; *) false ;; esac` : `case "$*" in ${pattern(args)}) true ;; *) false ;; esac`
  const wait = `: > ${shQuote(join(dir, 'blocked'))}
  while [ ! -e ${shQuote(join(dir, 'release'))} ]; do sleep 0.05; done`
  const block = `${wait}
  exec ${shQuote(realGit)} "$@"`
  const action = {
    fail: 'exit 128',
    'run-then-fail': `${shQuote(realGit)} "$@"\n  exit 1`,
    block,
    'block-ignoring': `trap '' INT TERM HUP\n  ${block}`,
    'run-then-block': `status=0\n  ${shQuote(realGit)} "$@" || status=$?\n  ${wait}\n  exit "$status"`,
    'remove-index-then-run': 'rm -f -- "$GIT_INDEX_FILE"',
  }[mode]
  writeFileSync(join(bin, 'git'), `#!/bin/sh
if ${test} && mkdir ${shQuote(join(dir, 'matched'))} 2>/dev/null; then
  ${action}
fi
exec ${shQuote(realGit)} "$@"
`)
  chmodSync(join(bin, 'git'), 0o755)
  return {
    env: { PATH: `${bin}:${repo.env.PATH ?? ''}` },
    blocked: join(dir, 'blocked'),
    release: () => writeFileSync(join(dir, 'release'), ''),
    matched: () => existsSync(join(dir, 'matched')),
  }
}

export interface ChildBlocker {
  /** The environment that sets `GIT_EXEC_PATH`. */
  env: NodeJS.ProcessEnv
  /** Written once git's child command blocks. */
  blocked: string
  /** True once the blocker matched a child command. */
  matched(): boolean
}

/**
 * Block one of the commands git runs itself. git runs its own child commands
 * from `GIT_EXEC_PATH` (`git stash push` with a pathspec stores its entry, then
 * runs `git add`, `git diff-index`, `git apply --index -R` and
 * `git checkout --no-overlay`), so a `git` on `PATH` never sees them. The
 * directory `<base>/exec 工具/` links every entry of the real exec path except
 * `git`, a script that runs the real one. The first child command whose
 * arguments, joined with spaces, start with `args` writes the `blocked` marker
 * and becomes `sleep`, which a signal ends. A shell loop could outlive the
 * signal: a shell that receives SIGINT while reaping a child that exited
 * normally may carry on, and then keep the group's output open. With `fail`,
 * that child command writes the marker and exits 1 instead, as a git failure
 * that no signal causes: `git commit -a` then still holds its `index.lock`
 * when the hook ends.
 */
export function gitChildBlocker(repo: Repo, args: string, mode: 'block' | 'fail' = 'block'): ChildBlocker {
  const execPath = spawnSync('git', ['--exec-path'], { env: repo.env, encoding: 'utf8' }).stdout.trim()
  if (!execPath.startsWith('/')) throw new Error(`no git exec path: ${execPath}`)
  const realGit = existsSync(join(execPath, 'git'))
    ? join(execPath, 'git')
    : spawnSync('sh', ['-c', 'command -v git'], { env: repo.env, encoding: 'utf8' }).stdout.trim()
  const dir = join(repo.base, 'exec 工具')
  const marks = join(repo.base, 'exec 標記')
  mkdirSync(dir, { recursive: true })
  mkdirSync(marks, { recursive: true })
  for (const entry of readdirSync(execPath)) {
    if (entry !== 'git') symlinkSync(join(execPath, entry), join(dir, entry))
  }
  writeFileSync(join(dir, 'git'), `#!/bin/sh
case "$*" in
  ${shQuote(args)}*)
    if mkdir ${shQuote(join(marks, 'matched'))} 2>/dev/null; then
      : > ${shQuote(join(marks, 'blocked'))}
      ${mode === 'fail' ? 'exit 1' : 'exec sleep 3600'}
    fi ;;
esac
exec ${shQuote(realGit)} "$@"
`)
  chmodSync(join(dir, 'git'), 0o755)
  return {
    env: { GIT_EXEC_PATH: dir },
    blocked: join(marks, 'blocked'),
    matched: () => existsSync(join(marks, 'matched')),
  }
}

// ─── A tool of the test's own in the middle of a run (spec 0012, S5) ────────

export interface Rule {
  /** The whole argument list, joined with spaces. With `prefix`, its beginning. */
  args: string
  prefix?: boolean
  /** Shell that runs before the real tool, */
  before?: string
  /** and after it, which may set `status`. */
  after?: string
  /** Shell that runs in its place. */
  instead?: string
}

export interface FakeTool {
  env: NodeJS.ProcessEnv
  /** The argument lists the rules matched, in order. A case with a fake tool asserts them. */
  calls(): string[]
}

/** git's own argument list for the hook's push, and for its last `git add`. `<run>` stands for the mark of the run (D28), which differs each time. */
export const STASH_PUSH = `-c core.safecrlf=false stash push --keep-index --include-untracked --quiet -m <run> pre-commit: stash unstaged changes -- platform/ :(exclude)${REDIRECTS}`
export const GIT_ADD = `add -- ${REDIRECTS}`

/**
 * A script called `name` that acts where a rule matches, and is the real tool everywhere else. It stands
 * first on `PATH`; under a real `git commit`, where git puts its own folder in front of `PATH`, a `git` goes
 * into a folder that `GIT_EXEC_PATH` names and that holds links to everything else of git's.
 */
export function fakeTool(repo: Repo, name: string, rules: Rule[], under: 'hook' | 'commit' = 'hook'): FakeTool {
  const bin = join(repo.base, `假 ${name}`)
  const log = join(repo.base, `${name}.calls`)
  mkdirSync(bin)
  writeFileSync(log, '')
  let real = spawnSync('sh', ['-c', `command -v ${name}`], { env: repo.env, encoding: 'utf8' }).stdout.trim()
  if (name === 'git' && under === 'commit') {
    const execPath = spawnSync('git', ['--exec-path'], { env: repo.env, encoding: 'utf8' }).stdout.trim()
    for (const entry of readdirSync(execPath)) if (entry !== 'git') symlinkSync(join(execPath, entry), join(bin, entry))
    if (existsSync(join(execPath, 'git'))) real = join(execPath, 'git')
  }
  const cases = rules.map(({ args, prefix, before = ':', after = ':', instead }) => `
  ${pattern(args)}${prefix ? '*' : ''})
    printf '%s\\n' "$*" >> ${shQuote(log)}
    ${instead ?? `${before}
    status=0; ${shQuote(real)} "$@" || status=$?
    ${after}
    exit "$status"`} ;;`)
  writeFileSync(join(bin, name), `#!/bin/bash\ncase "$*" in${cases.join('')}\nesac\nexec ${shQuote(real)} "$@"\n`, { mode: 0o755 })
  const env = name === 'git' && under === 'commit' ? { GIT_EXEC_PATH: bin } : { PATH: `${bin}:${repo.env.PATH ?? ''}` }
  return { env, calls: () => lines(readFileSync(log, 'utf8').replace(/(?<= -m )\S{6}(?= pre-commit: )/g, '<run>')) }
}
