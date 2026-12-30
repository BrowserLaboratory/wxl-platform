// One error class for PL-E01-PL-E18 (D113), shared by the primary-locale reader and the layout check,
// and the one place that decides how a value from outside is printed (0012, D17, D18). `jsonStringifyEscaped`
// is D140's quoting function: every value or path the PL codes quote is printed by one function equal to
// create-wxl's `jsonStringifyEscaped` (`create-wxl/src/text.mjs`).

export class SiteLayoutError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'SiteLayoutError'
    this.code = code
  }

  /** The message is this repository's own text, its outside values escaped when it was composed; see `messageAfter`.
   *  On the prototype, so that what prints an error's own properties shows no more than before. */
  get isOwnText(): true {
    return true
  }
}

/**
 * The escape set (0012, Vocabulary): control characters, surrogates (alone, or `u` would read a pair), line and
 * paragraph separators and format characters, but for the two joiners that ordinary text and emoji need. The set is
 * decided here alone; `create-wxl/src/text.mjs` and `scripts/fork-init.ts` hold copies that tests compare with it, and
 * `create-wxl/bin/create-wxl.mjs` one for the case that nothing else can be loaded.
 */
const ESCAPE_SET = /(?![\u200c\u200d])[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\p{Cf}]/gu

/** Each UTF-16 unit as `\uXXXX`: a character beyond the basic plane is two, which JSON reads back. */
function unitsEscaped(ch: string): string {
  let out = ''
  for (let i = 0; i < ch.length; i++) out += `\\u${ch.charCodeAt(i).toString(16).padStart(4, '0')}`
  return out
}

const escapeCodePoints = (text: string): string => text.replace(ESCAPE_SET, unitsEscaped)

const SHORT_ESCAPE_CODES: Record<string, string> = { b: '0008', f: '000c', r: '000d', t: '0009' }

/** Quoted form: a JSON literal. `undefined` where `JSON.stringify` has no answer; `quotedForm` throws there. */
export function jsonStringifyEscaped(value: unknown): string | undefined {
  let str: string | undefined
  try {
    str = JSON.stringify(value)
  } catch {
    return undefined
  }
  if (typeof str !== 'string') return undefined
  str = str.replace(/\\(.)/g, (pair, c: string) =>
    c in SHORT_ESCAPE_CODES ? `\\u${SHORT_ESCAPE_CODES[c]}` : pair,
  )
  return escapeCodePoints(str)
}

/** Quoted form for a message. A value that holds itself, which YAML can write, throws as `JSON.stringify` does. */
export function quotedForm(value: unknown): string {
  const quoted = jsonStringifyEscaped(value)
  if (quoted !== undefined) return quoted
  JSON.stringify(value)
  throw new TypeError(`no JSON literal for a value of type ${typeof value}`)
}

/** `value` as one line of JSON for `--json`: no code point of the escape set, and the same value when read back. */
export function jsonLine(value: unknown): string {
  return escapeCodePoints(JSON.stringify(value))
}

/**
 * Plain form (0012, Vocabulary): an outside value printed without quotes. A line feed is `\n`, any other
 * code point of the escape set `\uXXXX`; `"` and `\` stay as they are, so a second use changes nothing.
 */
export function plainForm(value: string): string {
  return value.split('\n').map(escapeCodePoints).join('\\n')
}

/** Put in front of a line this repository did not write, so that none can pass for a line of the tool. */
const MARK = '  | '

/**
 * Relayed text (0012, Vocabulary): lines this repository did not write, such as git's stderr, after the
 * tool's own words: each is in plain form, and every one but the first gets the mark. One line feed at the
 * end is dropped.
 */
export function relayedText(text: string): string {
  return relayedLines(text).slice(MARK.length)
}

/** Relayed text on lines of its own: the first line has the mark too. */
export function relayedLines(text: string): string {
  return text.replace(/\n$/, '').split('\n').map((line) => MARK + plainForm(line)).join('\n')
}

/**
 * The message of something that was thrown. `isOwnText` says that this repository composed it, so that it is
 * printed as it is. It is a property and not a class: `scripts/fork-init.ts` and the packed create-wxl read it
 * from errors of a module they import at run time. Nothing rewrites a message on its way (0012, D18).
 */
function messageOf(err: unknown): { text: string; isOwn: boolean } {
  if (!(err instanceof Error)) return { text: String(err), isOwn: false }
  return { text: err.message, isOwn: (err as { isOwnText?: unknown }).isOwnText === true }
}

/** An error with a message that this repository composed, its outside values escaped. The property is hidden from a
 *  comparison of the two errors' own keys, as `name` and `message` are. */
export function ownTextError(message: string): Error {
  return Object.defineProperty(new Error(message), 'isOwnText', { value: true })
}

/** The message of `err`, to be printed after the tool's own words on the same line. */
export function messageAfter(err: unknown): string {
  const { text, isOwn } = messageOf(err)
  return isOwn ? text : relayedText(text)
}

/** The message of `err`, to be printed on lines of its own. */
export function messageLines(err: unknown): string {
  const { text, isOwn } = messageOf(err)
  return isOwn ? text : relayedLines(text)
}

/** An error no command caught (0012, X22): its stack, or what was thrown, on lines of its own. */
export function errorText(err: unknown): string {
  return relayedLines(err instanceof Error ? (err.stack ?? String(err)) : String(err))
}
