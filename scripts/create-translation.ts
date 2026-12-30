/**
 * create-translation.ts
 *
 * Starts a translation of a challenge: copies the primary locale's brief
 * (platform/<P>/challenge/<slug>/index.md) to another locale's folder, byte for byte, with a
 * paragraph after the frontmatter that says the page is not translated yet. It then regenerates
 * platform/public/_redirects, because that locale's short link now has a page to open.
 * `P` comes from range.json (zh-TW when it says nothing). Nothing is translated, links are not
 * rewritten, and an existing translation is never touched (spec 0011, D15–D18).
 *
 * Usage:
 *   pnpm create:translation --name <slug> --locale <a code on the locale list>
 *
 * Exit status:
 *   0  created, _redirects regenerated
 *   1  refused, also when git ignores the brief to write or cannot answer for it; nothing was written, unless another process put index.md into the folder this run
 *      had just made (D17): that empty folder was this run's
 *   2  created, but _redirects was not regenerated
 *   3  writing the skeleton failed; the message names the folder this run may have left
 */

import { parseArgs } from 'node:util'
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { askGit, notCheckedText, refusalText, type AskGit } from './ask-git.ts'
import { checkBrief, type CheckResult } from './challenge-validate.ts'
import { writeRedirects } from './generate-redirects.ts'
import { challengeNameFault, renameText, reservedNameText } from '../.vitepress/challenge/challengeName.ts'
import { LOCALES, isKnownLocale, type Locale } from '../.vitepress/locales.ts'
import { SiteLayoutError, errorText, messageAfter, messageLines, ownTextError, plainForm, quotedForm } from '../.vitepress/layout-error.ts'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { checkSourceLayout } from '../.vitepress/source-layout.ts'

/**
 * The paragraph a skeleton gets, in the language of its locale. Its test compares the keys with
 * the locale list, because nothing in this repository runs a type check.
 */
export const SKELETON_NOTE: Record<Locale, string> = {
  en: "> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.",
  'zh-TW': '> TODO：這一頁還沒有翻譯，下面是主語系的原文。翻好標題、摘要與內文之後，刪掉這一段。',
}

const USAGE = `Usage: pnpm create:translation --name <slug> --locale ${LOCALES.join('|')}`

interface Args { slug: string; locale: Locale }

/** The arguments, or an error whose message is reason 1, 2 or 3. */
function readArgs(argv: string[]): Args {
  const { values } = parseArgs({ args: argv, options: { name: { type: 'string' }, locale: { type: 'string' } } })
  if (!values.name) throw ownTextError('Missing required argument: --name <slug>')
  const fault = challengeNameFault(values.name)
  if (fault === 'reserved') {
    throw ownTextError(`Invalid --name "${values.name}". ${reservedNameText(values.name)}${renameText(values.name)}`)
  }
  if (fault === 'grammar') {
    throw ownTextError(`Invalid --name ${quotedForm(values.name)}. Must be kebab-case (lowercase alphanumeric and hyphens only).`)
  }
  if (!values.locale) throw ownTextError('Missing required argument: --locale <code>')
  if (!isKnownLocale(values.locale)) {
    throw ownTextError(`Invalid --locale ${quotedForm(values.locale)}. Must be one of: ${LOCALES.join(', ')}.`)
  }
  return { slug: values.name, locale: values.locale }
}

const LF = Buffer.from('\n')

/**
 * The skeleton: `source` with `note` as a paragraph of its own between the frontmatter and the body.
 * `undefined` when the line that ends the frontmatter is not exactly `---`.
 */
function skeletonOf(source: Buffer, note: string): Buffer | undefined {
  // From byte 4, after the opening fence, where `challenge:validate`'s pattern starts too.
  const fence = source.indexOf('\n---', 4) + 1
  const lineEnd = source.indexOf('\n', fence)
  if (source.toString('latin1', fence, lineEnd === -1 ? source.length : lineEnd) !== '---') return undefined
  const head = lineEnd === -1 ? Buffer.concat([source, LF]) : source.subarray(0, lineEnd + 1)
  const rest = lineEnd === -1 ? Buffer.alloc(0) : source.subarray(lineEnd + 1)
  // Without a blank line the body's first line would join the quoted paragraph.
  const gap = rest.length === 0 || rest[0] === LF[0] ? '' : '\n'
  return Buffer.concat([head, Buffer.from(`\n${note}\n${gap}`), rest])
}

/** The code of a file system error, or `unknown`. */
function codeOf(e: unknown): string {
  return (e as NodeJS.ErrnoException | undefined)?.code ?? 'unknown'
}

/**
 * Whether no regular file is at `path`. An error that leaves that open, such as a missing permission,
 * is not "no file". For the brief, reading it meets the error (reason 9). The declaration is not read
 * here; the generator reads it, and its refusal is status 2.
 */
function isMissing(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false })?.isFile() !== true
  } catch (e) {
    // The path runs through a file, or holds a name no file can have.
    return ['ENOTDIR', 'ENAMETOOLONG'].includes(codeOf(e))
  }
}

/**
 * Whether anything is at `path`. Throws where that cannot be told, such as below a folder that may be
 * listed and not entered; a path that runs through a file holds nothing.
 */
function isTaken(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false }) !== undefined
  } catch (e) {
    if (codeOf(e) === 'ENOTDIR') return false
    throw e
  }
}

export interface RunDeps {
  /** The repository root the translation is created under. */
  root: string
  /** Output sinks; the CLI passes the process streams. */
  stdout?: (text: string) => void
  stderr?: (text: string) => void
  /** Asks git which files it ignores; `askGit` unless a test replaces it. */
  git?: AskGit
  /** Make the skeleton's folders and file; `node:fs`'s own unless a test replaces them. */
  mkdir?: (path: string, options?: { recursive?: boolean }) => unknown
  writeFile?: (path: string, data: Buffer, options?: { flag?: string }) => unknown
}

/**
 * Create the skeleton of `--name`'s translation into `--locale` under `deps.root`. Returns the exit
 * status. The refusals are checked in the spec's order, before the first write; making the folder and
 * the file exclusively then settles the race that `isTaken` cannot (D17).
 */
export function run(argv: string[], deps: RunDeps): number {
  const { root, git = askGit, mkdir = mkdirSync, writeFile = writeFileSync } = deps
  const out = deps.stdout ?? ((s: string) => { process.stdout.write(s) })
  const err = deps.stderr ?? ((s: string) => { process.stderr.write(s) })

  let args: Args
  try {
    args = readArgs(argv)
  } catch (e) {
    // Node's own words are relayed; `readArgs` marks its errors as this file's text.
    err(`Error: ${messageAfter(e)}\n${USAGE}\n`)
    return 1
  }
  const { slug, locale } = args

  let primary: Locale
  try {
    primary = readPrimaryLocale(join(root, 'range.json'))
    checkSourceLayout(join(root, 'platform'), primary)
  } catch (e) {
    err(e instanceof SiteLayoutError ? `${e.message}\n` : `Error: ${messageAfter(e)}\n`)
    return 1
  }

  const refuse = (reason: string): number => {
    err(`Error: ${reason}\n`)
    return 1
  }
  if (locale === primary) return refuse(`${locale} is this range's primary locale; its brief is not a translation.`)

  const declarationRel = `platform/challenge/${slug}/challenge.yaml`
  if (isMissing(join(root, declarationRel))) return refuse(`Challenge "${slug}" not found: ${declarationRel}`)

  const briefRel = `platform/${primary}/challenge/${slug}/index.md`
  if (isMissing(join(root, briefRel))) return refuse(`Challenge "${slug}" has no primary-locale brief: ${briefRel}`)

  const folderRel = `platform/${locale}/challenge/${slug}`
  const taken = `Translation already exists: ${folderRel}`
  try {
    if (isTaken(join(root, folderRel))) return refuse(taken)
  } catch (e) {
    return refuse(
      `Could not check for an existing translation (${plainForm(codeOf(e))}): ${folderRel}. ` +
      'Fix the cause, such as a missing permission on it or on the folders above it, then run the command again.',
    )
  }

  let source: Buffer
  let check: CheckResult
  try {
    source = readFileSync(join(root, briefRel))
    check = checkBrief(join(root, briefRel), primary, slug)
  } catch (e) {
    return refuse(`Challenge "${slug}" has a primary-locale brief that could not be read (${plainForm(codeOf(e))}): ${briefRel}`)
  }
  if (!check.passed) return refuse(check.message)
  const skeleton = skeletonOf(source, SKELETON_NOTE[locale])
  if (skeleton === undefined) return refuse(`${briefRel}: the line that ends the frontmatter must be exactly ---`)

  // The last check (0012 D6), about the one file this command writes; `challenge:validate` looks at the rest.
  const answer = git(root, [`${folderRel}/index.md`])
  if (answer.state === 'ignored' || answer.state === 'failed') {
    err(refusalText(answer, 'create:translation'))
    return 1
  }
  if (answer.state === 'not checked') err(notCheckedText(answer.reason))

  const folder = join(root, folderRel)
  const failed = (e: unknown): number => {
    err(
      `Error: ${folderRel}/index.md could not be written (${plainForm(codeOf(e))}). ` +
      `If ${folderRel}/ exists now, this run made it: delete it, fix the cause and run the command again.\n`,
    )
    return 3
  }
  try {
    mkdir(dirname(folder), { recursive: true })
  } catch (e) {
    return failed(e)
  }
  try {
    mkdir(folder)
    writeFile(join(folder, 'index.md'), skeleton, { flag: 'wx' })
  } catch (e) {
    return codeOf(e) === 'EEXIST' ? refuse(taken) : failed(e)
  }
  out(
    `✓ Translation skeleton created:\n  ${folderRel}/index.md\n` +
    `Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/${locale}/ fails the build, and an absolute one still opens the primary locale's page.\n`,
  )
  try {
    writeRedirects(root)
  } catch (e) {
    err(
      `Error: platform/public/_redirects was not regenerated:\n${messageLines(e)}\n` +
      `Fix the cause above, then run pnpm redirects:generate before you commit.\n`,
    )
    return 2
  }
  out('✓ Regenerated platform/public/_redirects.\n')
  return 0
}

const SCRIPT = fileURLToPath(import.meta.url)
if (process.argv[1] && SCRIPT === resolve(process.argv[1])) {
  // exitCode, not exit(): exit() can cut off output still queued for a pipe.
  try {
    process.exitCode = run(process.argv.slice(2), { root: resolve(dirname(SCRIPT), '..') })
  } catch (err) {
    console.error(errorText(err))
    process.exitCode = 1
  }
}
