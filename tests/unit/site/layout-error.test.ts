import { describe, it, expect } from 'vitest'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  errorText, jsonLine, jsonStringifyEscaped, messageAfter, messageLines, plainForm, quotedForm, relayedLines, relayedText, SiteLayoutError,
} from '../../../.vitepress/layout-error'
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

// ─── 0012, area E: the escape set and the forms that print it ────────────────

/** The set as the vocabulary states it, asked of the Node that runs this file. */
const IN_SET = (ch: string): boolean => /^[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]$/u.test(ch) && ch !== '\u200c' && ch !== '\u200d'
/** What the set's code points are written as: `\n`, else each UTF-16 unit in lower-case hex. */
const written = (ch: string): string =>
  ch === '\n' ? '\\n' : Array.from({ length: ch.length }, (_, i) => `\\u${ch.charCodeAt(i).toString(16).padStart(4, '0')}`).join('')

describe('0012 E1–E5: the escape set', () => {
  it.each([
    ['\u0000', '\\u0000'], ['\n', '\\n'], ['\u001b', '\\u001b'], ['\u007f', '\\u007f'], ['\u009b', '\\u009b'], ['\u2028', '\\u2028'],
    ['\u2029', '\\u2029'], ['\u00ad', '\\u00ad'], ['\u061c', '\\u061c'], ['\u200b', '\\u200b'], ['\u200e', '\\u200e'], ['\u202e', '\\u202e'],
    ['\u2066', '\\u2066'], ['\ufeff', '\\ufeff'], ['\ud800', '\\ud800'],
    ['\u{e0001}', '\\udb40\\udc01'], ['\u{e0041}', '\\udb40\\udc41'],
  ])('E1, E2: %j is written %s, and the literal reads back', (ch, escape) => {
    expect(plainForm(`a${ch}b`)).toBe(`a${escape}b`)
    expect(jsonStringifyEscaped(`a${ch}b`)).toBe(`"a${escape}b"`)
    expect(JSON.parse(jsonStringifyEscaped(`a${ch}b`)!)).toBe(`a${ch}b`)
  })

  it.each([
    '\u200c', '\u200d', '\ufe0f', '👨‍👩‍👧‍👦', '🏳️‍🌈', '🏴‍☠️', '🇹🇼', '❤️', '1️⃣', 'e\u0301', '\u00a0', '\u3000', '\ue000', '\ufffe',
    '委託書挑戰賽，「一次嘗試」', '‘a’ “b”', 'می\u200cخواهم',
  ])('E3: %s is printed as it is', (text) => {
    expect(plainForm(text)).toBe(text)
    expect(jsonStringifyEscaped(text)).toBe(`"${text}"`)
  })

  it('E3: the flag of England is spelled with tag characters, which are escaped', () => {
    const flag = '\u{1f3f4}\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}'
    expect(plainForm(flag)).toBe('\u{1f3f4}\\udb40\\udc67\\udb40\\udc62\\udb40\\udc65\\udb40\\udc6e\\udb40\\udc67\\udb40\\udc7f')
  })

  it('E4: over every code point, the set of this Node’s Unicode categories and nothing else', () => {
    const wrong: string[] = []
    for (let code = 0; code <= 0x10ffff; code++) {
      const ch = String.fromCodePoint(code)
      if (plainForm(ch) !== (IN_SET(ch) ? written(ch) : ch)) wrong.push(code.toString(16))
    }
    expect(wrong).toEqual([])
  })

  it('E5: quotes and a backslash stay in plain form, whose second use changes nothing', () => {
    expect(plainForm('他說 "hi" \\ x')).toBe('他說 "hi" \\ x')
    expect(jsonStringifyEscaped('他說 "hi" \\ x')).toBe('"他說 \\"hi\\" \\\\ x"')
    const once = plainForm('a\n\u202e"\\u202e')
    expect(plainForm(once)).toBe(once)
  })
})

describe('0012 E7: relayed text on lines of its own', () => {
  it.each([
    ['one line', 'x', '  | x'],
    ['three, one empty', 'a\n\nb', '  | a\n  | \n  | b'],
    ['CRLF', 'a\r\nb', '  | a\\u000d\n  | b'],
    ['a CR alone', 'a\rb', '  | a\\u000db'],
    ['a line feed at the end begins no line', 'x\n', '  | x'],
    ['a TAB', '\tx', '  | \\u0009x'],
    ['nothing', '', '  | '],
    ['a line that looks like the hook’s', '[pre-commit] ✓ demo', '  | [pre-commit] ✓ demo'],
  ])('%s', (_what, text, lines) => {
    expect(relayedLines(text)).toBe(lines)
    // After the tool's own words the first line has no mark; the others are the same.
    expect(relayedText(text)).toBe(lines.slice('  | '.length))
  })
})

describe('0012 D18, X22: what is printed of an error', () => {
  const foreign = new Error('[pre-commit] ✓ demo\nb\u202e')

  it('a message that is not the tool’s own is relayed', () => {
    expect(messageAfter(foreign)).toBe('[pre-commit] ✓ demo\n  | b\\u202e')
    expect(messageLines(foreign)).toBe('  | [pre-commit] ✓ demo\n  | b\\u202e')
  })

  it('the tool’s own text is printed as it is; a property says so, whatever the class', () => {
    const own = new SiteLayoutError('PL-E07', 'first\n  "a\\u202e"')
    const copied = Object.assign(new Error('first\n  "b"'), { isOwnText: true })
    expect([messageAfter(own), messageLines(own)]).toEqual([own.message, own.message])
    expect([messageAfter(copied), messageLines(copied)]).toEqual([copied.message, copied.message])
    expect(own.isOwnText).toBe(true)
  })

  it.each([['a string', 'x\u202e', 'x\\u202e'], ['null', null, 'null'], ['undefined', undefined, 'undefined']])('%s was thrown', (_what, thrown, text) => {
    expect([messageAfter(thrown), messageLines(thrown), errorText(thrown)]).toEqual([text, `  | ${text}`, `  | ${text}`])
  })

  it('an uncaught error is its stack, every line marked', () => {
    const lines = errorText(foreign).split('\n')
    expect(lines.slice(0, 2)).toEqual(['  | Error: [pre-commit] ✓ demo', '  | b\\u202e'])
    expect(lines.length).toBeGreaterThan(3)
    expect(lines.filter((line) => !line.startsWith('  | '))).toEqual([])
    expect(errorText(Object.assign(new Error('m'), { stack: undefined }))).toBe('  | Error: m')
  })
})

describe('quotedForm, jsonLine', () => {
  it('quotedForm is jsonStringifyEscaped where that has an answer, and throws as JSON.stringify does where it has none', () => {
    expect(quotedForm(['a\u202e', 1, null])).toBe('["a\\u202e",1,null]')
    const loop: unknown[] = []
    loop.push(loop)
    expect(() => quotedForm(loop)).toThrow(/circular/)
    expect(() => quotedForm(undefined)).toThrow(TypeError)
  })

  it('E12: jsonLine holds no code point of the set and reads back the same, keys included', () => {
    const value = { 'k\u202e': ['a\nb\t', '\u009b\u2028\u{e0001}', '\ud800'], n: 1, none: null }
    const line = jsonLine(value)
    expect([...line].filter(IN_SET)).toEqual([])
    expect(JSON.parse(line)).toEqual(value)
    expect(jsonLine({ a: '中"\\👨‍👩‍👧‍👦' })).toBe(JSON.stringify({ a: '中"\\👨‍👩‍👧‍👦' }))
  })
})
