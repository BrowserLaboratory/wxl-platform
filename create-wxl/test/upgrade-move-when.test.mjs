import { describe, it, expect } from 'vitest'
import { planLayoutMove } from '../src/layout-move.mjs'
import { LB, NT, EN3 } from './helpers/move-fixtures.mjs'

describe('fixtures guard (no row)', () => {
  it("planLayoutMove(LB)'s ops applied to LB give NT's platform/ files byte for byte", () => {
    const files = Object.entries(LB).map(([path, text]) => ({
      path,
      bytes: Buffer.from(text, 'utf8'),
      mode: 0o100644,
    }))
    const result = planLayoutMove({ files })
    expect(result.failures).toBeUndefined()
    expect(result.legacy).toBe(true)
    expect(result.mismatches).toEqual([])

    const tree = new Map(files.map((f) => [f.path, f.bytes]))
    for (const op of result.ops) if (op.kind === 'move') tree.delete(op.from)
    for (const op of result.ops) {
      if (op.kind === 'move' || op.kind === 'declare') tree.set(op.to, op.content)
      if (op.kind === 'strip') tree.set(op.path, op.content)
    }

    expect([...tree.keys()].sort()).toEqual([
      'platform/challenge/s1/challenge.yaml',
      'platform/challenge/s1/src/app.py',
      'platform/en/challenge/s1/index.md',
      'platform/en/guide/a.md',
      'platform/en/index.md',
      'platform/zh-TW/challenge/s1/index.md',
    ])
    for (const [path, text] of Object.entries(NT)) {
      expect(tree.get(path), path).toEqual(Buffer.from(text, 'utf8'))
    }

    expect(EN3).toEqual([
      'platform/en/challenge/s1/index.md',
      'platform/en/guide/a.md',
      'platform/en/index.md',
    ])
    const enTos = result.ops
      .filter((op) => op.kind === 'move' && op.to.startsWith('platform/en/'))
      .map((op) => op.to)
      .sort()
    expect(EN3).toEqual(enTos)
    for (const op of result.ops.filter((o) => o.kind === 'move')) expect(op.mode).toBe(0o100644)
  })
})
