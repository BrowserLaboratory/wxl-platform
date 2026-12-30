import { lstatSync, readdirSync, statSync } from 'node:fs'
import { join, relative, basename, posix, sep } from 'node:path'
import { jsonStringifyEscaped, plainForm } from '../.vitepress/layout-error.ts'

export interface ScanResult {
  virtualPath: string   // e.g. "/flag.txt", "/templates/index.html"
  absolutePath: string  // full filesystem path
}

/** Built-in patterns always excluded from src/ scanning */
export const DEFAULT_EXCLUDES = [
  '__pycache__/',
  '*.pyc', '*.pyo',
  '*.egg-info/',
  '.venv/', 'venv/',
  '.DS_Store', 'Thumbs.db',
  '*.swp', '*.swo', '*~',
  '.git/',
  '.fsignore',
]

/**
 * Simple glob matcher for DEFAULT_EXCLUDES patterns.
 *
 * - `*` matches any sequence of non-/ characters
 * - Trailing `/` in the pattern means only match directories
 * - Pattern without `/` matches the basename only
 *
 * @param pattern  The glob pattern (e.g. "*.pyc", "__pycache__/")
 * @param path     The relative path to test (e.g. "deep/module.pyc")
 * @param isDir    Whether the path refers to a directory
 */
export function matchesGlob(pattern: string, path: string, isDir: boolean): boolean {
  // Handle trailing-/ directory patterns
  const dirOnly = pattern.endsWith('/')
  if (dirOnly && !isDir) return false

  const cleanPattern = dirOnly ? pattern.slice(0, -1) : pattern

  // Pattern without `/` → match against basename only
  const target = cleanPattern.includes('/') ? path : basename(path)

  // Convert the glob pattern to a regex
  // Escape regex-special chars, then convert `*` → `[^/]*` and `?` → `[^/]`
  const regexStr = cleanPattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]')

  return new RegExp(`^${regexStr}$`).test(target)
}

/**
 * Recursively scan srcDir, returning all files with virtual paths.
 * Applies built-in exclusions + optional extra exclusion predicate.
 *
 * @param srcDir      The source directory to scan
 * @param isExcluded  Optional additional exclusion function (e.g. from fsignore parser)
 */
export function scanSrcDirectory(
  srcDir: string,
  isExcluded?: (relativePath: string, isDirectory: boolean) => boolean,
): ScanResult[] {
  const results: ScanResult[] = []

  function walk(dir: string): void {
    let entries: string[]
    try {
      entries = readdirSync(dir)
    } catch {
      return
    }

    for (const entry of entries) {
      const absolutePath = join(dir, entry)
      let stats
      try {
        stats = statSync(absolutePath)
      } catch {
        continue
      }

      const isDir = stats.isDirectory()
      const relativePath = relative(srcDir, absolutePath)
      // Use forward slashes for consistency
      const normalizedRelative = relativePath.split(sep).join('/')

      // Check built-in exclusions
      const excluded = DEFAULT_EXCLUDES.some(pattern => matchesGlob(pattern, normalizedRelative, isDir))
      if (excluded) continue

      // Check external exclusion function
      if (isExcluded && isExcluded(normalizedRelative, isDir)) continue

      if (isDir) {
        walk(absolutePath)
      } else {
        results.push({
          virtualPath: '/' + normalizedRelative,
          absolutePath,
        })
      }
    }
  }

  walk(srcDir)
  return results
}

/** A challenge's source files under `src/`, and the links in their place; paths relative to `src/`, with `/`. */
export interface SourceScan {
  files: string[]
  links: string[]
}

/**
 * The files `scanSrcDirectory` would find, looked at with `lstat` (spec 0012, D7): a link is named, a dangling
 * one too, and not followed, so nothing outside `src/` is listed or read. Where there is no link the files are the same. The
 * exclusions are the same too; a pattern for folders only takes a link by what it points to.
 */
export function scanSourceFiles(
  srcDir: string,
  isExcluded?: (relativePath: string, isDirectory: boolean) => boolean,
): SourceScan {
  const found: SourceScan = { files: [], links: [] }

  function walk(dir: string, prefix: string): void {
    let names: string[]
    try {
      names = readdirSync(dir)
    } catch {
      return // keygen's own scan leaves such a folder out as well
    }
    for (const name of names) {
      const path = join(dir, name)
      const rel = prefix + name
      let isLink: boolean
      let isDir: boolean
      try {
        const stats = lstatSync(path)
        isLink = stats.isSymbolicLink()
        isDir = isLink ? pointsToFolder(path) : stats.isDirectory()
      } catch {
        continue
      }
      if (DEFAULT_EXCLUDES.some((pattern) => matchesGlob(pattern, rel, isDir)) || isExcluded?.(rel, isDir)) continue
      if (isLink) found.links.push(rel)
      else if (isDir) walk(path, `${rel}/`)
      else found.files.push(rel)
    }
  }

  walk(srcDir, '')
  return found
}

function pointsToFolder(link: string): boolean {
  try {
    return statSync(link).isDirectory()
  } catch {
    return false // dangling: it counts as a file
  }
}

/** What a declaration's `app` or `flag` names. `path` and `name` (relative to `src/`, with `/`) are the disk's spelling. */
export type SourceRef =
  | { state: 'file'; name: string; path: string }
  | { state: 'absent' }
  /** `link`: the first link on the way, relative to the challenge's folder, when that is the reason. */
  | { state: 'refused'; reason: string; link?: string }

/**
 * The one rule on `app` and `flag` (0012, N49; the texts and the order are "Canonical strings"): a regular file
 * under `src/`, spelled as on the disk. No file is opened, only folders are listed. `absent` is final: a caller must not ask the disk about
 * the declared spelling again, which a file system may take for another name.
 *
 * @param isDefault  The declaration does not hold the value: it is the tool's default
 */
export function sourceRef(srcDir: string, key: 'app' | 'flag', ref: string, isDefault = false): SourceRef {
  const value = jsonStringifyEscaped(ref)
  const begin = isDefault ? `${key}, which defaults to ${value} when omitted from challenge.yaml,` : `${key} in challenge.yaml`
  const refused = (what: string, link?: string): SourceRef => ({ state: 'refused', reason: `${begin} ${what}`, ...(link === undefined ? {} : { link }) })
  const place = `inside the challenge's own src/ folder, by its path from there, such as ${key === 'app' ? 'app.py' : 'flag.txt'}.`
  const inside = `Name a file ${place}`

  // No name holds NUL, and simplifying could take the part that does away.
  if (ref.includes('\0')) return { state: 'absent' }
  // The string first, by no rule of the system this runs on, so that the answer is the same everywhere.
  if (/^(?:\/|\\\\|[A-Za-z]:)/.test(ref)) return refused(`is an absolute path or begins with a drive letter: ${value}. ${inside}`)
  if (ref.includes('\\')) {
    return refused(`holds a backslash: ${value}. Write / between folders; a file or folder whose own name holds a backslash has to be renamed.`)
  }
  const simple = posix.normalize(ref)
  if (simple === '.' || ref.endsWith('/')) return refused(`does not end with a file name: ${value}. ${inside}`)
  const steps = simple.split('/')
  if (steps[0] === '..') return refused(`leads out of src/: ${value}. ${inside}`)

  const shown = (name: string): string => plainForm(name === '' ? 'src' : `src/${name}`)
  const unchecked = (name: string, err: unknown): SourceRef =>
    refused(`could not be checked: the system answered ${errorCode(err)} for ${shown(name)}. It was not read. Put that right, then run the command again.`)

  // Then the disk, one step after the other; '' is `src` itself, whose name nobody declared.
  let name = ''
  let path = srcDir
  let isOtherCase = false
  for (const [i, step] of ['', ...steps].entries()) {
    if (i > 0) {
      let names: string[]
      try {
        names = readdirSync(path)
      } catch (err) {
        return unchecked(name, err)
      }
      const found = listedName(names, step)
      if (found === undefined) return { state: 'absent' }
      if (nfc(found) !== nfc(step)) isOtherCase = true
      name = name === '' ? found : `${name}/${found}`
      path = join(path, found)
    }
    let stats
    try {
      stats = lstatSync(path, { throwIfNoEntry: false })
    } catch (err) {
      if (isNotThere(err)) return { state: 'absent' }
      return unchecked(name, err)
    }
    if (stats === undefined) return { state: 'absent' }
    if (stats.isSymbolicLink()) {
      return refused(`goes through a symbolic link: ${shown(name)}. Put the file or folder itself there.`, name === '' ? 'src' : `src/${name}`)
    }
    if (i < steps.length) {
      if (!stats.isDirectory()) return { state: 'absent' }
    } else if (!stats.isFile()) {
      return refused(`names ${shown(name)}, which is not a regular file. Name a regular file ${place}`)
    }
  }
  if (isOtherCase) {
    const disk = jsonStringifyEscaped(name)
    const change = isDefault ? `Name the file ${value}, or write ${disk} as ${key} in challenge.yaml.` : `Write ${disk} in challenge.yaml.`
    return refused(`is ${value}, but the file in src/ is named ${disk}: upper and lower case differ, and on some systems those are two names. ${change}`)
  }
  return { state: 'file', name, path }
}

/** An `app` or `flag` as a tool uses it: `ref` as declared, or the default, for a text; `at`, what the rule says of it. */
export interface DeclaredFile {
  ref: string
  at: SourceRef
}

/** The app and the flag of a declaration, each judged by the rule; one that is not declared is the default. */
export function declaredFiles(declaration: { app?: unknown; flag?: unknown }, srcDir: string): { app: DeclaredFile; flag: DeclaredFile } {
  const judged = (key: 'app' | 'flag', byDefault: string): DeclaredFile => {
    const ref = String(declaration[key] ?? byDefault)
    return { ref, at: sourceRef(srcDir, key, ref, (declaration[key] ?? undefined) === undefined) }
  }
  return { app: judged('app', 'app.py'), flag: judged('flag', 'flag.txt') }
}

const nfc = (name: string): string => name.normalize('NFC')

/** The name in `names` that `step` stands for: the same one, else the only one equal in NFC, else the only one that differs in letter case. */
function listedName(names: readonly string[], step: string): string | undefined {
  if (names.includes(step)) return step
  const only = (form: (name: string) => string): string | undefined => {
    const found = names.filter((n) => form(n) === form(step))
    return found.length === 1 ? found[0] : undefined
  }
  return only(nfc) ?? only((name) => nfc(name).toLowerCase())
}

/** Whether a look failed because a step above is no folder: then nothing is there. */
const isNotThere = (err: unknown): boolean => (err as NodeJS.ErrnoException).code === 'ENOTDIR'

/**
 * Why a command must not write the file at `steps`, or undefined (0012, N52, N53; the texts are "Canonical strings").
 * Looked at with `lstat`, one step after the other from the range's root down; nothing is opened or followed. The root
 * and what is above it are not looked at. A step that is not there ends the look: the file may be written.
 *
 * @param steps   The path from the root, name by name: a slash at its end would make `lstat` follow a link
 * @param source  The name IR1 gives the file when it is the challenge's own; left out for one the range's tools make
 */
export function writeFault(root: string, steps: readonly string[], source?: string): string | undefined {
  let path = root
  for (const [i, step] of steps.entries()) {
    path = join(path, step)
    const shown = plainForm(steps.slice(0, i + 1).join('/'))
    let stats
    try {
      stats = lstatSync(path, { throwIfNoEntry: false })
    } catch (err) {
      return `${shown} could not be checked: the system answered ${errorCode(err)}. This command did not write there. Put that right, then run the command again.`
    }
    if (stats === undefined) return undefined
    if (stats.isSymbolicLink()) {
      const begin = `${shown} is a symbolic link, and this command does not write through it.`
      return i === steps.length - 1 && source === undefined
        ? `${begin} Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.`
        : `${begin} Put the file or folder itself there, then run the command again.`
    }
    if (i < steps.length - 1) {
      if (stats.isDirectory()) continue
      return `${shown} is not a folder, and this command needs a folder there. Move what is there somewhere else, put a folder in its place, then run the command again.`
    }
    if (!stats.isFile()) {
      return source === undefined
        ? `${shown} is not a regular file, and the range's own tools keep a file at this path. Move what is there somewhere else, then run the command again.`
        : notRegularText(source)
    }
  }
  return undefined
}

/** Where keygen puts a challenge's module, from the range's root. The look before the write and the write take it from here. */
export const moduleSteps = (slug: string): string[] => ['platform', 'public', 'challenge', slug, 'runtime.wasm']

/** Where keygen keeps the module that every challenge is made from, from the range's root. */
export const TEMPLATE_STEPS: readonly string[] = ['.vitepress', 'wasm', 'template.wasm']
/** Put after its name: where `wasm-opt` writes before the template is replaced. */
export const OPTIMISED_SUFFIX = '.opt'

/**
 * Why keygen must not write the template, a text for each reason (0012, N52). Both files are looked at whether or not
 * this run would write them, so that the answer does not depend on their age or on the programs that are there.
 */
export function templateWriteFaults(root: string): string[] {
  const optimised = [...TEMPLATE_STEPS.slice(0, -1), `${TEMPLATE_STEPS.at(-1)}${OPTIMISED_SUFFIX}`]
  const faults = [TEMPLATE_STEPS, optimised].map((steps) => writeFault(root, steps)).filter((fault) => fault !== undefined)
  return [...new Set(faults)] // a folder above both is said once
}

/** Why keygen must not write the module of `slug`, or undefined (0012, N52). */
export const moduleWriteFault = (root: string, slug: string): string | undefined => writeFault(root, moduleSteps(slug))

/** Every reason why keygen must not write what it makes for `slug`: for the commands that start it later (0012, N52, N53). */
export function keygenWriteFaults(root: string, slug: string): string[] {
  const module = moduleWriteFault(root, slug)
  return [...templateWriteFaults(root), ...(module === undefined ? [] : [module])]
}

/**
 * WP6: why `name` is not the name of one folder below platform/challenge/, or undefined (0012, N53). The string alone
 * decides, by no rule of the system this runs on, so that a path made with it stays there.
 */
export function challengeFolderNameFault(name: string): string | undefined {
  if (name !== '' && name !== '.' && name !== '..' && !/[/\\\0]|^[A-Za-z]:/.test(name)) return undefined
  return `${jsonStringifyEscaped(name)} is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.`
}

const errorCode = (err: unknown): string => plainForm(String((err as NodeJS.ErrnoException).code))

/** IR1. */
const notRegularText = (shown: string): string => `${plainForm(shown)} is not, and does not lead to, a regular file. Put a regular file there.`

/**
 * Why a file that a tool opens by its name must not be opened, or undefined: it is a regular file, a link to one,
 * or not there, which is the caller's to say (0012, N51). Asked before the file is read, because reading a FIFO waits.
 *
 * @param shown  The file as the text names it
 */
export function openedFileFault(path: string, shown: string): string | undefined {
  let stats
  try {
    stats = statSync(path, { throwIfNoEntry: false })
  } catch (err) {
    if (isNotThere(err)) return undefined
    return `${plainForm(shown)} could not be checked: the system answered ${errorCode(err)}. It was not read. Put that right, then run the command again.`
  }
  if (stats === undefined || stats.isFile()) return undefined
  return notRegularText(shown)
}
