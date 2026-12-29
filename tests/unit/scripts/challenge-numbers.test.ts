import { chmodSync, mkdtempSync, mkdirSync, symlinkSync, writeFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { NO_LINKS } from '../../__helpers__/rangeGit'
import {
  collectChallengeNumbers,
  checkChallengeNumbers,
  padChallengeNumber,
  nextChallengeNumber,
  isChallengeNumber,
} from '../../../scripts/challenge-numbers'

// A challenge's number is the one thing about it that outlives its name. It is
// written into the challenge's declaration (`challenge.yaml`) by hand (D62), so nothing about the file system enforces
// it — these are the checks that stand in for that.
//
// The number is deliberately NOT derived from any ordering. A derived number
// shifts the moment a challenge is added out of order or retired, and every
// link already printed on a handout then points at a different challenge. That
// is the failure the whole capability exists to prevent, so the fixtures below
// always write the number down rather than inferring it from directory order.

/** Write a challenge's declaration (`challenge.yaml`) carrying `number`, or none when it is undefined. */
function writeDeclaration(root: string, slug: string, number?: unknown): void {
  const dir = join(root, 'platform', 'challenge', slug)
  mkdirSync(dir, { recursive: true })
  const lines = [`slug: ${slug}`]
  if (number !== undefined) lines.push(`number: ${number}`)
  writeFileSync(join(dir, 'challenge.yaml'), lines.join('\n') + '\n', 'utf-8')
}

/** Write a brief, `platform/<locale>/challenge/<slug>/index.md`; its number, if any, is not read. */
function writeBrief(root: string, locale: string, slug: string, number?: unknown): void {
  const dir = join(root, 'platform', locale, 'challenge', slug)
  mkdirSync(dir, { recursive: true })
  const lines = ['---', `title: ${slug}`, 'layout: challenge']
  if (number !== undefined) lines.push(`number: ${number}`)
  lines.push('---', '', `# ${slug}`)
  writeFileSync(join(dir, 'index.md'), lines.join('\n'), 'utf-8')
}

/** Write a retired challenge — same shape, under the archive tree. */
function writeRetired(root: string, slug: string, number?: unknown): void {
  const dir = join(root, '.archive', 'challenge', slug)
  mkdirSync(dir, { recursive: true })
  const lines = ['---', `title: ${slug}`, 'layout: challenge']
  if (number !== undefined) lines.push(`number: ${number}`)
  lines.push('---', '', `# ${slug}`)
  writeFileSync(join(dir, 'index.md'), lines.join('\n'), 'utf-8')
}

/** The failures a check run produced, as one string per failing check. */
function failures(root: string): string[] {
  return checkChallengeNumbers(collectChallengeNumbers(root))
    .filter((c) => !c.passed)
    .map((c) => c.message)
}

describe('challenge number validation', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'challenge-numbers-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  it('accepts a tree where every challenge carries a distinct positive integer', () => {
    writeDeclaration(root, 'first', 1)
    writeBrief(root, 'en', 'first')
    writeBrief(root, 'zh-TW', 'first')
    writeDeclaration(root, 'second', 42)
    writeBrief(root, 'en', 'second')
    writeBrief(root, 'zh-TW', 'second')

    expect(failures(root)).toEqual([])
  })

  it('rejects a challenge with no number and names it', () => {
    writeDeclaration(root, 'unnumbered')

    const messages = failures(root)
    expect(messages).not.toEqual([])
    expect(messages.join('\n')).toContain('unnumbered')
  })

  // The Example table in the challenge-file-structure delta, one row per case.
  // `"007"` is the interesting one: it is the padded spelling the URL uses, so
  // it is exactly what someone would type into the challenge's declaration (`challenge.yaml`) by mistake.
  it.each([
    ['zero', 0],
    ['a negative number', -3],
    ['a fraction', 1.5],
    ['a quoted string', '"007"'],
  ])('rejects %s and names the challenge', (_label, value) => {
    writeDeclaration(root, 'badly-numbered', value)

    const messages = failures(root)
    expect(messages).not.toEqual([])
    expect(messages.join('\n')).toContain('badly-numbered')
  })

  it('rejects two challenges sharing a number and names both', () => {
    writeDeclaration(root, 'earlier', 3)
    writeDeclaration(root, 'later', 3)

    const joined = failures(root).join('\n')
    expect(joined).toContain('earlier')
    expect(joined).toContain('later')
  })

  // ─── 0012 D4: the number of a challenge with a reserved name ─────────────
  describe('dist', () => {
    const DIST = 'platform/challenge/dist'
    let outside: string
    beforeEach(() => { outside = mkdtempSync(join(tmpdir(), 'challenge-numbers-out-')) })
    afterEach(() => { rmSync(outside, { recursive: true, force: true }) })
    const declarationOutside = (): string => {
      const path = join(outside, 'challenge.yaml')
      writeFileSync(path, 'number: 70\n')
      return path
    }

    it('N41: its number counts, and two challenges with it are both named', () => {
      writeDeclaration(root, 'dist', 7)
      expect(nextChallengeNumber(root)).toBe(8)
      writeDeclaration(root, 'other', 7)
      expect(failures(root)).toEqual(['number 7 is held by more than one challenge: dist, other'])
    })

    it('N41: `number` alone is used: another key of it may be wrong', () => {
      writeDeclaration(root, 'dist', '7\nbackend: nonsense')
      expect(collectChallengeNumbers(root)).toEqual([{ slug: 'dist', value: 7, path: `${DIST}/challenge.yaml` }])
    })

    it('one that can be read and has no number is reported as today', () => {
      writeDeclaration(root, 'dist')
      expect(failures(root)).toEqual([`dist (${DIST}/challenge.yaml) has no \`number\` in its declaration`])
    })

    const leftOut: Array<[string, boolean, () => void]> = [
      ['challenge.yaml is a link to a file', !NO_LINKS, () => {
        mkdirSync(join(root, DIST), { recursive: true })
        symlinkSync(declarationOutside(), join(root, DIST, 'challenge.yaml'))
      }],
      ['challenge.yaml is a dangling link', !NO_LINKS, () => {
        mkdirSync(join(root, DIST), { recursive: true })
        symlinkSync(join(outside, 'nowhere'), join(root, DIST, 'challenge.yaml'))
      }],
      ['the folder is a link', !NO_LINKS, () => {
        declarationOutside()
        symlinkSync(outside, join(root, DIST))
      }],
      ['challenge.yaml is a folder', true, () => { mkdirSync(join(root, DIST, 'challenge.yaml'), { recursive: true }) }],
      ['challenge.yaml may not be read', process.platform !== 'win32' && process.getuid?.() !== 0, () => {
        writeDeclaration(root, 'dist', 70)
        chmodSync(join(root, DIST, 'challenge.yaml'), 0o000)
      }],
      ['challenge.yaml is not YAML', true, () => { writeDeclaration(root, 'dist', '70\nx: [') }],
    ]
    for (const [name, possible, put] of leftOut) {
      it.skipIf(!possible)(`N47: left out and not reported when ${name}`, () => {
        writeDeclaration(root, 'first', 3)
        put()
        expect(collectChallengeNumbers(root).map((x) => x.slug)).toEqual(['first'])
        expect(failures(root)).toEqual([])
        expect(nextChallengeNumber(root)).toBe(4)
      })
    }

    it('N51: under another name, one that is not read is marked so, for a caller that must not say it has no number', () => {
      mkdirSync(join(root, 'platform/challenge/other/challenge.yaml'), { recursive: true })
      writeDeclaration(root, 'plain')
      expect(collectChallengeNumbers(root)).toEqual([
        { slug: 'other', value: undefined, isUnread: true, path: 'platform/challenge/other/challenge.yaml' },
        { slug: 'plain', value: undefined, path: 'platform/challenge/plain/challenge.yaml' },
      ])
    })

    it.skipIf(NO_LINKS)('N47: the same states under another name are read and reported as today', () => {
      const other = join(root, 'platform/challenge/other')
      mkdirSync(other, { recursive: true })
      symlinkSync(declarationOutside(), join(other, 'challenge.yaml'))
      expect(nextChallengeNumber(root)).toBe(71)
      writeDeclaration(root, 'broken', '5\nx: [')
      expect(failures(root)).toEqual(['broken (platform/challenge/broken/challenge.yaml) has no `number` in its declaration'])
    })

    it('the YAML library prints nothing of its own about it', () => {
      writeDeclaration(root, 'dist', '7\nx: !foo 1')
      const warn = vi.spyOn(process, 'emitWarning').mockImplementation(() => {})
      try {
        expect(nextChallengeNumber(root)).toBe(8)
        expect(warn).not.toHaveBeenCalled()
      } finally {
        warn.mockRestore()
      }
    })

    // In a process of its own with a limit of 10 s: one that opened the FIFO would wait, and end with status null.
    it.skipIf(process.platform === 'win32')('N47, N40: a FIFO as challenge.yaml, and behind a linked folder, is not opened', () => {
      writeDeclaration(root, 'first', 3)
      const generator = resolve(__dirname, '../../../scripts/generate-redirects.ts')
      const numbers = resolve(__dirname, '../../../scripts/challenge-numbers.ts')
      const node = (...args: string[]) => spawnSync(process.execPath, ['--experimental-strip-types', ...args], {
        encoding: 'utf8', timeout: 10_000, env: { ...process.env, NODE_NO_WARNINGS: '1' },
      })
      const check = (): void => {
        const next = node('--input-type=module', '-e', `import { nextChallengeNumber } from ${JSON.stringify(numbers)}; console.log(nextChallengeNumber(${JSON.stringify(root)}))`)
        expect([next.status, next.stdout]).toEqual([0, '4\n'])
        const generated = node(generator, '--root', root)
        expect([generated.status, generated.stderr.split(':').slice(0, 2).join(':')]).toEqual([1, 'redirects: challenge slug "dist" is refused'])
      }
      mkdirSync(join(root, 'platform/public'), { recursive: true })
      mkdirSync(join(root, 'platform/zh-TW'), { recursive: true })
      writeFileSync(join(root, 'platform/zh-TW/index.md'), '# Home\n')
      mkdirSync(join(root, DIST), { recursive: true })
      execFileSync('mkfifo', [join(root, DIST, 'challenge.yaml')])
      check()
      rmSync(join(root, DIST), { recursive: true })
      execFileSync('mkfifo', [join(outside, 'challenge.yaml')])
      symlinkSync(outside, join(root, DIST))
      check()
    }, 60_000)

    it('a retired dist is read as today', () => {
      writeRetired(root, 'dist', 9)
      expect(nextChallengeNumber(root)).toBe(10)
    })
  })

  it('S19: one entry per declaration file; briefs and an old-layout page are not entries', () => {
    writeDeclaration(root, 'alpha', 1)
    writeDeclaration(root, 'beta', 2)
    writeBrief(root, 'en', 'alpha')
    writeBrief(root, 'zh-TW', 'alpha')
    writeBrief(root, 'en', 'beta')
    // An old-layout page: the index.md beside where the declaration now lives.
    const old = join(root, 'platform', 'challenge', 'x')
    mkdirSync(old, { recursive: true })
    writeFileSync(join(old, 'index.md'), '---\ntitle: x\nnumber: 7\n---\n', 'utf-8')

    expect(collectChallengeNumbers(root)).toEqual([
      { slug: 'alpha', value: 1, path: 'platform/challenge/alpha/challenge.yaml' },
      { slug: 'beta', value: 2, path: 'platform/challenge/beta/challenge.yaml' },
    ])
  })

  it('S17: a brief\'s number beside the declaration\'s is ignored, and no result is labelled number-locales', () => {
    writeDeclaration(root, 's', 4)
    writeBrief(root, 'en', 's', 9)

    const entries = collectChallengeNumbers(root)
    expect(entries.map((e) => e.value)).toEqual([4])
    const results = checkChallengeNumbers(entries)
    expect(results.filter((r) => r.passed === false)).toEqual([])
    expect(results.map((r) => r.label)).not.toContain('number-locales')
  })

  it('does not require a translation to exist', () => {
    // An untranslated challenge is an expected state, not a numbering fault.
    writeDeclaration(root, 'untranslated', 7)
    writeBrief(root, 'en', 'untranslated')

    expect(failures(root)).toEqual([])
  })
})

describe('padChallengeNumber', () => {
  it.each([
    [1, '001'],
    [42, '042'],
    [700, '700'],
    [1234, '1234'],
  ])('writes %i as %s', (input, expected) => {
    // Three digits is the minimum width, not a maximum: a four-digit number
    // keeps its own width rather than being truncated into a wrong link.
    expect(padChallengeNumber(input)).toBe(expected)
  })
})

/** Write a retired challenge's declaration, `.archive/challenge/<slug>/challenge.yaml`. */
function writeRetiredDeclaration(root: string, slug: string, number: number): void {
  const dir = join(root, '.archive', 'challenge', slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'challenge.yaml'), `slug: ${slug}\nnumber: ${number}\n`, 'utf-8')
}

// S20 (D63): one greater than every number ever assigned. A retired number stays reserved
// whichever shape its folder has; a brief's number is not an assignment.
describe('nextChallengeNumber', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'challenge-next-number-'))
  })

  afterEach(() => {
    rmSync(root, { recursive: true, force: true })
  })

  it.each<[string, (r: string) => void, number]>([
    ['an empty tree', () => {}, 1],
    ['live declarations 1 and 5', (r) => { writeDeclaration(r, 'first', 1); writeDeclaration(r, 'second', 5) }, 6],
    ['live 2 and a retired challenge.yaml 9', (r) => { writeDeclaration(r, 'live', 2); writeRetiredDeclaration(r, 'r', 9) }, 10],
    ['live 2 and a retired legacy index.md 12', (r) => { writeDeclaration(r, 'live', 2); writeRetired(r, 'r', 12) }, 13],
    ['one retired folder holding challenge.yaml 3 and a legacy index.md 14', (r) => {
      writeRetiredDeclaration(r, 'r', 3)
      writeRetired(r, 'r', 14)
    }, 15],
    ['live 1 and a brief carrying number 50 (not counted)', (r) => { writeDeclaration(r, 'a', 1); writeBrief(r, 'en', 'a', 50) }, 2],
    ['live 2 and 6, retired challenge.yaml 11 as the largest (Y85)', (r) => {
      writeDeclaration(r, 'a', 2)
      writeDeclaration(r, 'b', 6)
      writeRetiredDeclaration(r, 'r', 11)
    }, 12],
  ])('%s', (_label, build, expected) => {
    build(root)
    expect(nextChallengeNumber(root)).toBe(expected)
  })
})

// S75, Y104: the one shared definition of a usable number: a safe integer, at least one.
describe('isChallengeNumber (S75, Y104)', () => {
  it.each([
    [1, true],
    [999, true],
    [1000, true],
    [Number.MAX_SAFE_INTEGER, true],
    [0, false],
    [-1, false],
    [1.5, false],
    ['1', false],
    [1e21, false],
    [2 ** 53, false],
  ])('%s is %s', (value, expected) => {
    expect(isChallengeNumber(value)).toBe(expected)
  })
})
