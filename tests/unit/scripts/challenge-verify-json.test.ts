import { describe, it, expect } from 'vitest'
import {
  runVerify,
  parseVerifyArgs,
  formatHuman,
  formatJson,
  type LayerRunners,
  type LayerOutcome,
} from '../../../scripts/challenge-verify'

function passRunners(): LayerRunners {
  const pass = (name: 'L1' | 'L2' | 'L3' | 'L4') => async (): Promise<LayerOutcome> => ({
    layer: name,
    status: 'pass',
    reason: null,
  })
  return { L1: pass('L1'), L2: pass('L2'), L3: pass('L3'), L4: pass('L4') }
}

describe('verify --json output (task 4.7)', () => {
  it('serializes the full result with the contract-mandated keys', async () => {
    const result = await runVerify(parseVerifyArgs(['door-is-open']), passRunners())
    const json = formatJson(result)
    const parsed = JSON.parse(JSON.stringify(json))
    expect(Object.keys(parsed).sort()).toEqual(['failed_at', 'layers_run', 'results', 'slug', 'summary'])
    expect(parsed.slug).toBe('door-is-open')
    expect(parsed.layers_run).toEqual(['L1', 'L2', 'L3'])
    expect(parsed.summary).toBe('verified')
    expect(parsed.failed_at).toBeNull()
    expect(parsed.results).toHaveLength(3)
    expect(Object.keys(parsed.results[0]).sort()).toEqual(['layer', 'reason', 'status'])
  })

  it('records failed_at and summary=failed when a layer fails', async () => {
    const runners: LayerRunners = {
      L1: async () => ({ layer: 'L1', status: 'pass', reason: null }),
      L2: async () => ({ layer: 'L2', status: 'fail', reason: 'oops' }),
      L3: async () => ({ layer: 'L3', status: 'pass', reason: null }),
      L4: async () => ({ layer: 'L4', status: 'pass', reason: null }),
    }
    const result = await runVerify(parseVerifyArgs(['door-is-open']), runners)
    const json = formatJson(result)
    expect(json.summary).toBe('failed')
    expect(json.failed_at).toBe('L2')
    expect(json.layers_run).toEqual(['L1', 'L2'])
  })

  it('V11 (0012): hints on the entry of L2 when there are some, passed or failed, as they are', async () => {
    const hints = ['a\nb\u001b.txt mentions', 'c.txt mentions']
    const reason = 'analyze: d\ne.py line 1'
    for (const outcome of [{ status: 'pass', reason: null }, { status: 'fail', reason }] as const) {
      const run = (extra: { hints?: string[] }) =>
        runVerify(parseVerifyArgs(['s']), { ...passRunners(), L2: async () => ({ layer: 'L2', ...outcome, ...extra }) })
      const text = JSON.stringify(formatJson(await run({ hints })))
      const results = JSON.parse(text).results
      expect(results[1]).toEqual({ layer: 'L2', ...outcome, hints })
      expect(results.filter((r: object) => 'hints' in r)).toHaveLength(1)
      // Without that key the output is what it is for a challenge with no hint.
      const without = JSON.stringify(formatJson(await run({})))
      expect(text.replace(`,"hints":${JSON.stringify(hints)}`, '')).toBe(without)
      expect(JSON.stringify(formatJson(await run({ hints: [] })))).toBe(without)
    }
  })
})

describe('verify --json includes perAgent + aggregate when L4 ran multi-runtime (task 4.1)', () => {
  it('exposes perAgent[] and aggregate object on the L4 result entry', async () => {
    const runners: LayerRunners = {
      L1: async () => ({ layer: 'L1', status: 'pass', reason: null }),
      L2: async () => ({ layer: 'L2', status: 'pass', reason: null }),
      L3: async () => ({ layer: 'L3', status: 'pass', reason: null }),
      L4: async () => ({
        layer: 'L4',
        status: 'fail',
        reason: 'divergent: see cross-agent report',
        perAgent: [
          { runtime: 'claude', verdict: 'pass', reason: 'match', flag: 'FLAG{x}' },
          { runtime: 'codex', verdict: 'fail', reason: 'flag mismatch', flag: 'FLAG{wrong}' },
          { runtime: 'gemini', verdict: 'inconclusive', reason: 'no flag', flag: null },
        ],
        aggregate: { verdict: 'fail', divergent: true, exitCode: 1 },
      }),
    }
    const result = await runVerify(
      parseVerifyArgs(['door-is-open', '--blind', '--agents', 'claude,codex,gemini']),
      runners,
    )
    const json = formatJson(result)
    const l4 = json.results.find((r) => r.layer === 'L4')!
    expect(Array.isArray(l4.perAgent)).toBe(true)
    expect(l4.perAgent).toHaveLength(3)
    expect(Object.keys(l4.perAgent![0]).sort()).toEqual(['flag', 'reason', 'runtime', 'verdict'])
    expect(l4.aggregate).toBeTypeOf('object')
    expect(l4.aggregate!.verdict).toBe('fail')
    expect(l4.aggregate!.divergent).toBe(true)
  })

  it('0012 E12: the keys of every entry and of what is in it; no field says how the screen shows a reason', async () => {
    const flag = 'FLAG{\u202e\n\u009b}'
    for (const layer of ['L1', 'L2', 'L3', 'L4'] as const) {
      const outcome: LayerOutcome = {
        layer, status: 'fail', reason: 'one\n[pre-commit] ✓ demo', isRelayed: true,
        ...(layer === 'L2' ? { hints: ['h'] } : {}),
        ...(layer === 'L4' ? { perAgent: [{ runtime: 'claude', verdict: 'fail', reason: flag, flag }], aggregate: { verdict: 'fail', divergent: false, exitCode: 1 } } : {}),
      }
      const result = await runVerify(parseVerifyArgs(['s', '--layers', layer]), { ...passRunners(), [layer]: async () => outcome })
      const [entry] = JSON.parse(JSON.stringify(formatJson(result))).results
      expect(Object.keys(entry)).toEqual(['layer', 'status', 'reason', ...(layer === 'L2' ? ['hints'] : []), ...(layer === 'L4' ? ['perAgent', 'aggregate'] : [])])
      expect(entry.reason).toBe('one\n[pre-commit] ✓ demo')
      if (layer === 'L4') {
        expect(entry.perAgent).toEqual([{ runtime: 'claude', verdict: 'fail', reason: flag, flag }])
        expect(Object.keys(entry.aggregate)).toEqual(['verdict', 'divergent', 'exitCode'])
        expect(formatHuman(result)).toContain('    claude: fail  FLAG{\\u202e\\n\\u009b} — FLAG{\\u202e\\n\\u009b}')
      }
      expect(formatHuman(result).slice(0, 1)).toEqual([`✗ ${layer} failed: one\n  | [pre-commit] ✓ demo`])
    }
  })

  it('0012 X9: the name in each of the three last lines, and the aggregate', () => {
    const slug = 'a\u202e\nb'
    const base = { slug, layersRun: ['L1' as const], results: [], failedAt: 'L4' as const, exitCode: 0 }
    expect((['verified', 'failed', 'inconclusive'] as const).map((summary) => formatHuman({ ...base, summary }))).toEqual([
      ['verified: a\\u202e\\nb (L1)'], ['failed: a\\u202e\\nb at L4'], ['inconclusive: a\\u202e\\nb at L4'],
    ])
    const verdict = 'x\u202e' as 'fail' // a child's JSON says what it likes
    const results: LayerOutcome[] = [{ layer: 'L4', status: 'fail', reason: null, perAgent: [], aggregate: { verdict, divergent: false, exitCode: 1 } }]
    expect(formatHuman({ ...base, summary: 'failed', results })).toContain('    Aggregate: x\\u202e (divergent: false)')
  })

  it('omits perAgent + aggregate when L4 ran single-runtime (back-compat)', async () => {
    const runners: LayerRunners = {
      L1: async () => ({ layer: 'L1', status: 'pass', reason: null }),
      L2: async () => ({ layer: 'L2', status: 'pass', reason: null }),
      L3: async () => ({ layer: 'L3', status: 'pass', reason: null }),
      L4: async () => ({ layer: 'L4', status: 'pass', reason: null }),
    }
    const result = await runVerify(parseVerifyArgs(['door-is-open', '--blind']), runners)
    const json = formatJson(result)
    const l4 = json.results.find((r) => r.layer === 'L4')!
    expect(l4.perAgent).toBeUndefined()
    expect(l4.aggregate).toBeUndefined()
  })
})
