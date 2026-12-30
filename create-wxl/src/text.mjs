// Shared text helpers: JSON string literals for named values (every character of the escape
// set escaped per spec 0012 D17, in the spelling of spec 0005 D10), and POSIX quoting for commands
// printed for copying (N1, N4, N5, N7, N8, CW-E12, CW-W05).

/** The escape set (0012, D17): Unicode's control characters, lone surrogates, line and paragraph
 * separators and format characters, but for U+200C and U+200D, which ordinary text and emoji need.
 * One set for what is escaped and for what withholds a copyable command (`hasControlChar`, D20). A
 * copy of the site's (`.vitepress/layout-error.ts`); a test compares the two over every code point. */
const ESCAPE_SET = /(?![\u200c\u200d])[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]/gu

/** Each UTF-16 unit as `\uXXXX`: a character beyond the basic plane is two, which JSON reads back. */
function unitsEscaped(ch) {
  let out = ''
  for (let i = 0; i < ch.length; i++) out += `\\u${ch.charCodeAt(i).toString(16).padStart(4, '0')}`
  return out
}

/** D10 (the user-approved reading; stage 6/7 correction P-01/S-02/C-11): a line feed inside a
 * value is the JSON short escape `\n` (the matrix's own value, traceability.md C60); every other
 * character of the set is written `\uXXXX` -- `JSON.stringify`'s own short escapes for
 * tab/CR/backspace/form-feed are NOT used for those. */
function escapeChar(ch) {
  if (ch === '"') return '\\"'
  if (ch === '\\') return '\\\\'
  if (ch === '\n') return '\\n'
  return ch.replace(ESCAPE_SET, unitsEscaped)
}

/** Prints `value` as a JSON string literal, one code point at a time through `escapeChar` (full
 * control over which escapes it uses, D10). S-35: a non-string value is converted with
 * `String()` first, so one escaping rule applies to every call site -- a number, boolean, etc.
 * never carries a control character in this codebase's actual call sites, but an array or object
 * holding one (e.g. a warning list entry) now escapes the same way a plain string does. */
export function jsonValue(value) {
  const str = typeof value === 'string' ? value : String(value)
  let out = '"'
  for (const ch of str) out += escapeChar(ch)
  return out + '"'
}

/** Candidate 22 (stage 7, security-T-0026): prints `value` through `JSON.stringify` -- unlike
 * `jsonValue`, without wrapping the result in its own extra quotes, so an array or object prints
 * as itself (`["3.1.0"]`, `{"toString":1}`), not through `String(value)` (which calls `toString`,
 * throwing for a value whose own `toString` property is not callable, and collapsing an array
 * like `["3.1.0"]` into the indistinguishable-from-a-real-version `"3.1.0"`). Any
 * character of the escape set that `JSON.stringify`'s own algorithm leaves unescaped is escaped the
 * same way `escapeChar` would (D10). Returns `undefined` when `JSON.stringify` throws (a `BigInt`, a
 * circular structure) or itself returns `undefined` (a bare `function` or `undefined` value) --
 * the caller falls back to a type name in that case. */
const SHORT_ESCAPE_CODES = { b: '0008', f: '000c', r: '000d', t: '0009' }

export function jsonStringifyEscaped(value) {
  let str
  try {
    str = JSON.stringify(value)
  } catch {
    return undefined
  }
  if (typeof str !== 'string') return undefined
  // D10: JSON.stringify's own short escapes for backspace, form feed, CR and tab become `\uXXXX`
  // (a line feed keeps `\n`); matching escape pairs left to right leaves `\\` followed by a
  // letter untouched.
  str = str.replace(/\\(.)/g, (pair, c) => (c in SHORT_ESCAPE_CODES ? `\\u${SHORT_ESCAPE_CODES[c]}` : pair))
  return str.replace(ESCAPE_SET, unitsEscaped)
}

const BARE_RE = /^[A-Za-z0-9._\-/@%+=:,]+$/

export function posixQuoteWord(word) {
  if (BARE_RE.test(word)) return word
  return `'${word.replace(/'/g, "'\\''")}'`
}

export function posixCommand(words) {
  return words.map(posixQuoteWord).join(' ')
}

/** A directory beginning with `-` gets the `./` prefix before it is quoted. */
export function formatDirectoryArg(directory) {
  return directory.startsWith('-') ? `./${directory}` : directory
}

/** S-22: the one place every CW-E09 call site (fsops.mjs, pristine.mjs) tags a caught file-system
 * error with the path `run.mjs` should report, without overwriting one an earlier catch already
 * set (a write's own catch, re-thrown through another wrapper). */
export function tagReportPath(err, path) {
  if (err && typeof err.reportPath !== 'string') err.reportPath = path
  return err
}

/** 0012 D20: a command that would carry a character of the escape set is not printed, because what is
 * shown could not be typed back. True when `str` holds one. */
export function hasControlChar(str) {
  return str.search(ESCAPE_SET) !== -1
}

/** `\` is Windows' own path separator; comparing after turning `\` into `/` (traceability.md
 * "Step order" row 3, Vocabulary "name on disk") makes a path comparison platform-neutral. Shared
 * by step 3 and P-9 since T-0062. */
export function toSlash(value) {
  return String(value).replace(/\\/g, '/')
}

/** ASCII-only case folding (`[A-Z]` to lowercase), the way git's own `tolower` and J5's repository
 * comparison fold -- never JavaScript's Unicode-aware lowercasing. Shared by J5 and entry rule 3
 * since T-0062. */
export function foldAsciiCase(value) {
  return value.replace(/[A-Z]/g, (c) => c.toLowerCase())
}

