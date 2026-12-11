// T-0081 criterion 3 (B = LB and T = NT unless stated): a mismatch found in B's own briefs is not
// reported.

import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LB, NT, BASE_COMMIT, recordFor, withMoveRun } from './helpers/move-fixtures.mjs'
import { planLayoutMove } from '../src/layout-move.mjs'

const SX = fileURLToPath(new URL('./fixtures/layout-move/selected-excerpts/', import.meta.url))

// U-§4 (traceability.md:1446, :1573): one UP-A16 line, typed from the spec.
const a16 = (path, key) =>
  `R3: UP-A16: a translation brief's declaration differed from the English brief's; challenge.yaml holds the English brief's value, or no value where the English brief had none. ${JSON.stringify(path)} ${JSON.stringify(key)}`
const r3 = (result) => result.stdoutLines.filter((l) => l.startsWith('R3:'))
const read = (fixture, path) => readFile(join(fixture.root, ...path.split('/')), 'utf8')
const ZH_S1 = 'platform/zh-TW/challenge/s1/index.md'
const EN_S1 = 'platform/challenge/s1/index.md'

describe("U49: B's own mismatch is not reported", () => {
  it("U2's shape with B's zh-TW brief declaring tags: [ z ] -> no UP-A16 line", async () => {
    const zhBrief =
      '---\ntitle: 甲\nlayout: challenge\nnumber: 1\nbackend: flask\ntags: [ z ]\n---\n' + '\n# 甲\n\n內文 1\n內文 2\n內文 3\n'
    const base = { ...LB, 'platform/zh-TW/challenge/s1/index.md': zhBrief }
    // Guard: B really holds a mismatch, so the absence below is not vacuous.
    const files = Object.entries(base).map(([path, text]) => ({ path, bytes: Buffer.from(text, 'utf8'), mode: 0o100644 }))
    const plan = planLayoutMove({ files })
    expect(plan.failures).toBeUndefined()
    expect(plan.mismatches).toEqual([
      { brief: 'platform/zh-TW/challenge/s1/index.md', key: 'tags', enValue: ['a', 'b'], value: ['z'] },
    ])

    await withMoveRun({ range: NT, base, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(result.stdout + result.stderr).not.toContain('UP-A16')
      expect(result.stdoutLines.filter((l) => l.startsWith('R3:'))).toEqual([])
      expect(result.stdoutLines.filter((l) => l.startsWith('R6:'))).toEqual(['R6: moved to the locale-folder layout: 0 paths'])
    })
  })
})

describe('U41, U40: the teacher changed a declaration, or did not', () => {
  it('U41: LR with the English brief\'s tags: [ a, c ] -> one UP-A16 line (zh-TW brief, "tags"); challenge.yaml holds the English line', async () => {
    const range = { ...LB, [EN_S1]: LB[EN_S1].replace('tags: [ a, b ]', 'tags: [ a, c ]') }
    expect(range[EN_S1]).not.toBe(LB[EN_S1])
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(r3(result)).toEqual([a16(ZH_S1, 'tags')])
      expect(await read(fixture, 'platform/challenge/s1/challenge.yaml')).toBe('number: 1\nbackend: flask\ntags: [ a, c ]\n')
      expect(await read(fixture, ZH_S1)).toBe(NT[ZH_S1])
    })
  })

  it('U40: LR (equal declarations) -> no R3 line holds UP-A16', async () => {
    await withMoveRun({ range: LB, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(r3(result)).toEqual([])
    })
  })
})

describe('U42, U46: a key on one side only; the teacher\'s own challenge', () => {
  it('U42: hint: x only in the English brief, flag: y only in the zh-TW brief -> two UP-A16 lines, "flag" then "hint"; the zh-TW-only value is dropped', async () => {
    const range = {
      ...LB,
      [EN_S1]: LB[EN_S1].replace('tags: [ a, b ]\n', 'tags: [ a, b ]\nhint: x\n'),
      [ZH_S1]: LB[ZH_S1].replace('tags: [ a, b ]\n', 'tags: [ a, b ]\nflag: y\n'),
    }
    expect(range[EN_S1]).not.toBe(LB[EN_S1])
    expect(range[ZH_S1]).not.toBe(LB[ZH_S1])
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(r3(result)).toEqual([a16(ZH_S1, 'flag'), a16(ZH_S1, 'hint')])
      const yaml = await read(fixture, 'platform/challenge/s1/challenge.yaml')
      expect(yaml).toBe('number: 1\nbackend: flask\ntags: [ a, b ]\nhint: x\n')
      expect(yaml.split('\n').filter((l) => l.startsWith('flag'))).toEqual([])
      expect(await read(fixture, ZH_S1)).toBe(NT[ZH_S1])
    })
  })

  it('U46: slug mine (absent from B and T), en tags [ x ], zh-TW tags [ y ] -> one UP-A16 line', async () => {
    const mine = (tags, title) => `---\ntitle: ${title}\nlayout: challenge\nnumber: 9\ntags: [ ${tags} ]\n---\n\n# ${title}\n`
    const range = {
      ...LB,
      'platform/challenge/mine/index.md': mine('x', 'Mine'),
      'platform/zh-TW/challenge/mine/index.md': mine('y', 'Mine'),
    }
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(r3(result)).toEqual([a16('platform/zh-TW/challenge/mine/index.md', 'tags')])
      expect(await read(fixture, 'platform/challenge/mine/challenge.yaml')).toBe('number: 9\ntags: [ x ]\n')
    })
  })
})

// U43-U45: upstream's own selected-excerpts brief pair (v3.1.1) carries a mismatch of its own.
const SX_EN = 'platform/challenge/selected-excerpts/index.md'
const SX_ZH = 'platform/zh-TW/challenge/selected-excerpts/index.md'
const SX_EN_TEXT = readFileSync(join(SX, 'en-index.md'), 'utf8')
const SX_ZH_TEXT = readFileSync(join(SX, 'zh-TW-index.md'), 'utf8')
const SX_EN_LIST =
  '[ /workspace.py, /revisions.py, /course_pack.py, /templates/base.html, /templates/workbench.html, /templates/article.html, /templates/preview.html, /templates/course-pack.html, /templates/missing.html, /static/app.css ]'
const SX_ZH_LIST =
  '[ /templates/base.html, /templates/workbench.html, /templates/article.html, /templates/preview.html, /templates/course-pack.html, /templates/missing.html, /static/app.css ]'
const SX_EN_PATHS = [
  '/workspace.py',
  '/revisions.py',
  '/course_pack.py',
  '/templates/base.html',
  '/templates/workbench.html',
  '/templates/article.html',
  '/templates/preview.html',
  '/templates/course-pack.html',
  '/templates/missing.html',
  '/static/app.css',
]
const SX_ZH_PATHS = [
  '/templates/base.html',
  '/templates/workbench.html',
  '/templates/article.html',
  '/templates/preview.html',
  '/templates/course-pack.html',
  '/templates/missing.html',
  '/static/app.css',
]

const toFiles = (tree) => Object.entries(tree).map(([path, text]) => ({ path, bytes: Buffer.from(text, 'utf8'), mode: 0o100644 }))

// "T = their transform": the base tree with `planLayoutMove(base)`'s ops applied (sources removed,
// then every destination written).
function transformed(tree) {
  const plan = planLayoutMove({ files: toFiles(tree) })
  expect(plan.failures).toBeUndefined()
  const out = { ...tree }
  for (const op of plan.ops) if (op.kind !== 'strip') delete out[op.from]
  for (const op of plan.ops) out[op.kind === 'strip' ? op.path : op.to] = Buffer.from(op.content).toString('utf8')
  return out
}

const SX_BASE = { ...LB, [SX_EN]: SX_EN_TEXT, [SX_ZH]: SX_ZH_TEXT }

describe("U43-U45: B's own selected-excerpts source_files mismatch", () => {
  it("U43: B's own source_files mismatch (en 10 entries, zh-TW 7), teacher identical -> no UP-A16", async () => {
    const plan = planLayoutMove({ files: toFiles(SX_BASE) })
    expect(plan.failures).toBeUndefined()
    expect(plan.mismatches).toEqual([{ brief: SX_ZH, key: 'source_files', enValue: SX_EN_PATHS, value: SX_ZH_PATHS }])
    await withMoveRun(
      { range: SX_BASE, base: SX_BASE, target: transformed(SX_BASE), rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(r3(result)).toEqual([])
      },
    )
  })

  it('U44: one entry removed from the English source_files -> one UP-A16 line (zh-TW selected-excerpts brief, "source_files")', async () => {
    const range = { ...SX_BASE, [SX_EN]: SX_EN_TEXT.replace('/workspace.py, ', '') }
    expect(range[SX_EN]).not.toBe(SX_EN_TEXT)
    await withMoveRun(
      { range, base: SX_BASE, target: transformed(SX_BASE), rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(r3(result)).toEqual([a16(SX_ZH, 'source_files')])
      },
    )
  })

  it('U45: zh-TW source_files replaced by the English list -> no UP-A16', async () => {
    const range = { ...SX_BASE, [SX_ZH]: SX_ZH_TEXT.replace(SX_ZH_LIST, SX_EN_LIST) }
    expect(range[SX_ZH]).not.toBe(SX_ZH_TEXT)
    await withMoveRun(
      { range, base: SX_BASE, target: transformed(SX_BASE), rangeJson: recordFor(BASE_COMMIT) },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        expect(r3(result)).toEqual([])
      },
    )
  })
})

describe('U48 (run): order and escaping of UP-A16 lines', () => {
  const mine = (tags, escValue) =>
    `---\ntitle: Mine\nlayout: challenge\nnumber: 9\ntags: [ ${tags} ]\n"\\e[31mk": ${escValue}\n---\n\n# Mine\n`
  const MINE_ZH = 'platform/zh-TW/challenge/mine/index.md'
  const range = {
    ...LB,
    [ZH_S1]: LB[ZH_S1].replace('number: 1', 'number: 2'),
    'platform/challenge/mine/index.md': mine('x', 1),
    [MINE_ZH]: mine('y', 2),
  }

  it('three keys mismatched across two briefs -> R3 sorted by path then key; the escape key printed escaped', async () => {
    expect(range[ZH_S1]).not.toBe(LB[ZH_S1])
    await withMoveRun({ range, base: LB, target: NT, rangeJson: recordFor(BASE_COMMIT) }, {}, async (_fixture, result) => {
      expect(result.exitCode).toBe(0)
      expect(r3(result)).toEqual([a16(MINE_ZH, '\u001b[31mk'), a16(MINE_ZH, 'tags'), a16(ZH_S1, 'number')])
      expect(r3(result)[0].endsWith(' "\\u001b[31mk"')).toBe(true)
      expect(result.stdout + result.stderr).not.toContain('\u001b')
    })
  })

  it('with an anchor difference (B .vitepress/config.mts differs from the target\'s) -> the UP-A16 line first, exactly one UP-A12 line last', async () => {
    const vp = (text) => ({ '.vitepress/config.mts': text, '.vitepress/challenge/shortLink.ts': 'export const x = 1\n' })
    await withMoveRun(
      {
        range: { ...range, ...vp('export default {}\n') },
        base: { ...LB, ...vp('export default {}\n') },
        target: { ...NT, ...vp('export default { changed: true }\n') },
        rangeJson: recordFor(BASE_COMMIT),
      },
      {},
      async (_fixture, result) => {
        expect(result.exitCode).toBe(0)
        const lines = r3(result)
        expect(lines.slice(0, 3)).toEqual([a16(MINE_ZH, '\u001b[31mk'), a16(MINE_ZH, 'tags'), a16(ZH_S1, 'number')])
        expect(lines.filter((l) => l.includes('UP-A12')).length).toBe(1)
        expect(lines[lines.length - 1]).toContain('UP-A12')
      },
    )
  })
})
