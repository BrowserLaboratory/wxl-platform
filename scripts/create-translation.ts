import { parseArgs } from 'node:util'
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { checkBrief, type CheckResult } from './challenge-validate.ts'
import { writeRedirects } from './generate-redirects.ts'
import { SLUG_GRAMMAR } from '../.vitepress/challenge/shortLink.ts'
import { LOCALES, isKnownLocale, type Locale } from '../.vitepress/locales.ts'
import { SiteLayoutError } from '../.vitepress/layout-error.ts'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'
import { checkSourceLayout } from '../.vitepress/source-layout.ts'

export const SKELETON_NOTE: Record<Locale, string> = {
  en: "> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.",
  'zh-TW': '> TODO：這一頁還沒有翻譯，下面是主語系的原文。翻好標題、摘要與內文之後，刪掉這一段。',
}

const USAGE = `Usage: pnpm create:translation --name <slug> --locale ${LOCALES.join('|')}`

interface Args { slug: string; locale: Locale }

/** The arguments, or an error whose message is reason 1, 2 or 3. */
function readArgs(argv: string[]): Args {
  const { values } = parseArgs({ args: argv, options: { name: { type: 'string' }, locale: { type: 'string' } } })
  if (!values.name) throw new Error('Missing required argument: --name <slug>')
  if (!SLUG_GRAMMAR.test(values.name)) {
    throw new Error(`Invalid --name ${JSON.stringify(values.name)}. Must be kebab-case (lowercase alphanumeric and hyphens only).`)
  }
  if (!values.locale) throw new Error('Missing required argument: --locale <code>')
  if (!isKnownLocale(values.locale)) {
    throw new Error(`Invalid --locale ${JSON.stringify(values.locale)}. Must be one of: ${LOCALES.join(', ')}.`)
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
  return (e as NodeJS.ErrnoException).code ?? 'unknown'
}

/**
 * Whether no regular file is at `path`. An error that leaves that open, such as a missing permission,
 * is not "no file": whoever reads the file meets it and says so.
 */
function isMissing(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false })?.isFile() !== true
  } catch (e) {
    return codeOf(e) === 'ENOTDIR' // the path runs through a file
  }
}

/** Whether anything is at `path`. Where that cannot be told, making the folder says why (status 3). */
function isTaken(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false }) !== undefined
  } catch {
    return false
  }
}

export interface RunDeps {
  /** The repository root the translation is created under. */
  root: string
  /** Output sinks; the CLI passes the process streams. */
  stdout?: (text: string) => void
  stderr?: (text: string) => void
  /** Make the skeleton's folders and file; `node:fs`'s own unless a test replaces them. */
  mkdir?: (path: string, options?: { recursive?: boolean }) => unknown
  writeFile?: (path: string, data: Buffer, options?: { flag?: string }) => unknown
}

export function run(argv: string[], deps: RunDeps): number {
  const { root, mkdir = mkdirSync, writeFile = writeFileSync } = deps
  const out = deps.stdout ?? ((s: string) => { process.stdout.write(s) })
  const err = deps.stderr ?? ((s: string) => { process.stderr.write(s) })

  let args: Args
  try {
    args = readArgs(argv)
  } catch (e) {
    err(`Error: ${(e as Error).message}\n${USAGE}\n`)
    return 1
  }
  const { slug, locale } = args

  let primary: Locale
  try {
    primary = readPrimaryLocale(join(root, 'range.json'))
    checkSourceLayout(join(root, 'platform'), primary)
  } catch (e) {
    const { message } = e as Error
    err(e instanceof SiteLayoutError ? `${message}\n` : `Error: ${message}\n`)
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
  if (isTaken(join(root, folderRel))) return refuse(taken)

  let source: Buffer
  let check: CheckResult
  try {
    source = readFileSync(join(root, briefRel))
    check = checkBrief(join(root, briefRel), primary, slug)
  } catch (e) {
    return refuse(`Challenge "${slug}" has a primary-locale brief that could not be read (${codeOf(e)}): ${briefRel}`)
  }
  if (!check.passed) return refuse(check.message)
  const skeleton = skeletonOf(source, SKELETON_NOTE[locale])
  if (skeleton === undefined) return refuse(`${briefRel}: the line that ends the frontmatter must be exactly ---`)

  const folder = join(root, folderRel)
  const failed = (e: unknown): number => {
    err(
      `Error: ${folderRel}/index.md could not be written (${codeOf(e)}). ` +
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
      `Error: platform/public/_redirects was not regenerated:\n${(e as Error).message}\n` +
      `Fix the cause above, then run pnpm redirects:generate before you commit.\n`,
    )
    return 2
  }
  out('✓ Regenerated platform/public/_redirects.\n')
  return 0
}
