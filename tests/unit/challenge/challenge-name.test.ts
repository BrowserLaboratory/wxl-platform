import { describe, it, expect, afterEach } from 'vitest'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { RESERVED_NAMES, challengeNameFault, renameText, reservedNameText } from '../../../.vitepress/challenge/challengeName'
import { checkSourceLayout, classifySourcePath } from '../../../.vitepress/source-layout'
import { pageListFromDir } from '../../../.vitepress/pageList'

const roots: string[] = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function tree(files: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'wxl-name-'))
  roots.push(root)
  for (const file of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true })
    writeFileSync(join(root, file), '# page\n')
  }
  return root
}

describe('challengeNameFault (0012 D2)', () => {
  it('dist is reserved', () => {
    expect(challengeNameFault('dist')).toBe('reserved')
  })

  // N3, N4: the grammar comes first, so node_modules keeps today's message.
  it.each(['Dist', 'node_modules', '', '-a', 'a-', 'a b', 'dist\n', 'a\nb'])('%j is outside the grammar', (name) => {
    expect(challengeNameFault(name)).toBe('grammar')
  })

  it.each(['dist-1', 'a-dist', 'distx', 'build', 'out', 'logs', '7'])('%s is accepted', (name) => {
    expect(challengeNameFault(name)).toBeUndefined()
  })
})

describe('NM1 and NM3', () => {
  it('are the canonical strings', () => {
    expect(reservedNameText('dist')).toBe('"dist" is reserved: the site never builds a page from a folder with that name.')
    expect(renameText('dist')).toBe(
      ' Rename platform/challenge/dist/, every platform/<locale>/challenge/dist/ and tests/challenges/dist.spec.ts, if there is one, together, change the old name inside that spec, and keep the number: numbered short links keep pointing at the challenge, links that carry the old name do not.',
    )
  })
})

// N11: a second name in the constant reaches the name rule and all three walks.
describe('RESERVED_NAMES is the one source', () => {
  const FILES = [
    'en/index.md',
    'en/guide/out/old.md',
    // B31's own walk: a folder named like a locale inside a locale folder.
    'en/zh-TW/out/old.md',
  ]
  const names = RESERVED_NAMES as string[]
  const listed = (root: string): string => {
    try {
      checkSourceLayout(root, 'en')
      return ''
    } catch (e) {
      return (e as Error).message
    }
  }

  it('without it, `out` is an ordinary folder', () => {
    const root = tree(FILES)
    expect(challengeNameFault('out')).toBeUndefined()
    expect(classifySourcePath('en/guide/out/old.md', 'en')).toBe('locale-page')
    expect(pageListFromDir(root, 'en')).toContain('/guide/out/old')
    expect(listed(root)).toContain('"platform/en/zh-TW/out/old.md"')
  })

  it('with it, `out` is left out everywhere and refused by name', () => {
    const root = tree(FILES)
    names.push('out')
    try {
      expect(challengeNameFault('out')).toBe('reserved')
      expect(classifySourcePath('en/guide/out/old.md', 'en')).toBe('excluded')
      expect(pageListFromDir(root, 'en')).toEqual(['/'])
      // The folder holds no page any more, so it is reported by itself.
      expect(listed(root)).toContain('"platform/en/zh-TW/"')
      expect(listed(root)).not.toContain('old.md')
    } finally {
      names.pop()
    }
  })
})
