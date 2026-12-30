// The one rule on a declaration's `app` and `flag` (spec 0012, N49; AC-24). A FIFO is source-ref-commands.test.ts's. CI's Windows job runs this file too:
// a state that a machine cannot make is skipped by name, and what a file system tells apart is asked of it.
import { chmodSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { sourceRef } from '../../../scripts/challenge-utils'
import { KEEPS_FORMS, NO_LINKS, NO_MODES, WINDOWS } from '../../__helpers__/rangeGit'

let base: string
let src: string
beforeEach(() => {
  base = mkdtempSync(join(realpathSync.native(tmpdir()), 'wxl-source-ref-'))
  src = join(base, 'x/src')
  mkdirSync(src, { recursive: true })
})
afterEach(() => { rmSync(base, { recursive: true, force: true }) })

const put = (...names: string[]): void => {
  for (const name of names) {
    mkdirSync(dirname(join(src, name)), { recursive: true })
    writeFileSync(join(src, name), 'x')
  }
}
/** The texts of the committee's twentieth resolution, written out here and not taken from the code. */
const INSIDE = "Name a file inside the challenge's own src/ folder, by its path from there, such as"
const refusal = (ref: string, key: 'app' | 'flag' = 'app', isDefault = false): string => {
  const found = sourceRef(src, key, ref, isDefault)
  return found.state === 'refused' ? found.reason : `(${found.state})`
}

describe('N49: what the string alone says', () => {
  const AF1 = (v: string, k: string, e: string) => `${k} in challenge.yaml is an absolute path or begins with a drive letter: ${v}. ${INSIDE} ${e}.`
  const AF2 = (v: string, k: string, e: string) => `${k} in challenge.yaml leads out of src/: ${v}. ${INSIDE} ${e}.`
  const AF3 = (v: string, k: string, e: string) => `${k} in challenge.yaml does not end with a file name: ${v}. ${INSIDE} ${e}.`
  const AF4 = (v: string, k: string) => `${k} in challenge.yaml holds a backslash: ${v}. Write / between folders; a file or folder whose own name holds a backslash has to be renamed.`
  const cases: Array<[string, typeof AF1, string]> = [
    ['../../../x.py', AF2, '"../../../x.py"'],
    ['..', AF2, '".."'],
    ['../src/app.py', AF2, '"../src/app.py"'],
    ['../src-old/app.py', AF2, '"../src-old/app.py"'],
    ['sub/../../x.py', AF2, '"sub/../../x.py"'],
    ['../a\n\u001b.py', AF2, '"../a\\n\\u001b.py"'],
    ['../a\u202e\u2028\u009b.py', AF2, '"../a\\u202e\\u2028\\u009b.py"'],
    ['/x.py', AF1, '"/x.py"'],
    ['C:/x.py', AF1, '"C:/x.py"'],
    ['C:\\x.py', AF1, '"C:\\\\x.py"'],
    ['C:foo', AF1, '"C:foo"'],
    ['D:foo', AF1, '"D:foo"'],
    ['d:foo', AF1, '"d:foo"'],
    ['//h/s/x.py', AF1, '"//h/s/x.py"'],
    ['\\\\h\\s\\x.py', AF1, '"\\\\\\\\h\\\\s\\\\x.py"'],
    ['\\x.py', AF4, '"\\\\x.py"'],
    ['..\\x.py', AF4, '"..\\\\x.py"'],
    ['sub\\app.py', AF4, '"sub\\\\app.py"'],
    ['sub\\', AF4, '"sub\\\\"'],
    ['', AF3, '""'],
    ['.', AF3, '"."'],
    ['sub/..', AF3, '"sub/.."'],
    ['app.py/', AF3, '"app.py/"'],
    ['flag.txt/', AF3, '"flag.txt/"'],
    ['sub/', AF3, '"sub/"'],
    ['../', AF3, '"../"'],
  ]
  it.each(cases)('%j', (ref, text, quoted) => {
    // The files are there, so that nothing but the string can be the reason.
    put('app.py', 'flag.txt', 'sub/app.py')
    mkdirSync(join(base, 'x/src-old'))
    for (const path of ['x.py', 'x/x.py', 'x/src-old/app.py']) writeFileSync(join(base, path), 'x')
    expect(refusal(ref)).toBe(text(quoted, 'app', 'app.py'))
    expect(refusal(ref, 'flag')).toBe(text(quoted, 'flag', 'flag.txt'))
  })

  it('an absolute path into its own src/ is refused all the same', () => {
    put('app.py')
    expect(refusal(join(src, 'app.py'))).toContain('is an absolute path or begins with a drive letter: ')
  })

  it.each([['./app.py', 'app.py'], ['sub/../app.py', 'app.py'], ['sub//a.py', 'sub/a.py'], ['..foo.py', '..foo.py'], ['...x/a.py', '...x/a.py'], ['app.py', 'app.py']])(
    '%j is accepted, as %j',
    (ref, name) => {
      put('app.py', 'sub/a.py', '..foo.py', '...x/a.py')
      expect(sourceRef(src, 'app', ref)).toEqual({ state: 'file', name, path: join(src, name) })
    },
  )

  it('a value with NUL is not there, and nothing is thrown', () => {
    put('app.py')
    // Also one whose NUL simplifying takes away, and one that would be absolute.
    for (const ref of ['a\0b', 'app.py\0', 'sub\0/a.py', 'x\0y/../app.py', '/a\0', 'a\0\\b']) expect(sourceRef(src, 'app', ref)).toEqual({ state: 'absent' })
  })
})

const link = (target: string, name: string, type?: 'dir'): void => {
  mkdirSync(dirname(join(src, name)), { recursive: true })
  symlinkSync(target, join(src, name), type)
}
const AF5 = (path: string, begin = 'app in challenge.yaml') => `${begin} goes through a symbolic link: ${path}. Put the file or folder itself there.`
const AF6 = (path: string, begin = 'app in challenge.yaml', example = 'app.py') =>
  `${begin} names ${path}, which is not a regular file. Name a regular file inside the challenge's own src/ folder, by its path from there, such as ${example}.`
const AF8 = (path: string, code: string, begin = 'app in challenge.yaml') =>
  `${begin} could not be checked: the system answered ${code} for ${path}. It was not read. Put that right, then run the command again.`
/** How a sentence begins when the value is not in the declaration (G11). */
const DEFAULT = 'flag, which defaults to "flag.txt" when omitted from challenge.yaml,'

describe('N49: what stands on the disk', () => {
  it.skipIf(NO_LINKS)('a link anywhere on the way: the first one is named', () => {
    writeFileSync(join(base, 'outside.py'), 'x')
    mkdirSync(join(base, 'outside'))
    writeFileSync(join(base, 'outside/app.py'), 'x')
    put('real.py')
    link(join(base, 'outside.py'), 'app.py')
    expect(sourceRef(src, 'app', 'app.py')).toEqual({ state: 'refused', reason: AF5('src/app.py'), link: 'src/app.py' })
    link('real.py', 'inside.py')
    expect(refusal('inside.py')).toBe(AF5('src/inside.py'))
    link('nowhere', 'dangling.py')
    expect(refusal('dangling.py')).toBe(AF5('src/dangling.py'))
    link(join(base, 'outside'), 'sub', 'dir')
    expect(refusal('sub/app.py')).toBe(AF5('src/sub'))
    expect(refusal('sub/none.py')).toBe(AF5('src/sub'))
    link(join(base, 'outside'), 'deep/er', 'dir')
    expect(refusal('deep/er/app.py')).toBe(AF5('src/deep/er'))
  })

  it.skipIf(NO_LINKS)('src itself a link', () => {
    put('app.py')
    symlinkSync(src, join(base, 'linked'), 'dir')
    expect(sourceRef(join(base, 'linked'), 'app', 'app.py')).toEqual({ state: 'refused', reason: AF5('src'), link: 'src' })
  })

  it.skipIf(NO_LINKS)('a value that was omitted begins the sentence in its own way', () => {
    link('nowhere', 'flag.txt')
    expect(refusal('flag.txt', 'flag', true)).toBe(AF5('src/flag.txt', DEFAULT))
    unlinkSync(join(src, 'flag.txt'))
    mkdirSync(join(src, 'flag.txt'))
    expect(refusal('flag.txt', 'flag', true)).toBe(AF6('src/flag.txt', DEFAULT, 'flag.txt'))
  })

  it('a folder is no regular file; the app is not told to replace it', () => {
    put('sub/app.py')
    expect(refusal('sub')).toBe(AF6('src/sub'))
    expect(refusal('sub', 'flag')).toBe(AF6('src/sub', 'flag in challenge.yaml', 'flag.txt'))
  })

  it('what is not there: no such name, a step through a file, no src, src a file', () => {
    put('app.py')
    for (const ref of ['none.py', 'none/app.py', 'app.py/x']) expect(sourceRef(src, 'app', ref)).toEqual({ state: 'absent' })
    expect(sourceRef(join(base, 'none/src'), 'app', 'app.py')).toEqual({ state: 'absent' })
    expect(sourceRef(join(src, 'app.py'), 'app', 'app.py')).toEqual({ state: 'absent' })
    expect(sourceRef(join(src, 'app.py/src'), 'app', 'app.py')).toEqual({ state: 'absent' })
  })

  it.skipIf(NO_MODES).each([0o000, 0o311, 0o644])('a folder of mode %o: what cannot be checked is not "not there"', (mode) => {
    put('flag.txt', 'closed/app.py')
    chmodSync(join(src, 'closed'), mode)
    try {
      expect(refusal('closed/app.py')).toBe(AF8(mode === 0o644 ? 'src/closed/app.py' : 'src/closed', 'EACCES'))
    } finally {
      chmodSync(join(src, 'closed'), 0o755)
    }
    chmodSync(src, mode)
    try {
      expect(refusal('flag.txt', 'flag', true)).toBe(AF8(mode === 0o644 ? 'src/flag.txt' : 'src', 'EACCES', DEFAULT))
    } finally {
      chmodSync(src, 0o755)
    }
  })

  it.skipIf(WINDOWS)('a name with a control character is printed in plain form', () => {
    mkdirSync(join(src, 'a\n\u001b.py'))
    expect(refusal('a\n\u001b.py')).toBe(AF6('src/a\\n\\u001b.py'))
    // Both spellings of AF7 are quoted, each once.
    writeFileSync(join(src, 'B\u202e.py'), '')
    expect(refusal('b\u202e.py')).toContain('is "b\\u202e.py", but the file in src/ is named "B\\u202e.py": ')
  })
})

// ─── One file, one spelling (TQ18) ───────────────────────────────────────────

const NFC = 'caf\u00e9.py'
const NFD = 'cafe\u0301.py'
/** What this file system takes for one name, asked of a probe and not of the system's name. */
const sameFile = ((): { cases: boolean; forms: boolean } => {
  const dir = mkdtempSync(join(realpathSync.native(tmpdir()), 'wxl-probe-'))
  try {
    for (const name of ['app.py', NFD]) writeFileSync(join(dir, name), '')
    return { cases: existsSync(join(dir, 'APP.py')), forms: existsSync(join(dir, NFC)) }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})()

const AF7 = (ref: string, disk: string) =>
  `app in challenge.yaml is "${ref}", but the file in src/ is named "${disk}": upper and lower case differ, and on some systems those are two names. Write "${disk}" in challenge.yaml.`

describe('N49: the spelling of the disk', () => {
  it('another letter case is refused with the name on the disk, on every file system', () => {
    put('app.py', 'Sub/a.py')
    expect(refusal('App.py')).toBe(AF7('App.py', 'app.py'))
    expect(refusal('./App.py')).toBe(AF7('./App.py', 'app.py'))
    expect(refusal('SUB/a.py')).toBe(AF7('SUB/a.py', 'Sub/a.py'))
    expect(refusal('sub/A.py')).toBe(AF7('sub/A.py', 'Sub/a.py'))
    expect(refusal('SUB/none.py')).toBe('(absent)')
  })

  it('an omitted flag whose file is Flag.txt', () => {
    put('Flag.txt')
    expect(refusal('flag.txt', 'flag', true)).toBe(
      'flag, which defaults to "flag.txt" when omitted from challenge.yaml, is "flag.txt", but the file in src/ is named "Flag.txt": upper and lower case differ, and on some systems those are two names. Name the file "flag.txt", or write "Flag.txt" as flag in challenge.yaml.',
    )
  })

  it('what is no regular file is that first, whatever its letter case', () => {
    mkdirSync(join(src, 'app.py'))
    expect(refusal('App.py')).toBe(AF6('src/app.py'))
  })

  it.skipIf(NO_LINKS)('so is a link', () => {
    link('nowhere', 'app.py')
    expect(refusal('App.py')).toBe(AF5('src/app.py'))
  })

  it.skipIf(sameFile.cases)('two files that differ in letter case: the same name wins, and there is no guess', () => {
    put('App.py', 'app.py')
    for (const name of ['App.py', 'app.py']) expect(sourceRef(src, 'app', name)).toEqual({ state: 'file', name, path: join(src, name) })
    expect(refusal('APP.py')).toBe('(absent)')
  })

  it.skipIf(!KEEPS_FORMS).each([['NFC', 'NFD', NFC, NFD], ['NFD', 'NFC', NFD, NFC]])('declared in %s, on the disk in %s: accepted, under the name of the disk', (_a, _b, declared, disk) => {
    put(disk, `${disk}.d/a.py`)
    expect(sourceRef(src, 'app', declared)).toEqual({ state: 'file', name: disk, path: join(src, disk) })
    expect(sourceRef(src, 'app', `${declared}.d/a.py`)).toEqual({ state: 'file', name: `${disk}.d/a.py`, path: join(src, `${disk}.d/a.py`) })
  })

  it.skipIf(sameFile.cases)('the other form is taken before another letter case', () => {
    put(NFD, 'Caf\u00e9.py')
    expect(sourceRef(src, 'app', NFC)).toEqual({ state: 'file', name: NFD, path: join(src, NFD) })
  })

  it.skipIf(!KEEPS_FORMS || NO_LINKS)('a link found under the other form is a link', () => {
    writeFileSync(join(base, 'outside.py'), 'x')
    mkdirSync(join(base, 'outside'))
    link(join(base, 'outside.py'), NFD)
    expect(sourceRef(src, 'app', NFC)).toEqual({ state: 'refused', reason: AF5(`src/${NFD}`), link: `src/${NFD}` })
    link(join(base, 'outside'), `${NFD}.d`, 'dir')
    expect(refusal(`${NFC}.d/a.py`)).toBe(AF5(`src/${NFD}.d`))
  })

  it.skipIf(!KEEPS_FORMS)('letter case and form together are letter case', () => {
    put(NFD)
    expect(refusal('Caf\u00e9.py')).toBe(AF7('Caf\u00e9.py', NFD))
  })

  it.skipIf(sameFile.forms)('both forms on one disk: the same name wins', () => {
    put(NFC, NFD)
    for (const name of [NFC, NFD]) expect(sourceRef(src, 'app', name)).toEqual({ state: 'file', name, path: join(src, name) })
    expect(refusal('Caf\u00e9.py')).toBe('(absent)')
  })

  // Expected the same everywhere; a file system that takes them for one name is what a rule by `lstat` would fail on.
  it('what only the file system takes for the same name is not there', () => {
    put('stra\u00dfe.py', 'app.py')
    for (const ref of ['STRASSE.py', 'app.py::$DATA', 'app.py.', 'app.py ']) expect(sourceRef(src, 'app', ref), ref).toEqual({ state: 'absent' })
  })

  it.runIf(WINDOWS)('Windows: the short name of a long one is not there', (context) => {
    put('a-rather-long-name.python')
    if (!existsSync(join(src, 'A-RATH~1.PYT'))) context.skip('this volume makes no short names')
    expect(refusal('A-RATH~1.PYT')).toBe('(absent)')
  })
})
