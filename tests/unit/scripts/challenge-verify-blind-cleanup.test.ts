import { chmodSync, mkdtempSync, mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { NO_MODES, WINDOWS } from '../../__helpers__/rangeGit'
import { verifyBlind } from '../../../scripts/challenge-verify-blind'

const INDEX = [
  '---',
  'title: Door Is Open',
  '---',
  '',
  '# Door Is Open',
  '',
  'IDOR challenge body.',
  '',
].join('\n')

const CANONICAL_FLAG = 'FLAG{door-is-open_abcd1234}'

describe('verifyBlind cleanup (task 5.8)', () => {
  let projectRoot: string
  let workDirRoot: string

  beforeEach(() => {
    projectRoot = mkdtempSync(join(tmpdir(), 'cvb-cleanup-'))
    workDirRoot = mkdtempSync(join(tmpdir(), 'cvb-work-'))
    const slugDir = join(projectRoot, 'platform', 'challenge', 'door-is-open')
    mkdirSync(join(slugDir, 'src'), { recursive: true })
    mkdirSync(join(projectRoot, 'platform', 'zh-TW', 'challenge', 'door-is-open'), { recursive: true })
    writeFileSync(join(projectRoot, 'platform', 'zh-TW', 'challenge', 'door-is-open', 'index.md'), INDEX)
    writeFileSync(join(slugDir, 'challenge.yaml'), 'backend: flask\napp: app.py\n')
    writeFileSync(join(slugDir, 'src', 'flag.txt'), CANONICAL_FLAG)
  })

  afterEach(() => {
    rmSync(projectRoot, { recursive: true, force: true })
    rmSync(workDirRoot, { recursive: true, force: true })
  })

  it('removes the ephemeral workDir at the end of a passing run', async () => {
    const result = await verifyBlind({
      slug: 'door-is-open',
      projectRoot,
      runtime: 'claude',
      preflight: async () => true,
      workDirRoot,
      spawn: () => ({ status: 0, stdout: `FINAL_FLAG=${CANONICAL_FLAG}\n`, stderr: '' }),
    })
    expect(result.exitCode).toBe(0)
    expect(existsSync(workDirRoot)).toBe(false)
  })

  it('removes the ephemeral workDir even when the run fails', async () => {
    const result = await verifyBlind({
      slug: 'door-is-open',
      projectRoot,
      runtime: 'claude',
      preflight: async () => true,
      workDirRoot,
      spawn: () => ({ status: 0, stdout: 'FINAL_FLAG=FLAG{wrong}\n', stderr: '' }),
    })
    expect(result.exitCode).toBe(1)
    expect(existsSync(workDirRoot)).toBe(false)
  })

  it('removes the ephemeral workDir even when the run is inconclusive', async () => {
    const result = await verifyBlind({
      slug: 'door-is-open',
      projectRoot,
      runtime: 'claude',
      preflight: async () => true,
      workDirRoot,
      spawn: () => ({ status: 0, stdout: 'no flag\n', stderr: '' }),
    })
    expect(result.exitCode).toBe(2)
    expect(existsSync(workDirRoot)).toBe(false)
  })

  /** A run whose folder has a name with a direction mark, and what it wrote to stderr. */
  async function said(before: (dir: string) => void): Promise<{ dir: string; text: string }> {
    const dir = join(workDirRoot, 'a\u202e"b')
    const written: string[] = []
    const spy = vi.spyOn(process.stderr, 'write').mockImplementation((text) => { written.push(String(text)); return true })
    try {
      await verifyBlind({
        slug: 'door-is-open', projectRoot, runtime: 'claude', preflight: async () => true, workDirRoot: dir,
        spawn: () => { before(dir); return { status: 0, stdout: 'no flag\n', stderr: '' } },
      })
    } finally {
      spy.mockRestore()
    }
    return { dir: `${workDirRoot}/a\\u202e"b`, text: written.join('') }
  }

  it.skipIf(WINDOWS)('0012 X12: the folder that is kept, in plain form', async () => {
    vi.stubEnv('WXL_VERIFY_KEEP_ARTEFACTS', '1')
    try {
      const { dir, text } = await said(() => {})
      expect(text).toBe(`debug: WXL_VERIFY_KEEP_ARTEFACTS=1 — leaving ${dir} in place\n`)
    } finally { vi.unstubAllEnvs() }
  })

  it.skipIf(NO_MODES)('0012 X12: the folder that cannot be removed, and the system’s message', async () => {
    let locked = ''
    try {
      const { dir, text } = await said((made) => { mkdirSync(join(made, 'x')); writeFileSync(join(made, 'x/y'), ''); locked = join(made, 'x'); chmodSync(locked, 0o555) })
      expect(text.startsWith(`warning: failed to remove ${dir}: `)).toBe(true)
      expect(text.split(dir).length).toBeGreaterThan(2) // the system's message names it again
      expect(text).not.toContain('\u202e')
    } finally { chmodSync(locked, 0o755) }
  })
})
