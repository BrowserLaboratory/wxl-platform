import { chmodSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { scanSourceFiles, scanSrcDirectory, matchesGlob, DEFAULT_EXCLUDES } from '../scripts/challenge-utils'
import { parseFsIgnore } from '../scripts/fsignore'
import { NO_LINKS } from './__helpers__/rangeGit'

describe('matchesGlob', () => {
  it('matches exact basename', () => {
    expect(matchesGlob('.DS_Store', '.DS_Store', false)).toBe(true)
    expect(matchesGlob('.DS_Store', 'other.txt', false)).toBe(false)
  })

  it('matches wildcard patterns against basename', () => {
    expect(matchesGlob('*.pyc', 'module.pyc', false)).toBe(true)
    expect(matchesGlob('*.pyc', 'module.py', false)).toBe(false)
    expect(matchesGlob('*.pyc', 'deep/module.pyc', false)).toBe(true)
  })

  it('trailing / only matches directories', () => {
    expect(matchesGlob('__pycache__/', '__pycache__', true)).toBe(true)
    expect(matchesGlob('__pycache__/', '__pycache__', false)).toBe(false)
  })

  it('pattern without / matches basename of nested paths', () => {
    expect(matchesGlob('*.swp', 'deep/nested/file.swp', false)).toBe(true)
    expect(matchesGlob('.DS_Store', 'subdir/.DS_Store', false)).toBe(true)
  })
})

describe('scanSrcDirectory', () => {
  let tmpDir: string

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'scan-test-'))
  })

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true })
  })

  it('scans flat directory and returns correct virtual paths', () => {
    writeFileSync(join(tmpDir, 'flag.txt'), 'flag{test}')
    writeFileSync(join(tmpDir, 'app.py'), 'print("hello")')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath).sort()

    expect(paths).toEqual(['/app.py', '/flag.txt'])
    // Check absolutePath is correct
    const flagResult = results.find(r => r.virtualPath === '/flag.txt')!
    expect(flagResult.absolutePath).toBe(join(tmpDir, 'flag.txt'))
  })

  it('scans nested directories and returns correct virtual paths', () => {
    mkdirSync(join(tmpDir, 'templates'), { recursive: true })
    mkdirSync(join(tmpDir, 'static', 'css'), { recursive: true })
    writeFileSync(join(tmpDir, 'app.py'), '')
    writeFileSync(join(tmpDir, 'templates', 'index.html'), '<html></html>')
    writeFileSync(join(tmpDir, 'static', 'css', 'style.css'), 'body {}')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath).sort()

    expect(paths).toEqual([
      '/app.py',
      '/static/css/style.css',
      '/templates/index.html',
    ])
  })

  it('excludes __pycache__/ directories and their contents', () => {
    mkdirSync(join(tmpDir, '__pycache__'), { recursive: true })
    writeFileSync(join(tmpDir, '__pycache__', 'module.cpython-311.pyc'), '')
    writeFileSync(join(tmpDir, 'app.py'), '')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath)

    expect(paths).toEqual(['/app.py'])
  })

  it('excludes *.pyc files', () => {
    writeFileSync(join(tmpDir, 'app.py'), '')
    writeFileSync(join(tmpDir, 'app.pyc'), '')
    writeFileSync(join(tmpDir, 'module.pyo'), '')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath)

    expect(paths).toEqual(['/app.py'])
  })

  it('excludes .DS_Store', () => {
    writeFileSync(join(tmpDir, '.DS_Store'), '')
    writeFileSync(join(tmpDir, 'app.py'), '')
    mkdirSync(join(tmpDir, 'sub'), { recursive: true })
    writeFileSync(join(tmpDir, 'sub', '.DS_Store'), '')
    writeFileSync(join(tmpDir, 'sub', 'file.txt'), '')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath).sort()

    expect(paths).toEqual(['/app.py', '/sub/file.txt'])
  })

  it('does not exclude regular files that do not match any pattern', () => {
    writeFileSync(join(tmpDir, 'main.py'), '')
    writeFileSync(join(tmpDir, 'config.json'), '')
    writeFileSync(join(tmpDir, 'flag.txt'), '')
    writeFileSync(join(tmpDir, 'requirements.txt'), '')

    const results = scanSrcDirectory(tmpDir)
    const paths = results.map(r => r.virtualPath).sort()

    expect(paths).toEqual(['/config.json', '/flag.txt', '/main.py', '/requirements.txt'])
  })

  it('works with external isExcluded function', () => {
    mkdirSync(join(tmpDir, 'secret'), { recursive: true })
    writeFileSync(join(tmpDir, 'app.py'), '')
    writeFileSync(join(tmpDir, 'notes.md'), '')
    writeFileSync(join(tmpDir, 'secret', 'key.pem'), '')

    const isExcluded = (relativePath: string, isDirectory: boolean) => {
      if (isDirectory && relativePath === 'secret') return true
      if (relativePath.endsWith('.md')) return true
      return false
    }

    const results = scanSrcDirectory(tmpDir, isExcluded)
    const paths = results.map(r => r.virtualPath)

    expect(paths).toEqual(['/app.py'])
  })

  it('returns empty array for empty directory', () => {
    const results = scanSrcDirectory(tmpDir)
    expect(results).toEqual([])
  })
})

// ─── 0012 D7, G7: the source files, by lstat ─────────────────────────────────

describe('scanSourceFiles', () => {
  let src: string
  let outside: string
  beforeEach(() => {
    src = mkdtempSync(join(tmpdir(), 'scan-source-'))
    outside = mkdtempSync(join(tmpdir(), 'scan-source-out-'))
    writeFileSync(join(src, 'app.py'), '')
    writeFileSync(join(outside, 'secret.txt'), '')
  })
  afterEach(() => {
    rmSync(src, { recursive: true, force: true })
    rmSync(outside, { recursive: true, force: true })
  })
  const folder = (...names: string[]): void => { for (const n of names) mkdirSync(join(src, n), { recursive: true }) }

  it.skipIf(NO_LINKS)('names a link to a file and does not list it as one', () => {
    symlinkSync(join(outside, 'secret.txt'), join(src, 'notes.txt'))
    expect(scanSourceFiles(src)).toEqual({ files: ['app.py'], links: ['notes.txt'] })
  })

  it.skipIf(NO_LINKS)('a link to a folder, to nothing, inside and outside, and one below a folder; none is entered', () => {
    folder('real/deep')
    writeFileSync(join(src, 'real/x.txt'), '')
    symlinkSync(outside, join(src, 'out'))
    symlinkSync('real', join(src, 'in'))
    symlinkSync('nowhere', join(src, 'dangling'))
    symlinkSync('../app.py', join(src, 'real/deep/up'))
    const { files, links } = scanSourceFiles(src)
    expect(files.sort()).toEqual(['app.py', 'real/x.txt'])
    expect(links.sort()).toEqual(['dangling', 'in', 'out', 'real/deep/up'])
  })

  // N44: a pattern for folders only looks at what the link points to.
  it.skipIf(NO_LINKS)('N44: links that the exclusions leave out', () => {
    folder('.venv/bin')
    symlinkSync(outside, join(src, 'venv'))
    symlinkSync(join(outside, 'secret.txt'), join(src, '.venv/bin/python'))
    symlinkSync(outside, join(src, 'mine'))
    symlinkSync(join(outside, 'secret.txt'), join(src, 'named.txt'))
    const isExcluded = (path: string, isDir: boolean): boolean => (path === 'mine' && isDir) || path === 'named.txt'
    expect(scanSourceFiles(src, isExcluded)).toEqual({ files: ['app.py'], links: [] })
  })

  it.skipIf(NO_LINKS)('a link called venv that points to a file, or to nothing, is not a folder', () => {
    symlinkSync(join(outside, 'secret.txt'), join(src, 'venv'))
    symlinkSync('nowhere', join(src, '__pycache__'))
    expect(scanSourceFiles(src).links.sort()).toEqual(['__pycache__', 'venv'])
  })

  it.skipIf(NO_LINKS)('N38: two links to the folder itself: named, at once', () => {
    symlinkSync('.', join(src, 'a'))
    symlinkSync('.', join(src, 'b'))
    const start = performance.now()
    expect(scanSourceFiles(src).links.sort()).toEqual(['a', 'b'])
    expect(performance.now() - start).toBeLessThan(10_000)
  })

  it.skipIf(process.platform === 'win32' || process.getuid?.() === 0)('a folder that cannot be listed gives nothing, as for keygen', () => {
    folder('closed')
    writeFileSync(join(src, 'closed/x'), '')
    chmodSync(join(src, 'closed'), 0o000)
    try {
      expect(scanSourceFiles(src)).toEqual({ files: ['app.py'], links: [] })
      expect(scanSrcDirectory(src).map((f) => f.virtualPath)).toEqual(['/app.py'])
    } finally {
      chmodSync(join(src, 'closed'), 0o755)
    }
  })

  // 0012 TQ19: a backslash separates folders on Windows alone; elsewhere it belongs to the name.
  it.skipIf(process.platform === 'win32')('a backslash in a name is kept, beside a file whose path has a slash there', () => {
    folder('data')
    for (const name of ['data\\in.txt', 'data/in.txt']) writeFileSync(join(src, name), `this is ${name}`)
    expect(scanSrcDirectory(src).map((f) => f.virtualPath).sort()).toEqual(['/app.py', '/data/in.txt', '/data\\in.txt'])
    expect(scanSourceFiles(src).files.sort()).toEqual(['app.py', 'data/in.txt', 'data\\in.txt'])
    // The path that is opened is the one of the name shown.
    for (const { virtualPath, absolutePath } of scanSrcDirectory(src).filter((f) => f.virtualPath !== '/app.py')) {
      expect(readFileSync(absolutePath, 'utf8')).toBe(`this is ${virtualPath.slice(1)}`)
    }
    const isExcluded = parseFsIgnore('data/in.txt\n')
    expect(scanSrcDirectory(src, isExcluded).map((f) => f.virtualPath).sort()).toEqual(['/app.py', '/data\\in.txt'])
    expect(scanSourceFiles(src, isExcluded).files.sort()).toEqual(['app.py', 'data\\in.txt'])
  })

  it('without a link it finds what keygen packs', () => {
    folder('templates/__pycache__', 'venv', 'data')
    for (const name of ['flag.txt', 'templates/a.html', 'templates/__pycache__/a.pyc', 'venv/x', 'data/.env', 'x.pyc', '.fsignore', '.DS_Store', 'data/skip.md']) {
      writeFileSync(join(src, name), '')
    }
    const isExcluded = (path: string): boolean => path.endsWith('.md')
    const packed = scanSrcDirectory(src, isExcluded).map((f) => f.virtualPath.slice(1)).sort()
    expect(packed).toEqual(['app.py', 'data/.env', 'flag.txt', 'templates/a.html'])
    const { files, links } = scanSourceFiles(src, isExcluded)
    expect([files.sort(), links]).toEqual([packed, []])
  })
})
