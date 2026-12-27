import { parseArgs } from 'node:util'
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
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

/** The skeleton: `source` with `note` as a paragraph of its own between the frontmatter and the body. */
function skeletonOf(source: Buffer, note: string): Buffer {
  const lineEnd = source.indexOf('\n', source.indexOf('\n---') + 1)
  const head = lineEnd === -1 ? Buffer.concat([source, LF]) : source.subarray(0, lineEnd + 1)
  const rest = lineEnd === -1 ? Buffer.alloc(0) : source.subarray(lineEnd + 1)
  // Without a blank line the body's first line would join the quoted paragraph.
  const gap = rest.length === 0 || rest[0] === LF[0] ? '' : '\n'
  return Buffer.concat([head, Buffer.from(`\n${note}\n${gap}`), rest])
}

/** Whether a regular file is at `path`. */
function isFile(path: string): boolean {
  try {
    return lstatSync(path, { throwIfNoEntry: false })?.isFile() === true
  } catch {
    return false // below a file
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
  if (!isFile(join(root, declarationRel))) return refuse(`Challenge "${slug}" not found: ${declarationRel}`)

  const briefRel = `platform/${primary}/challenge/${slug}/index.md`
  if (!isFile(join(root, briefRel))) return refuse(`Challenge "${slug}" has no primary-locale brief: ${briefRel}`)

  const folderRel = `platform/${locale}/challenge/${slug}`
  const taken = `Translation already exists: ${folderRel}`
  if (lstatSync(join(root, folderRel), { throwIfNoEntry: false }) !== undefined) return refuse(taken)

  const source = readFileSync(join(root, briefRel))
  const skeleton = skeletonOf(source, SKELETON_NOTE[locale])

  const folder = join(root, folderRel)
  mkdir(dirname(folder), { recursive: true })
  try {
    mkdir(folder)
    writeFile(join(folder, 'index.md'), skeleton, { flag: 'wx' })
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'EEXIST') return refuse(taken)
    throw e
  }
  out(
    `✓ Translation skeleton created:\n  ${folderRel}/index.md\n` +
    `Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/${locale}/ fails the build, and an absolute one still opens the primary locale's page.\n`,
  )
  writeRedirects(root)
  out('✓ Regenerated platform/public/_redirects.\n')
  return 0
}
