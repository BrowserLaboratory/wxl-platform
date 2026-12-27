import { parseArgs } from 'node:util'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { writeRedirects } from './generate-redirects.ts'
import { readPrimaryLocale } from '../.vitepress/primary-locale.ts'

export const SKELETON_NOTE: Record<string, string> = {
  en: "> TODO: This page is not translated yet; the text below is the primary locale's. Translate the title, the description and the body, then delete this paragraph.",
  'zh-TW': '> TODO：這一頁還沒有翻譯，下面是主語系的原文。翻好標題、摘要與內文之後，刪掉這一段。',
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

export interface RunDeps {
  /** The repository root the translation is created under. */
  root: string
  /** Output sinks; the CLI passes the process streams. */
  stdout?: (text: string) => void
  stderr?: (text: string) => void
}

export function run(argv: string[], deps: RunDeps): number {
  const { root } = deps
  const out = deps.stdout ?? ((s: string) => { process.stdout.write(s) })
  const { values } = parseArgs({ args: argv, options: { name: { type: 'string' }, locale: { type: 'string' } } })
  const slug = values.name as string
  const locale = values.locale as string

  const primary = readPrimaryLocale(join(root, 'range.json'))
  const source = readFileSync(join(root, `platform/${primary}/challenge/${slug}/index.md`))
  const skeleton = skeletonOf(source, SKELETON_NOTE[locale])

  const folderRel = `platform/${locale}/challenge/${slug}`
  mkdirSync(join(root, folderRel), { recursive: true })
  writeFileSync(join(root, `${folderRel}/index.md`), skeleton)
  out(
    `✓ Translation skeleton created:\n  ${folderRel}/index.md\n` +
    `Translate it, then delete its TODO paragraph. Links and images are copied as written: a relative one with no counterpart in platform/${locale}/ fails the build, and an absolute one still opens the primary locale's page.\n`,
  )
  writeRedirects(root)
  out('✓ Regenerated platform/public/_redirects.\n')
  return 0
}
