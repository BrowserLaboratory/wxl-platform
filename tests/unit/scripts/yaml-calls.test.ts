/**
 * Spec 0012, E18 and "YAML calls": the YAML library prints warnings by itself unless a call says otherwise, so
 * every call that may print is on the spec's list and names a `logLevel`. The search is of upstream's own code,
 * hence only upstream; that the search finds what it should is tested everywhere.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hasRootRangeJson, isGitWorkTree, readManifest, upstreamOnlySkipReason, upstreamOnlyTitle } from '../../__helpers__/upstreamDecision'

const ROOT = resolve(import.meta.dirname, '../../..')
const SKIP = upstreamOnlySkipReason(process.env.GITHUB_REPOSITORY, readManifest(ROOT), isGitWorkTree(ROOT), hasRootRangeJson(ROOT))

/** `parse error 'silent'` and the like: the function's own name and its `logLevel`, or `none`. */
function yamlCalls(source: string): string[] {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const calls: string[] = []
  // A whole-library import would hide the names below; it counts as a call without a level.
  if (/import\s+(?:\*\s+as\s+)?\w+\s+from\s+['"]yaml['"]|(?:require|import)\(\s*['"]yaml['"]/.test(code)) calls.push('whole library none')
  for (const [, names] of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]yaml['"]/g)) {
    for (const part of names.split(',')) {
      const [name, alias = name] = part.trim().split(/\s+as\s+/)
      if (!['parse', 'parseDocument', 'parseAllDocuments'].includes(name)) continue
      for (const found of code.matchAll(new RegExp(`(?<![\\w.])${alias}\\(`, 'g'))) {
        let depth = 0
        let end = found.index + found[0].length - 1
        do {
          if (code[end] === '(') depth++
          if (code[end] === ')') depth--
          end++
        } while (depth > 0 && end < code.length)
        let text = code.slice(found.index, end)
        for (const [, constant, value] of code.matchAll(/const (\w+) = (\{[^\n]*\})/g)) if (new RegExp(`\\b${constant}\\b`).test(text)) text += value
        calls.push(`${name} ${/logLevel: '(\w+)'/.exec(text)?.[1] ?? 'none'}`)
      }
    }
  }
  return calls
}

describe('the search', () => {
  it.each([
    ['another name', "import { parse as p, stringify } from 'yaml'\np(x, { logLevel: 'error' })\nstringify(y)\n", ['parse error']],
    ['no level', "import { parseDocument } from 'yaml'\nparseDocument(f(a, b))\n", ['parseDocument none']],
    ['the level in a constant', "import { parseDocument } from \"yaml\"\nconst O = { schema: 'core', logLevel: 'silent' } as const\nparseDocument(x, O)\n", ['parseDocument silent']],
    ['over several lines', "import {\n  parseAllDocuments,\n} from 'yaml'\nparseAllDocuments(\n  x,\n  { logLevel: 'error' },\n)\n", ['parseAllDocuments error']],
    ['the whole library', "import * as YAML from 'yaml'\nYAML.parse(x)\n", ['whole library none']],
    ['a comment, a method, JSON.parse', "import { parse } from 'yaml'\n// parse(x)\nJSON.parse(x); path.parse(x)\n", []],
  ])('%s', (_what, source, calls) => {
    expect(yamlCalls(source)).toEqual(calls)
  })
})

/** The spec's table, "YAML calls". */
const LISTED: Record<string, string[]> = {
  '.vitepress/challenge/declaration.ts': ['parseAllDocuments error', 'parseDocument error'],
  'create-wxl/src/layout-move.mjs': ['parseDocument error'],
  'create-wxl/src/publish.mjs': ['parse error'],
  'platform/shared/challenges.data.ts': ['parse error'],
  'scripts/challenge-analyze.ts': ['parseDocument error'],
  'scripts/challenge-keygen.ts': ['parseDocument error'],
  'scripts/challenge-numbers.ts': ['parse error', 'parse error', 'parse error'],
  'scripts/challenge-retype.ts': ['parseDocument error'],
  'scripts/challenge-validate.ts': ['parseDocument error'],
  'scripts/fork-init.ts': ['parse error', 'parseDocument silent'],
}

describe.skipIf(SKIP !== undefined)(upstreamOnlyTitle('0012 E18: the YAML calls of upstream', SKIP), () => {
  it('are the listed ones, each with a level', () => {
    const found: Record<string, string[]> = {}
    for (const folder of ['scripts', '.vitepress', 'platform/shared', 'create-wxl/src']) {
      for (const entry of readdirSync(join(ROOT, folder), { recursive: true, withFileTypes: true })) {
        const path = join(entry.parentPath, entry.name).slice(ROOT.length + 1).replaceAll('\\', '/')
        if (!entry.isFile() || !/\.(ts|mts|mjs|js|vue)$/.test(entry.name) || /^\.vitepress\/(dist|cache|\.temp|wasm)\//.test(path)) continue
        const calls = yamlCalls(readFileSync(join(ROOT, path), 'utf8'))
        if (calls.length > 0) found[path] = calls.sort()
      }
    }
    expect(found).toEqual(LISTED)
  })
})
