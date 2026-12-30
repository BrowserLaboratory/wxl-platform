// The look before a write, and the name challenge:retype takes (spec 0012, N52, N53; AC-26). A FIFO and the commands
// themselves are write-path-commands.test.ts's. CI runs this file on every system: what a machine cannot make is
// skipped by name, and on Windows a folder is linked by a junction, which needs no right.
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { challengeFolderNameFault, openedFileFault, writeFault } from '../../../scripts/challenge-utils'
import { NO_LINKS, NO_MODES, WINDOWS } from '../../__helpers__/rangeGit'

let base: string
let root: string
let outside: string
beforeEach(() => {
  base = mkdtempSync(join(realpathSync.native(tmpdir()), 'wxl-write-path-'))
  root = join(base, 'range')
  outside = join(base, 'outside')
  mkdirSync(root)
  mkdirSync(outside)
})
afterEach(() => { rmSync(base, { recursive: true, force: true }) })

const at = (path: string): string => join(root, ...path.split('/'))
const put = (path: string, text = 'x'): void => {
  mkdirSync(dirname(at(path)), { recursive: true })
  writeFileSync(at(path), text)
}
const linkFile = (path: string, target: string): void => {
  mkdirSync(dirname(at(path)), { recursive: true })
  symlinkSync(target, at(path))
}
/** A junction on Windows, where a link needs a right; elsewhere the third argument says nothing. */
const linkFolder = (path: string, target: string): void => {
  mkdirSync(dirname(at(path)), { recursive: true })
  symlinkSync(target, at(path), 'junction')
}

/** The texts of the committee's twenty-second resolution, written out here and not taken from the code. */
const WP1 = (path: string) => `${path} is a symbolic link, and this command does not write through it. Put the file or folder itself there, then run the command again.`
const WP2 = (path: string) => `${path} is a symbolic link, and this command does not write through it. Remove the link itself, not what it points to, then run the command again: the range's own tools make the file at this path.`
const WP3 = (path: string) => `${path} is not a folder, and this command needs a folder there. Move what is there somewhere else, put a folder in its place, then run the command again.`
const WP4 = (path: string) => `${path} is not a regular file, and the range's own tools keep a file at this path. Move what is there somewhere else, then run the command again.`
const WP5 = (path: string, code: string) => `${path} could not be checked: the system answered ${code}. This command did not write there. Put that right, then run the command again.`
const IR1 = (file: string) => `${file} is not, and does not lead to, a regular file. Put a regular file there.`

const MODULE = 'platform/public/challenge/x/runtime.wasm'
const SOURCE = 'platform/challenge/x/src/app.py'
const made = (path = MODULE): string | undefined => writeFault(root, path.split('/'))
const source = (path = SOURCE): string | undefined => writeFault(root, path.split('/'), 'src/app.py')

describe('N52, N53: a link', () => {
  it.skipIf(NO_LINKS)('at the file itself, to a file outside that is there', () => {
    writeFileSync(join(outside, 'f'), 'OUTSIDE')
    linkFile(MODULE, join(outside, 'f'))
    expect(made()).toBe(WP2(MODULE))
    linkFile(SOURCE, join(outside, 'f'))
    expect(source()).toBe(WP1(SOURCE))
    expect(readFileSync(join(outside, 'f'), 'utf8')).toBe('OUTSIDE')
  })

  it.skipIf(NO_LINKS)('at the file itself, wherever it leads', () => {
    put('inside')
    for (const target of [join(outside, 'not-there'), join(outside, 'no/folder/f'), at('inside'), 'runtime.wasm']) {
      linkFile(MODULE, target)
      expect(made()).toBe(WP2(MODULE))
      unlinkSync(at(MODULE))
      linkFile(SOURCE, target)
      expect(source()).toBe(WP1(SOURCE))
      unlinkSync(at(SOURCE))
    }
  })

  const FOLDERS = ['platform', 'platform/public', 'platform/public/challenge', 'platform/public/challenge/x']
  it.each(FOLDERS)('at the folder %s: named, whether or not what is below it is there', (folder) => {
    linkFolder(folder, outside)
    expect(made()).toBe(WP1(folder))
    mkdirSync(join(outside, MODULE.slice(folder.length + 1), '..'), { recursive: true })
    expect(made()).toBe(WP1(folder))
    writeFileSync(join(outside, MODULE.slice(folder.length + 1)), 'x')
    expect(made()).toBe(WP1(folder))
  })
  it('at a folder, to nothing', () => {
    linkFolder('platform/public', join(outside, 'gone'))
    expect(made()).toBe(WP1('platform/public'))
  })
  it("above the challenge's own file, src included", () => {
    linkFolder('platform/challenge/x/src', outside)
    expect(source()).toBe(WP1('platform/challenge/x/src'))
  })
  it('two of them on the way: the outer one', () => {
    linkFolder('platform/public', outside)
    mkdirSync(join(outside, 'challenge'))
    symlinkSync(outside, join(outside, 'challenge/x'), 'junction')
    expect(made()).toBe(WP1('platform/public'))
  })
})

describe("N52: the range's own root", () => {
  it('is a link, or below one: not looked at', () => {
    put(MODULE)
    symlinkSync(root, join(base, 'linked'), 'junction')
    expect(writeFault(join(base, 'linked'), MODULE.split('/'))).toBeUndefined()
    symlinkSync(base, join(base, 'up'), 'junction')
    expect(writeFault(join(base, 'up/range'), MODULE.split('/'))).toBeUndefined()
    expect(writeFault(join(base, 'up/linked'), MODULE.split('/'))).toBeUndefined()
  })
})

describe('N52, ADR-0011: the other states', () => {
  it('nothing there, only folders, and a regular file: it may be written', () => {
    expect(made()).toBeUndefined()
    mkdirSync(at('platform/public'), { recursive: true })
    expect(made()).toBeUndefined()
    put(MODULE)
    put(SOURCE)
    expect([made(), source()]).toEqual([undefined, undefined])
    chmodSync(at(MODULE), 0o444)
    try {
      expect(made()).toBeUndefined()
    } finally {
      chmodSync(at(MODULE), 0o644)
    }
  })
  it('a folder in the place of a file', () => {
    mkdirSync(at(MODULE), { recursive: true })
    expect(made()).toBe(WP4(MODULE))
    mkdirSync(at(SOURCE), { recursive: true })
    expect(source()).toBe(IR1('src/app.py'))
  })
  it('a file in the place of a folder, whatever would be below it', () => {
    put('platform/public')
    expect([made(), made('platform/public/challenge')]).toEqual([WP3('platform/public'), WP3('platform/public')])
    put('platform/challenge/x')
    expect(source()).toBe(WP3('platform/challenge/x'))
  })
  it.skipIf(NO_MODES)('a folder that may not be looked into: the step that failed, and not "nothing is there"', () => {
    put(MODULE)
    chmodSync(at('platform/public'), 0o000)
    try {
      expect([made(), source('platform/public/x')]).toEqual([WP5('platform/public/challenge', 'EACCES'), WP5('platform/public/x', 'EACCES')])
    } finally {
      chmodSync(at('platform/public'), 0o755)
    }
  })
  it.skipIf(WINDOWS)('a name with control characters is printed in plain form, quotes and backslashes as they are', () => {
    linkFolder('platform/public/challenge/a\n\u001b"b\\c', outside)
    expect(writeFault(root, ['platform', 'public', 'challenge', 'a\n\u001b"b\\c', 'runtime.wasm'])).toBe(WP1('platform/public/challenge/a\\n\\u001b"b\\c'))
    // Every text that names a path or a code, with a character the set gained later (0012 E8).
    const [name, shown] = ['a\u202e\u2028', 'a\\u202e\\u2028']
    writeFileSync(join(root, name), '')
    expect(writeFault(root, [name, 'x'])).toBe(WP3(shown))
    mkdirSync(join(root, 'd', name), { recursive: true })
    expect(openedFileFault(join(root, 'd', name), `d/${name}`)).toBe(`d/${shown} is not, and does not lead to, a regular file. Put a regular file there.`)
    symlinkSync(name, join(root, 'd/loop'))
    symlinkSync('self', join(root, 'self'))
    expect(openedFileFault(join(root, 'self'), name)).toBe(`${shown} could not be checked: the system answered ELOOP. It was not read. Put that right, then run the command again.`)
  })
})

describe('N53: the name challenge:retype takes, the same on every system', () => {
  const WP6 = (quoted: string) => `${quoted} is not the name of a challenge folder. Give the folder's name alone, as it stands in platform/challenge/, with nothing before or after it.`
  it.each([
    ['../../../outside', '"../../../outside"'],
    ['..', '".."'],
    ['.', '"."'],
    ['', '""'],
    ['a/b', '"a/b"'],
    ['a/../x', '"a/../x"'],
    ['/x', '"/x"'],
    ['x/', '"x/"'],
    ['a\\b', '"a\\\\b"'],
    ['..\\x', '"..\\\\x"'],
    ['x\\', '"x\\\\"'],
    ['C:foo', '"C:foo"'],
    ['c:', '"c:"'],
    ['C:\\x', '"C:\\\\x"'],
    ['x\0y', '"x\\u0000y"'],
  ])('%j is refused', (name, quoted) => {
    expect(challengeFolderNameFault(name)).toBe(WP6(quoted))
  })
  it.each(['x', 'dist', 'door-is-open', 'My_Chall', 'ab:c', '...', '..x'])('%j is one', (name) => {
    expect(challengeFolderNameFault(name)).toBeUndefined()
  })
})
