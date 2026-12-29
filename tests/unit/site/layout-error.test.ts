import { describe, it, expect } from 'vitest'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { jsonStringifyEscaped, plainForm, relayedText } from '../../../.vitepress/layout-error'
import {
  upstreamOnlySkipReason,
  upstreamOnlyTitle,
  readManifest,
  isGitWorkTree,
  hasRootRangeJson,
} from '../../__helpers__/upstreamDecision'

// B95: one quoting function equal to create-wxl's (D140). `create-wxl/` is not in a range
// (.gitattributes: /create-wxl export-ignore), so the comparison is upstream-only (D124), declared
// through upstreamOnlySkipReason, never an existsSync check: on upstream a deleted `text.mjs` fails
// the file instead of skipping. The module is loaded by a dynamic import of a non-literal file URL
// after the decision (as upstream-equality.test.ts does for U134): a static or literal-specifier
// import fails the whole file at collection in a range, before any skip applies.
const ROOT = resolve(__dirname, '../../..')
const TEXT_MODULE = pathToFileURL(join(ROOT, 'create-wxl/src/text.mjs')).href
const B95_SKIP = upstreamOnlySkipReason(
  process.env.GITHUB_REPOSITORY,
  readManifest(ROOT),
  isGitWorkTree(ROOT),
  hasRootRangeJson(ROOT),
)
let jsonStringifyEscapedCreateWxl: (value: unknown) => string = () => ''
if (B95_SKIP === undefined) {
  jsonStringifyEscapedCreateWxl = (await import(/* @vite-ignore */ TEXT_MODULE)).jsonStringifyEscaped
}

describe.skipIf(B95_SKIP !== undefined)(upstreamOnlyTitle('jsonStringifyEscaped equals create-wxl’s (B95)', B95_SKIP), () => {
  const VALUES: unknown[] = [
    '\u0009', // Tab
    '\u000d', // CR
    '\n', // LF
    '\u001b', // ESC
    '\ud800', // lone surrogate
    '\u007f', // DEL
    '\u0085',
    '\u009b[31m',
    undefined,
    () => {},
  ]

  it.each(VALUES)('gives equal output for %j', (value) => {
    expect(jsonStringifyEscaped(value)).toBe(jsonStringifyEscapedCreateWxl(value))
  })
})

// B95: the literal forms. Not tied to create-wxl, so it runs in a range too.
describe('B95: jsonStringifyEscaped writes the listed forms', () => {
  it.each([
    ['\u0009', '"\\u0009"'],
    ['\u000d', '"\\u000d"'],
    ['\n', '"\\n"'],
    ['\u001b', '"\\u001b"'],
    ['\ud800', '"\\ud800"'],
    ['\u007f', '"\\u007f"'],
    ['\u0085', '"\\u0085"'],
    ['\u009b[31m', '"\\u009b[31m"'],
  ])('writes %j as %s', (value, expected) => {
    expect(jsonStringifyEscaped(value)).toBe(expected)
  })

  it.each([[undefined], [() => {}]])('returns undefined for %s', (value) => {
    expect(jsonStringifyEscaped(value)).toBeUndefined()
  })
})

// ─── 0012, Vocabulary: plain form and relayed text ───────────────────────────

describe('plainForm (0012 CQ5)', () => {
  it('escapes a line feed and leaves quotes and backslashes alone', () => {
    expect(plainForm('a\nb"c\\d')).toBe('a\\nb"c\\d')
  })

  it.each([
    ['\u0000', '\\u0000'], ['\t', '\\u0009'], ['\r', '\\u000d'], ['\u001b', '\\u001b'], ['\u007f', '\\u007f'],
    ['\u009b', '\\u009b'], ['\ud800', '\\ud800'],
  ])('%j is written %s', (from, to) => {
    expect(plainForm(`x${from}y`)).toBe(`x${to}y`)
  })

  it('ordinary text is unchanged, a character beyond the basic plane included', () => {
    for (const text of ['', 'platform/challenge/a b/src/中文.txt', '🔓é']) expect(plainForm(text)).toBe(text)
  })
})

describe('relayedText', () => {
  it('keeps the first line on its line and marks every other, an empty one too', () => {
    expect(relayedText('one\n\n\ttwo\u001b[2J')).toBe('one\n  | \n  | \\u0009two\\u001b[2J')
  })
  it('one line gets no mark, and one line feed at the end is not a line', () => {
    expect(relayedText('one')).toBe('one')
    expect(relayedText('one\n')).toBe('one')
    expect(relayedText('one\n\n')).toBe('one\n  | ')
  })
  it('lines end at LF alone, so the CR of a CRLF is shown', () => {
    expect(relayedText('one\r\ntwo')).toBe('one\\u000d\n  | two')
  })
})
