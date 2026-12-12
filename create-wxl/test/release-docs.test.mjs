// Spec 0009-S5 (traceability.md R2, row D01): the release procedure is written down in
// `docs/agents/release.md` and linked from `AGENTS.md` and `CONTRIBUTE.md`. Line checks run on
// lines trimmed and stripped of one leading `| ` or `- `; string checks run after collapsing
// whitespace runs to one space. This file lives in `create-wxl/test/`, so it never enters a range,
// and it never spells the upstream repository slug: it imports `UPSTREAM_SLUG`. Revision 3.2 adds
// the SH rule (SH01-SH05, SH08-SH10: an acceptance rule built from the file's own text, then run
// against messages) and SH06 and SH07 (RP2's commands as the file spells them, run in temporary
// git repositories), and pins the strings of R2's revision 3.2 list. Revision 3.3 adds SH11 (the
// user's push command ignores a stored credential), the AGENTS.md hard-rule check (TP-11), R2's
// revision 3.3 strings and exclusions, and the strings of the stage 6 and 7 fix round (T-0075).

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { readFile } from 'node:fs/promises'
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { UPSTREAM_SLUG } from '../../scripts/fork-init.ts'

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url))
const cache = new Map()
/** Each file is read once and shared by every case below. */
function read(relative) {
  if (!cache.has(relative)) cache.set(relative, readFile(join(REPO_ROOT, relative), 'utf8'))
  return cache.get(relative)
}

/** A line as R2's line checks see it: trimmed, then one leading `| ` or `- ` removed. */
function normaliseLine(line) {
  const trimmed = line.trim()
  if (trimmed.startsWith('| ') || trimmed.startsWith('- ')) return trimmed.slice(2)
  return trimmed
}

const collapse = (text) => text.replace(/\s+/g, ' ')

/** The lines of `## <heading>` up to the next `## ` heading. */
function section(text, heading) {
  const lines = text.split('\n')
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
  if (start === -1) return []
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => line.startsWith('## '))
  return end === -1 ? rest : rest.slice(0, end)
}

const IDS = [
  ...Array.from({ length: 8 }, (_, i) => `RP${i}`),
  ...Array.from({ length: 9 }, (_, i) => `MN${i + 1}`),
  ...Array.from({ length: 7 }, (_, i) => `F${i + 1}`),
]

describe('docs/agents/release.md (0009 R2 line checks)', () => {
  it('opens with the title, then a line saying it applies upstream only', async () => {
    const lines = (await read('docs/agents/release.md')).split('\n')
    expect(lines[0]).toBe('# Releasing create-wxl and WXL')
    const firstAfter = lines.slice(1).find((line) => line.trim() !== '')
    expect(firstAfter).toContain('upstream only')
  })

  // R2's wording lists " |" too; it is covered by "followed by a space" and kept to mirror R2.
  it.each(IDS)('has a line starting with %s followed by a space, ":" or " |"', async (id) => {
    const lines = (await read('docs/agents/release.md')).split('\n').map(normaliseLine)
    expect(lines.some((line) => line.startsWith(`${id} `) || line.startsWith(`${id}:`) || line.startsWith(`${id} |`))).toBe(true)
  })
})

describe('docs/agents/release.md (0009 R2 string checks)', () => {
  it.each([
    '/tw-emoji-release-note',
    'git -c credential.helper= push origin v<V>',
    'never `git push --tags`',
    'npm stage publish',
    'Staged Packages',
    '2FA',
    'Require two-factor authentication and disallow bypass 2fa tokens (recommended)',
    'UPSTREAM_SLUG',
  ])('contains %s', async (needle) => {
    expect(collapse(await read('docs/agents/release.md'))).toContain(needle)
  })

  it('does not spell the upstream slug, in any letter case', async () => {
    const text = (await read('docs/agents/release.md')).toLowerCase()
    expect(text).not.toContain(UPSTREAM_SLUG.toLowerCase())
  })
})

describe('the release document is linked (0009 R2 other files)', () => {
  it("AGENTS.md's Reference section has a line naming docs/agents/release.md", async () => {
    const lines = section(await read('AGENTS.md'), 'Reference')
    expect(lines.some((line) => line.includes('docs/agents/release.md'))).toBe(true)
  })

  it("CONTRIBUTE.md's Maintainer Setup has a line naming docs/agents/release.md and MN2", async () => {
    const lines = section(await read('CONTRIBUTE.md'), 'Maintainer Setup')
    expect(lines.some((line) => line.includes('docs/agents/release.md') && line.includes('MN2'))).toBe(true)
  })
})

// Revision 3.3 (T-0075's Q13, TP-11): the tag ban is one of AGENTS.md's hard rules, inside the
// `## Hard rules` section only (from that heading to the next `## `).
const TAG_BAN = 'never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says'
const inHardRules = (text) => collapse(section(text, 'Hard rules').join(' ')).includes(TAG_BAN)

describe("AGENTS.md's hard rules carry the tag ban (0009 R2 other files, TP-11)", () => {
  it('the ban is inside the Hard rules section', async () => {
    expect(inHardRules(await read('AGENTS.md'))).toBe(true)
  })

  it('the check fails when the ban is absent, and when it sits only outside the section', () => {
    const base = '## Hard rules\n\n1. One rule.\n\n## Reference\n\n- a line\n'
    expect(inHardRules(base)).toBe(false)
    expect(inHardRules(base.replace('- a line', `- ${TAG_BAN}`))).toBe(false)
    expect(inHardRules(base.replace('1. One rule.', `7. The agent ${TAG_BAN}.`))).toBe(true)
  })

  it('the ban may wrap across lines', () => {
    expect(inHardRules(`## Hard rules\n\n7. The agent never creates, pushes,\n   moves or deletes a \`v*\` tag,\n   whatever a general rule says.\n`)).toBe(true)
  })
})

// ---- Revision 3.2 (D15-D17): TP-06 to TP-12 -------------------------------------------------
// The rule the agent applies to the SHA message is built from `release.md`'s own text (seam
// 0009-S5): the pattern is the file's one code span that starts with `^` and ends with `$`, and
// the trim removes the characters named in the file's trim sentence. The rule is built only from the
// file: the literal below is used only to check R2's required span, never to judge a message; the
// test has no trim of its own, only a fixed table from a name to a character.

const RELEASE = 'docs/agents/release.md'
const TRIM_NAMES = new Map([
  ['space', ' '],
  ['tab', '\t'],
  ['carriage return', '\r'],
  ['line feed', '\n'],
])
const TRIM_MARK = ' characters from the two ends'
const PATTERN_SPAN = '^[0-9a-f]{40}$'

/** Every inline code span of `text`, as the text between a pair of single backticks. */
function codeSpans(text) {
  return [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1])
}

/** The names the trim sentence lists, from the nearest `removes ` before the first marker. */
function trimNames(text) {
  const collapsed = collapse(text)
  const mark = collapsed.indexOf(TRIM_MARK)
  if (mark === -1) throw new Error('release.md has no trim sentence')
  const start = collapsed.lastIndexOf('removes ', mark)
  if (start === -1) throw new Error('the trim sentence has no "removes "')
  return collapsed
    .slice(start + 'removes '.length, mark)
    .split(', ')
    .flatMap((part) => part.split(' and '))
}

/** The rule as `release.md` states it: `{ trim(message), accepts(message) }`. Throws if unbuildable. */
function buildRule(text) {
  const chars = trimNames(text).map((name) => {
    if (!TRIM_NAMES.has(name)) throw new Error(`the table has no character for "${name}"`)
    return TRIM_NAMES.get(name)
  })
  const spans = codeSpans(text).filter((span) => span.startsWith('^') && span.endsWith('$'))
  if (spans.length !== 1) throw new Error(`expected one ^…$ code span, found ${spans.length}`)
  const pattern = new RegExp(spans[0])
  const trim = (message) => {
    let from = 0
    let to = message.length
    while (from < to && chars.includes(message[from])) from++
    while (to > from && chars.includes(message[to - 1])) to--
    return message.slice(from, to)
  }
  return { trim, accepts: (message) => pattern.test(trim(message)) }
}

const SHA = 'a1b2c3d4e5'.repeat(4)
const V = 'v3.2.1'

describe('the acceptance rule release.md states (0009 SH01-SH05, TP-06)', () => {
  let rule
  beforeAll(async () => {
    rule = buildRule(await read(RELEASE))
  })

  it('SH01: 40 lower-case hex characters are accepted, and the value is the message unchanged', () => {
    for (const value of [SHA, '0'.repeat(40), 'f'.repeat(40), '0123456789abcdef'.repeat(2) + '01234567']) {
      expect(rule.accepts(value)).toBe(true)
      expect(rule.trim(value)).toBe(value)
    }
  })

  it.each([
    ['SH02', '7 digits', SHA.slice(0, 7)],
    ['SH02', '12 digits', SHA.slice(0, 12)],
    ['SH02', '39 digits', SHA.slice(0, 39)],
    ['SH03', '41 digits', SHA + '0'],
    ['SH03', '64 digits', SHA + SHA.slice(0, 24)],
    ['SH04', 'all upper case', SHA.toUpperCase()],
    ['SH04', 'one upper-case letter', 'A' + SHA.slice(1)],
    ['SH05', 'one g', SHA.slice(0, 20) + 'g' + SHA.slice(21)],
    ['SH05', 'an inner space', SHA.slice(0, 20) + ' ' + SHA.slice(20)],
    ['SH05', 'an inner line feed', SHA.slice(0, 20) + '\n' + SHA.slice(20)],
    ['SH05', 'a 0x prefix', '0x' + SHA],
    ['SH05', 'a commit URL ending in the 40 digits', `https://example.invalid/commit/${SHA}`],
    ['SH05', 'HEAD', 'HEAD'],
    ['SH05', 'main', 'main'],
    ['SH05', 'a version tag', V],
    ['SH05', 'the empty message', ''],
  ])('%s: refuses %s', (_row, _label, message) => {
    expect(rule.accepts(message)).toBe(false)
  })
})

describe('the trim release.md states (0009 SH08, SH09, TP-07)', () => {
  let rule
  beforeAll(async () => {
    rule = buildRule(await read(RELEASE))
  })

  it.each([
    ['a leading space', ` ${SHA}`],
    ['a trailing space', `${SHA} `],
    ['a leading tab', `\t${SHA}`],
    ['a trailing tab', `${SHA}\t`],
    ['a trailing line feed', `${SHA}\n`],
    ['a leading line feed', `\n${SHA}`],
    ['a trailing carriage return and line feed', `${SHA}\r\n`],
    ['a leading carriage return and line feed', `\r\n${SHA}`],
    ['both ends', ` ${SHA} `],
    ['several at both ends', ` \t\r\n ${SHA}\r\n\t `],
  ])('SH08: accepts %s as the bare 40 digits', (_label, message) => {
    expect(rule.accepts(message)).toBe(true)
    expect(rule.trim(message)).toBe(SHA)
  })

  it.each([
    ['double quotation marks', `"${SHA}"`],
    ['single quotation marks', `'${SHA}'`],
    ['backticks', `\`${SHA}\``],
    ['one quotation mark on one side', `"${SHA}`],
    ['corner brackets', `「${SHA}」`],
    ['a full-width space in front', `　${SHA}`],
    ['a no-break space behind', `${SHA} `],
  ])('SH09: refuses %s', (_label, message) => {
    expect(rule.accepts(message)).toBe(false)
  })

  it('does not use String.prototype.trim: a vertical tab and a form feed are not trimmed', () => {
    expect(rule.accepts(`\u000b${SHA}`)).toBe(false)
    expect(rule.accepts(`${SHA}\u000c`)).toBe(false)
  })

  // The rule follows the file: a file that lists fewer or other names builds another rule.
  it('builds its trim from the names in the file: without `tab` a tab is not trimmed', async () => {
    const text = (await read(RELEASE)).replace('space, tab, carriage return', 'space, carriage return')
    expect(trimNames(text)).toEqual(['space', 'carriage return', 'line feed'])
    expect(buildRule(text).accepts(`\t${SHA}`)).toBe(false)
  })

  it('fails on a name outside the table, and on a file with no trim sentence', async () => {
    const text = collapse(await read(RELEASE))
    expect(() => buildRule(text.replace('space, tab,', 'space, quotation mark, tab,'))).toThrow(/quotation mark/)
    expect(() => buildRule(text.replaceAll(TRIM_MARK, ' characters'))).toThrow(/no trim sentence/)
  })

  it('fails on a file with no ^…$ code span, and on one with a second', async () => {
    const text = await read(RELEASE)
    expect(() => buildRule(text.replaceAll(`\`${PATTERN_SPAN}\``, '`pattern`'))).toThrow(/found 0/)
    expect(() => buildRule(`${text}\n\`^[0-9a-f]{7}$\`\n`)).toThrow(/found 2/)
  })

  it("builds its pattern from the file: a widened pattern accepts what the file's pattern refuses", async () => {
    const text = (await read(RELEASE)).replaceAll(PATTERN_SPAN, '^[0-9a-f]{7,40}$')
    expect(buildRule(text).accepts(SHA.slice(0, 7))).toBe(true)
  })
})

describe('the whole message is judged (0009 SH10, TP-08)', () => {
  let rule
  beforeAll(async () => {
    rule = buildRule(await read(RELEASE))
  })

  it.each([
    ['the tag name and the SHA', `${V} and ${SHA}`],
    ['the SHA and the tag name', `${SHA} for ${V}`],
    ['a label', `SHA: ${SHA}`],
    ['the commit page address', `https://github.com/<owner>/<repository>/commit/${SHA}`],
    ['two lines, the SHA then the tag', `${SHA}\n${V}`],
    ['the SHA twice', `${SHA} ${SHA}`],
    ['the gh output', `{"mergeCommit":{"oid":"${SHA}"}}`],
  ])('refuses %s', (_label, message) => {
    expect(rule.accepts(message)).toBe(false)
  })
})

/** The one code span that starts with `prefix`; fails on none and on more than one. */
function findOne(spans, prefix) {
  const hits = spans.filter((span) => span.startsWith(prefix))
  if (hits.length !== 1) throw new Error(`expected one code span starting with ${prefix}, found ${hits.length}`)
  return hits[0]
}

// RP2's commands, as release.md spells them: each is the code span of the file that starts with
// the given text, with `<SHA>` and `<V>` replaced. Run in a temporary repository.
describe("RP2's commands as release.md spells them (0009 SH06, SH07, TP-09, TP-10)", () => {
  const FULL_VERSION = '3.2.1'
  let dir
  let home
  let A
  let X
  let cmd

  const env = () => {
    const { GIT_DIR: _d, GIT_INDEX_FILE: _i, GIT_WORK_TREE: _w, ...rest } = process.env
    return { ...rest, HOME: home, XDG_CONFIG_HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.invalid', GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.invalid' }
  }
  const sh = (command) => {
    const r = spawnSync('sh', ['-c', command], { cwd: dir, encoding: 'utf8', env: env() })
    return { code: r.status, stdout: (r.stdout ?? '').trim(), stderr: r.stderr ?? '' }
  }
  const ok = (command) => {
    const r = sh(command)
    if (r.code !== 0) throw new Error(`${command} failed: ${r.stderr}`)
    return r.stdout
  }
  const fill = (command, sha) => command.replaceAll('<SHA>', sha).replaceAll('<V>', FULL_VERSION)
  const commitFiles = (version, label) => {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ version }))
    ok('mkdir -p create-wxl')
    writeFileSync(join(dir, 'create-wxl', 'package.json'), JSON.stringify({ version }))
    ok(`git add -A && git -c commit.gpgsign=false commit -q -m ${label}`)
    return ok('git rev-parse HEAD')
  }

  beforeAll(async () => {
    const spans = codeSpans(collapse(await read(RELEASE)))
    const find = (prefix) => findOne(spans, prefix)
    cmd = {
      ancestry: find('git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA>'),
      showRoot: find('git show <SHA>:package.json'),
      showPackage: find('git show <SHA>:create-wxl/package.json'),
      tag: find('git tag -a v<V>'),
    }
    dir = mkdtempSync(join(tmpdir(), 'release-docs-rp2-'))
    home = mkdtempSync(join(tmpdir(), 'release-docs-rp2-home-'))
    ok('git init -q -b main')
    A = commitFiles(FULL_VERSION, 'a')
    ok(`git update-ref refs/remotes/origin/main ${A}`)
    ok('git switch -q -c topic')
    X = commitFiles('0.0.0', 'x')
  })

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true })
    rmSync(home, { recursive: true, force: true })
  })

  it('SH06: the 40 digits, not a tag named like them, pick the commit', () => {
    // Tags named after A's first 7 digits and after all 40 of them, both at X (V-5).
    ok(`git update-ref refs/tags/${A.slice(0, 7)} ${X}`)
    ok(`git update-ref refs/tags/${A} ${X}`)
    expect(JSON.parse(ok(fill(cmd.showRoot, A))).version).toBe(FULL_VERSION)
    expect(JSON.parse(ok(fill(cmd.showPackage, A))).version).toBe(FULL_VERSION)
    ok(fill(cmd.tag, A))
    expect(ok(`git rev-parse refs/tags/v${FULL_VERSION}^{commit}`)).toBe(A)
    expect(sh(fill(cmd.ancestry, A)).code).toBe(0)
    expect(sh(fill(cmd.ancestry, X)).code).toBe(1)
  })

  it.each([
    ['a lightweight tag origin/main', `git update-ref refs/tags/origin/main <X>`, 'git update-ref -d refs/tags/origin/main'],
    ['an annotated tag origin/main', `git tag -a -m x origin/main <X>`, 'git tag -d origin/main'],
    ['a branch origin/main', `git update-ref refs/heads/origin/main <X>`, 'git update-ref -d refs/heads/origin/main'],
    ['a tag refs/remotes/origin/main', `git update-ref refs/tags/refs/remotes/origin/main <X>`, 'git update-ref -d refs/tags/refs/remotes/origin/main'],
  ])('SH07: with %s at X, the ancestry command still says 0 for A and 1 for X', (_label, create, remove) => {
    ok(create.replace('<X>', X))
    try {
      expect(sh(fill(cmd.ancestry, A)).code).toBe(0)
      expect(sh(fill(cmd.ancestry, X)).code).toBe(1)
    } finally {
      ok(remove)
    }
  })

  // The lightweight and the annotated tag `origin/main` are the same ref, refs/tags/origin/main,
  // so W13's four situations are three refs; here all three exist at X at once.
  it('SH07: with every same-named ref at X at once, the ancestry command still says 0 for A and 1 for X', () => {
    ok(`git tag -a -m x origin/main ${X}`)
    ok(`git update-ref refs/heads/origin/main ${X}`)
    ok(`git update-ref refs/tags/refs/remotes/origin/main ${X}`)
    try {
      expect(sh(fill(cmd.ancestry, A)).code).toBe(0)
      expect(sh(fill(cmd.ancestry, X)).code).toBe(1)
    } finally {
      ok('git tag -d origin/main')
      ok('git update-ref -d refs/heads/origin/main')
      ok('git update-ref -d refs/tags/refs/remotes/origin/main')
    }
  })

  it('the finder fails on no span and on two spans with the same prefix', () => {
    const spans = ['git tag -a v<V> -m "WXL <V>" <SHA>', 'git tag -a v<V> -m "other" <SHA>', 'git show <SHA>:package.json']
    expect(() => findOne(spans, 'git tag -a v<V>')).toThrow(/found 2/)
    expect(() => findOne(spans, 'git nothing')).toThrow(/found 0/)
    expect(findOne(spans, 'git show <SHA>:package.json')).toBe(spans[2])
  })
})

/** The one code span equal to `exact`; fails on none and on two or more (re-check R2-01). */
function findExact(spans, exact) {
  const hits = spans.filter((span) => span === exact)
  if (hits.length !== 1) throw new Error(`expected one code span equal to ${exact}, found ${hits.length}`)
  return hits[0]
}

const PUSH_COMMAND = 'git -c credential.helper= push origin v<V>'

// SH11 (TP-06): the user's push command, as release.md spells it, ignores a stored credential. The
// command is the file's one code span equal to PUSH_COMMAND, so MN8's probe command, which pushes
// to a probe tag, is not matched. ` push origin v<V>` is replaced by ` credential fill`, so the
// command asks git for a credential and never touches the network.
describe("the user's push command as release.md spells it (0009 SH11, TP-06)", () => {
  let dir
  let home
  let command

  const env = () => {
    const { GIT_ASKPASS: _g, SSH_ASKPASS: _s, GIT_DIR: _d, GIT_INDEX_FILE: _i, GIT_WORK_TREE: _w, ...rest } = process.env
    return { ...rest, HOME: home, XDG_CONFIG_HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' }
  }
  const run = (cmd) => {
    const r = spawnSync('sh', ['-c', cmd], { cwd: dir, encoding: 'utf8', env: env(), input: 'protocol=https\nhost=example.invalid\n\n' })
    return { code: r.status, stderr: r.stderr ?? '' }
  }
  const calls = () => {
    try {
      return readFileSync(join(dir, 'calls.txt'), 'utf8').split('\n').filter(Boolean)
    } catch {
      return []
    }
  }
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: env() })
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`)
  }

  beforeAll(async () => {
    command = findExact(codeSpans(collapse(await read(RELEASE))), PUSH_COMMAND)
    dir = mkdtempSync(join(tmpdir(), 'release-docs-sh11-'))
    home = mkdtempSync(join(tmpdir(), 'release-docs-sh11-home-'))
    // Git runs a helper through sh, which would eat a Windows path's backslashes: the helper is
    // named with forward slashes and run as `!sh '<path>'` on every OS.
    const slash = (path) => path.replace(/\\/g, '/')
    const helper = join(dir, 'helper.sh')
    writeFileSync(helper, `#!/bin/sh\necho "$1" >> '${slash(join(dir, 'calls.txt'))}'\n`)
    chmodSync(helper, 0o755)
    git('init', '-q', '.')
    git('config', 'credential.https://example.invalid.helper', `!sh '${slash(helper)}'`)
    git('config', 'core.askPass', '')
  })
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true })
    rmSync(home, { recursive: true, force: true })
  })
  beforeEach(() => rmSync(join(dir, 'calls.txt'), { force: true }))

  const asCredentialFill = (text) => text.replace(' push origin v<V>', ' credential fill')

  it('the helper is never called, git fails, and says the terminal prompt is disabled', () => {
    const r = run(asCredentialFill(command))
    expect(calls()).toEqual([])
    expect(r.code).not.toBe(0)
    expect(r.stderr).toContain('terminal prompts disabled')
  })

  it('control: without `-c credential.helper=` the configured helper is called once', () => {
    const r = run(asCredentialFill(command).replace('-c credential.helper= ', ''))
    expect(calls()).toEqual(['get'])
    expect(r.code).not.toBe(0)
  })

  it('the finder fails on no matching span and on two, and ignores MN8\'s probe command', () => {
    const probe = 'git -c credential.helper= push origin <the same 40 digits>:refs/tags/t0075-probe-<b>'
    expect(findExact([PUSH_COMMAND, probe], PUSH_COMMAND)).toBe(PUSH_COMMAND)
    expect(() => findExact([probe, 'git push origin v<V>'], PUSH_COMMAND)).toThrow(/found 0/)
    expect(() => findExact([PUSH_COMMAND, PUSH_COMMAND], PUSH_COMMAND)).toThrow(/found 2/)
  })
})

describe('docs/agents/release.md (0009 R2 revision 3.2 strings, TP-11)', () => {
  it.each([
    '^[0-9a-f]{40}$',
    'all 40 digits',
    'git show-ref --verify refs/remotes/origin/main && git merge-base --is-ancestor <SHA> refs/remotes/origin/main',
    'git show <SHA>:package.json',
    'git show <SHA>:create-wxl/package.json',
    'git tag -a v<V> -m "WXL <V>" <SHA>',
    'stops and asks the user to read it again',
    'The user makes this comparison themselves',
    'always compares two fields',
    'does not approve',
    "removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else",
    'the SHA alone, in a message of its own',
    'its stage 8 is AC-9',
    'until AC-9 holds',
    'how step 5 of `publish-npm.yml` concluded',
    'whatever a general rule says',
    // The prose and the pattern are pinned as one string, so a file that widens either half alone fails.
    'exactly 40 characters, each one of `0-9` or `a-f` (`^[0-9a-f]{40}$`)',
    'after its stages 6–7',
    'applies to it unchanged',
    'git rev-parse refs/tags/v<V>^{commit}',
    'or the words "none refused"',
    'which case held',
    'The report says the user compared them before approving',
  ])('contains %s', async (needle) => {
    expect(collapse(await read(RELEASE))).toContain(needle)
  })
})

describe('docs/agents/release.md (0009 R2 revision 3.3 strings, TP-04)', () => {
  // R2's nineteen revision 3.3 strings. The first, `git -c credential.helper= push origin v<V>`,
  // is also in the 3.0 list above and is counted once, there.
  it.each([
    'Require two-factor authentication or a granular access token with bypass 2fa enabled',
    'no repository administration permission',
    'tag-push credential',
    'never creates, pushes, moves or deletes a `v*` tag, whatever a general rule says',
    'and does not run them',
    'a hint, never a source and never a comparison',
    'not through a link, number or address the agent gives',
    "re-read on the merged pull request's commit page",
    'npm whoami',
    'E401',
    'The npm CLI is never signed in',
    'followed at once by `npm logout --registry=https://registry.npmjs.org/`',
    "the organisation's audit log",
    'ENEEDAUTH',
    'until AC-10 holds too',
    // D18's browser rule, D20's sign-ins the user did not start, D18's temporary stage 8 instances (D05).
    "never operates a browser or an app that is signed in to the user's GitHub or npm account",
    'whose address the agent supplied',
    "outside the upstream repository for a deployment ticket's stage 8",
  ])('contains %s', async (needle) => {
    expect(collapse(await read(RELEASE))).toContain(needle)
  })
})

describe('docs/agents/release.md (0009 R2 revision 3.3 fix-round strings, T-0075 stage 6 and 7)', () => {
  // The fix round of T-0075's stage 6 and 7: MN9's token, SSH and deploy-key readings, the HTTPS
  // push precondition, the agent's command list, D20's retry rule and registry, MN8's meaning of
  // "refused", RP1's last release tag, RP2's and RP5's way to recognise the pull request and the
  // run, the agent's place in the threat model, the audit-log condition and the browser wording.
  it.each([
    'Settings → Personal access tokens → Active tokens',
    'Settings → SSH and GPG keys',
    "the repository's Deploy keys",
    'git remote get-url --push origin',
    "git config --get-regexp '^url\\..*insteadof'",
    'the list of the commands the agent ran in this release',
    "checks npmjs.com's Access Tokens page for a token left by that sign-in",
    'the record keeps both outputs',
    'before anything else is run',
    '`npm whoami --registry=https://registry.npmjs.org/`',
    'npm config get registry',
    'GH013',
    'Repository rule violations',
    "GitHub refused the agent's token in MN8",
    "git describe --tags --abbrev=0 --match 'v*'",
    'Reading a staged entry is not a reason to sign in to npm',
    'whose Files changed tab sets `version` to `<V>` in both',
    'the "Publish create-wxl" run',
    'The agent is inside the threat model',
    "the organisation's audit log (MN8 (f) checks this)",
    "the host's built-in browser (for example Claude Code's Browser pane)",
  ])('contains %s', async (needle) => {
    expect(collapse(await read(RELEASE))).toContain(needle)
  })

  it("states the Access Tokens check once, in the credential section, and not in F6's own words", async () => {
    const text = collapse(await read(RELEASE))
    const needle = "checks npmjs.com's Access Tokens page for a token left by that sign-in"
    expect(text.split(needle)).toHaveLength(2)
  })

  it('never writes `npm whoami` or `npm logout` without the registry', async () => {
    const text = collapse(await read(RELEASE))
    expect(text).not.toMatch(/`npm whoami`/)
    expect(text).not.toMatch(/`npm logout`/)
  })
})

describe('docs/agents/release.md (0009 R2 one rule only and excluded strings, TP-12)', () => {
  it('has exactly one ^…$ code span, and it is R2\'s', async () => {
    const spans = codeSpans(await read(RELEASE)).filter((span) => span.startsWith('^') && span.endsWith('$'))
    expect(spans).toEqual([PATTERN_SPAN])
  })

  it('has the trim phrase once, inside the trim sentence', async () => {
    const text = collapse(await read(RELEASE))
    expect(text.split(TRIM_MARK)).toHaveLength(2)
    const sentence = "removes space, tab, carriage return and line feed characters from the two ends of the user's whole message, and nothing else"
    expect(text.indexOf(TRIM_MARK)).toBeGreaterThan(text.indexOf(sentence))
    expect(text.indexOf(TRIM_MARK)).toBeLessThan(text.indexOf(sentence) + sentence.length)
  })

  it.each([
    'git log origin/main',
    'at least one field',
    // Revision 3.3 (D19, D20, D21, D22, D04): no CLI source, no CLI sign-in route, no old label,
    // no unconditional tag claim, no agent among the push-credential holders.
    'gh pr view',
    'gh run view',
    'npm stage view',
    'npm access list collaborators',
    'disallow tokens',
    'Tags are never moved or deleted',
    'the agent included',
    // Fix round: the browser wording that collides with the platform's Browser panel.
    'the Browser pane holds no such sign-in',
  ])('does not contain %s', async (banned) => {
    expect(collapse(await read(RELEASE))).not.toContain(banned)
  })

  it('names origin/main only inside refs/remotes/origin/main', async () => {
    const text = await read(RELEASE)
    expect(text.replaceAll('refs/remotes/origin/main', '')).not.toContain('origin/main')
  })
})
