/**
 * ask-git.ts
 *
 * Asks git whether it ignores files of a challenge (spec 0012, "Asking git", D5-D7), and words the
 * answer for the commands (GI1-GI3, and the parts of GI4 that `challenge-validate.ts` joins).
 *
 * git is started by an absolute name found on `PATH` outside the range, and never runs the
 * repository's file system monitor (TB5). `create-wxl/src/git-runner.mjs` finds git by a rule of its
 * own, because a range has no `create-wxl/`. That rule differs in at least three points: it takes a Windows
 * entry without a drive letter or a UNC start; it does not look at the real path of the program it
 * chose; and it takes `PATH` in another letter case on Windows only, where it does not prefer the exact name. It does not turn the file system
 * monitor off either. A change to one of the two should look at the other.
 *
 * git's messages are compared in English (`LC_ALL=C`), as git 2.54 and 2.56 word them.
 */

import { spawnSync } from 'node:child_process'
import { accessSync, constants, lstatSync, realpathSync, statSync } from 'node:fs'
import * as nodePath from 'node:path'
import { plainForm, relayedText } from '../.vitepress/layout-error.ts'

/** Whose rule it is: the range's own, a repository's above it, or a file `core.excludesFile` names. */
export type RuleOwner = 'own' | 'outer' | 'global'

/** A path git ignores, and the rule. `source` is as it is printed: relative inside the range, else absolute. */
export interface IgnoredPath {
  path: string
  source: string
  line: string
  pattern: string
  owner: RuleOwner
}

export type GitAnswer =
  | { state: 'clear' }
  | { state: 'ignored'; ignored: IgnoredPath[] }
  | { state: 'not checked'; reason: string }
  /** `foreign`: git does not trust the owner of a repository above the range, which has none of its own. */
  | { state: 'failed'; text: string; foreign?: boolean }

/** Asks about repository-relative paths, `/` between their parts, in the range `root`. */
export type AskGit = (root: string, paths: readonly string[]) => GitAnswer

const GIT_TIME_LIMIT_MS = 10_000
/** Node's default, about 1 MiB, is too little for a `src/` that holds a `node_modules`. */
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024

const NOT_FOUND = 'git was not found'
const NO_REPOSITORY = 'git says this folder is in no repository'
const NO_DEVELOPER_TOOLS = 'git did not run, because macOS cannot use its developer tools'
const UNREADABLE = "git's answer could not be read"
/** What git says of a `.git` file it cannot use; the last is git 2.56's wording of the first. */
const DAMAGED_FILE = ['fatal: not a git repository: ', 'fatal: invalid gitfile format: ', 'fatal: gitfile does not point to a valid repository: ']
const DAMAGED = 'the .git in this folder is not a repository git can use; repair or remove it'
/** For one that is no file: it may be sound and only closed to this user, so it is not to be removed. */
const UNUSABLE = 'the .git in this folder is not a repository git can use; check its permissions or repair it'
/** They make `check-ignore` refuse every path; `scripts/pre-commit.sh` drops the same four. */
const PATHSPEC_VARIABLES = ['GIT_LITERAL_PATHSPECS', 'GIT_GLOB_PATHSPECS', 'GIT_NOGLOB_PATHSPECS', 'GIT_ICASE_PATHSPECS']

type PathFunctions = Pick<typeof nodePath, 'delimiter' | 'isAbsolute' | 'join' | 'relative' | 'sep'>

// ─── Which git ──────────────────────────────────────────────────────────────

export interface GitLookup {
  env: NodeJS.ProcessEnv
  root: string
  platform?: NodeJS.Platform
  path?: PathFunctions
  /** Whether a regular file is there that can be run. */
  isProgram?: (path: string) => boolean
  /** The path as the operating system has it, or `undefined`. */
  realPath?: (path: string) => string | undefined
}

/** The absolute name of the first git on `PATH` that is outside the range, or `undefined`. */
export function findGit({
  env,
  root,
  platform = process.platform,
  path = nodePath,
  isProgram = (file) => isRunnable(file, platform),
  realPath = realPathOf,
}: GitLookup): string | undefined {
  const realRoot = realPath(root) ?? root
  const inRange = (real: string): boolean => isAtOrBelow(realRoot, real, path)
  // An entry in quotation marks is not absolute, so it is skipped like a relative one (a known limit).
  for (const entry of pathVariable(env).split(path.delimiter)) {
    if (!path.isAbsolute(entry)) continue
    // `\tools` is absolute for Node and depends on the current drive.
    if (platform === 'win32' && !/^(?:[A-Za-z]:[\\/]|[\\/]{2}[^\\/])/.test(entry)) continue
    const folder = realPath(entry)
    if (folder === undefined || inRange(folder)) continue
    const program = path.join(entry, platform === 'win32' ? 'git.exe' : 'git')
    if (!isProgram(program)) continue
    const real = realPath(program)
    if (real !== undefined && !inRange(real)) return program
  }
  return undefined
}

function pathVariable(env: NodeJS.ProcessEnv): string {
  if (env.PATH !== undefined) return env.PATH
  const name = Object.keys(env).find((key) => key.toUpperCase() === 'PATH')
  return (name !== undefined && env[name]) || ''
}

function isRunnable(file: string, platform: NodeJS.Platform): boolean {
  try {
    if (!statSync(file).isFile()) return false
    if (platform !== 'win32') accessSync(file, constants.X_OK)
    return true
  } catch {
    return false
  }
}

function realPathOf(path: string): string | undefined {
  try {
    // `.native` gives the letter case the disk has; the plain one keeps a wrong one.
    return realpathSync.native(path)
  } catch {
    return undefined
  }
}

/** Whether `inner` is `outer` or below it, by the platform's own comparison of paths. */
function isAtOrBelow(outer: string, inner: string, path: PathFunctions): boolean {
  const way = path.relative(outer, inner)
  return way !== '..' && !way.startsWith(`..${path.sep}`) && !path.isAbsolute(way)
}

// ─── Whose rule it is (CQ14) ────────────────────────────────────────────────

export interface RuleSource {
  /** The range's root, the top of the repository, its common git folder and the rule's file, as real paths. */
  root: string
  top: string
  common: string
  source: string
  /** Whether git printed the source as an absolute path. */
  absolute: boolean
}

export function whoseRule({ root, top, common, source, absolute }: RuleSource, path: PathFunctions = nodePath): RuleOwner {
  const same = (a: string, b: string): boolean => path.relative(a, b) === ''
  // git prints this file absolute as well when its folder is elsewhere, as in a linked worktree.
  const exclude = same(path.join(common, 'info', 'exclude'), source)
  if (absolute && !exclude) return 'global'
  if (same(top, root)) return 'own'
  return exclude || !isAtOrBelow(root, source, path) ? 'outer' : 'own'
}

// ─── The question ───────────────────────────────────────────────────────────

export interface AskOptions {
  env?: NodeJS.ProcessEnv
  platform?: NodeJS.Platform
  timeLimit?: number
  maxOutput?: number
  spawn?: typeof spawnSync
  lstat?: (path: string) => { isFile(): boolean }
}

export function askGit(root: string, paths: readonly string[], options: AskOptions = {}): GitAnswer {
  const { env = process.env, platform = process.platform, timeLimit = GIT_TIME_LIMIT_MS, maxOutput = MAX_OUTPUT_BYTES, spawn = spawnSync, lstat = lstatSync } = options
  const git = findGit({ env, root, platform })
  if (git === undefined) return { state: 'not checked', reason: NOT_FOUND }

  const gitEnv = Object.fromEntries(Object.entries({ ...env, LC_ALL: 'C' }).filter(([name]) => !PATHSPEC_VARIABLES.includes(name)))
  const call = (args: string[], input?: string): Ended => {
    const r = spawn(git, ['-c', 'core.fsmonitor=false', ...args], {
      cwd: root,
      env: gitEnv,
      input,
      timeout: timeLimit,
      // SIGTERM can be ignored, and Node would go on waiting.
      killSignal: 'SIGKILL',
      maxBuffer: maxOutput,
      windowsHide: true,
    })
    return {
      status: r.status,
      signal: r.signal,
      code: (r.error as NodeJS.ErrnoException | undefined)?.code,
      stdout: r.stdout?.toString('utf8') ?? '',
      stderr: r.stderr?.toString('utf8') ?? '',
    }
  }
  const dotGit = (): DotGit => {
    try {
      return lstat(nodePath.join(root, '.git')).isFile() ? 'file' : 'other'
    } catch (e) {
      const { code } = e as NodeJS.ErrnoException
      return code === 'ENOENT' ? 'absent' : { unseen: code ?? 'unknown' }
    }
  }
  // With GIT_DIR git does not look at this folder's `.git`, so nothing is said of it.
  const failed = (ended: Ended): GitAnswer => failure(ended, dotGit(), env.GIT_DIR !== undefined)

  const asked = call(['check-ignore', '-v', '-z', '--stdin'], paths.map((path) => `${path}\0`).join(''))
  const broken = brokenOff(asked)
  if (broken !== undefined) return { state: 'failed', text: broken }
  if (platform === 'darwin' && isAppleStandIn(asked)) return { state: 'not checked', reason: NO_DEVELOPER_TOOLS }
  if (asked.status === 0 || asked.status === 1) {
    // git did not read every path, so the answer is not whole.
    if (asked.code === 'EPIPE') return { state: 'failed', text: 'EPIPE' }
    if (asked.status === 1) return { state: 'clear' }
    const all = recordsOf(asked.stdout)
    if (all === undefined) return { state: 'failed', text: UNREADABLE }
    // With `-v`, git also reports a path that a `!` pattern takes back.
    const records = all.filter((record) => !record.pattern.startsWith('!'))
    if (records.length === 0) return { state: 'clear' }
    const told = call(['rev-parse', '--show-toplevel', '--git-common-dir'])
    const cut = brokenOff(told)
    if (cut !== undefined) return { state: 'failed', text: cut }
    const [top, common] = told.stdout.split(/\r?\n/)
    if (told.status !== 0 || !top || !common) return failed(told)
    return { state: 'ignored', ignored: records.map((record) => ignoredPath(record, root, top, common)) }
  }
  if (saysNoRepository(asked) && dotGit() === 'absent') {
    return { state: 'not checked', reason: NO_REPOSITORY }
  }
  return failed(asked)
}

/** What `lstat` says of the `.git` in the range's root; `unseen` holds the code of an error that is not "not there". */
type DotGit = 'absent' | 'file' | 'other' | { unseen: string }

interface Ended { status: number | null; signal: string | null; code: string | undefined; stdout: string; stderr: string }

/** What is said of a call that gave no exit status of its own; the order matters, because Node ends git by a signal too. */
function brokenOff({ status, signal, code }: Ended): string | undefined {
  if (code === 'ETIMEDOUT') return `git did not answer within ${GIT_TIME_LIMIT_MS / 1000} seconds; run the command again`
  if (code === 'ENOBUFS') return `git's answer is longer than ${MAX_OUTPUT_BYTES / 1024 / 1024} MiB`
  if (signal !== null) return `git was ended by ${signal}`
  // git often ends before it reads its input, and Node then reports EPIPE beside a sound exit status.
  if (code !== undefined && (code !== 'EPIPE' || status === null)) return code
  return undefined
}

const saysNoRepository = ({ status, stderr }: Ended): boolean => status === 128 && hasLine(stderr, ['fatal: not a git repository (or any'])

function failure(ended: Ended, dotGit: DotGit, elsewhere: boolean): GitAnswer {
  const { status, stderr } = ended
  const text = stderr.replace(/\r?\n$/, '')
  if (!elsewhere) {
    if (dotGit === 'file' && (saysNoRepository(ended) || status === 128 && hasLine(stderr, DAMAGED_FILE))) return { state: 'failed', text: DAMAGED }
    if (dotGit === 'other' && saysNoRepository(ended)) return { state: 'failed', text: UNUSABLE }
    if (typeof dotGit === 'object' && saysNoRepository(ended)) {
      return { state: 'failed', text: `the .git in this folder could not be looked at (${dotGit.unseen}): ${text}`, foreign: false }
    }
  }
  if (text.trim() === '') return { state: 'failed', text: `git ended with exit status ${status}` }
  return { state: 'failed', text, foreign: dotGit === 'absent' && text.includes('safe.directory') }
}

const hasLine = (text: string, starts: string[]): boolean =>
  text.split('\n').some((line) => starts.some((start) => line.startsWith(start)))

/** `/usr/bin/git` is Apple's stand-in; without the tools behind it, it ends with 1, git's "not ignored". */
const isAppleStandIn = ({ status, stdout, stderr }: Ended): boolean =>
  status === 1 && stdout === '' && hasLine(stderr, ['xcrun: error: ', 'xcode-select: '])

interface GitRecord { source: string; line: string; pattern: string; path: string }

/** The records of `check-ignore -v -z`, or `undefined` when there is none or the last one is not whole. */
function recordsOf(stdout: string): GitRecord[] | undefined {
  const fields = stdout.split('\0')
  // Every field ends with a NUL, so the last piece is empty.
  if (fields.pop() !== '' || fields.length === 0 || fields.length % 4 !== 0) return undefined
  const records: GitRecord[] = []
  for (let i = 0; i < fields.length; i += 4) {
    const [source, line, pattern, path] = fields.slice(i, i + 4)
    records.push({ source, line, pattern, path })
  }
  return records
}

function ignoredPath({ source, line, pattern, path }: GitRecord, root: string, top: string, common: string): IgnoredPath {
  const real = (p: string): string => realPathOf(p) ?? p
  const absolute = nodePath.isAbsolute(source)
  const realRoot = real(root)
  const file = real(absolute ? source : nodePath.join(top, source))
  const owner = whoseRule({ root: realRoot, top: real(top), common: real(nodePath.resolve(root, common)), source: file, absolute })
  const shown = isAtOrBelow(realRoot, file, nodePath) ? nodePath.relative(realRoot, file).split(nodePath.sep).join('/') : file
  return { path, source: shown, line, pattern, owner }
}

// ─── The words ──────────────────────────────────────────────────────────────

/** `<path> (<source>:<line>: <pattern>)`, as GI1 and GI4 name an ignored file. */
export const ignoredText = ({ path, source, line, pattern }: IgnoredPath): string =>
  `${plainForm(path)} (${plainForm(source)}:${line}: ${plainForm(pattern)})`

/** SD: git's own advice would have the teacher trust a repository that is not the range's. */
export const NOT_THIS_RANGES =
  "That repository is not this range's: do not mark it as safe for this. Make this folder a repository of its own (git init)."

/** GI3. */
export const notCheckedText = (reason: string): string => `Did not check git's ignore rules: ${reason}.\n`

type CreatingCommand = 'create:challenge' | 'create:translation'

/** GI1 and GI2: what a creating command prints when it stops. */
export function refusalText(answer: Extract<GitAnswer, { state: 'ignored' | 'failed' }>, command: CreatingCommand): string {
  if (answer.state === 'failed') {
    const advice = answer.foreign ? `${NOT_THIS_RANGES} ` : ''
    return `Error: git could not say whether it ignores the files this command would write: ${relayedText(answer.text)}\n${advice}Nothing was written.\n`
  }
  const lines = answer.ignored.map((x) => `  ${ignoredText(x)}\n`).join('')
  return `Error: git ignores files this command would write, so they would never be committed:\n${lines}${whatToDo(answer.ignored, command)} Nothing was written.\n`
}

function whatToDo(ignored: readonly IgnoredPath[], command: CreatingCommand): string {
  const creating = command === 'create:challenge'
  if (ignored.some((x) => x.owner === 'outer')) {
    return 'The rule belongs to the repository above this folder: change it there, or make this folder a repository of its own (git init). That settles only the rules from above: run the command again afterwards.'
  }
  const global = ignored.find((x) => x.owner === 'global')
  if (global !== undefined) {
    return `The rule is in ${plainForm(global.source)}: change it there, or ${creating ? 'choose another name' : 'rename the challenge'}.`
  }
  return creating
    ? 'Change the rule, or, if it is about the name, choose another.'
    : "Change the rule, or rename the challenge: its declaration folder and every locale's brief folder together."
}
