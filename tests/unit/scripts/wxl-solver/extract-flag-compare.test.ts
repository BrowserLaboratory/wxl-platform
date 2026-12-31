import { describe, it, expect } from 'vitest'
import { FLAG_VALUE_SHAPE as FLAG_REGEX } from '../../../../scripts/challenge-source-display'
import { compareToCanonical } from '../../../../scripts/wxl-solver/extract-flag'

const CANONICAL = 'FLAG{door-is-open_abcd1234}'

describe('compareToCanonical (task 5.4)', () => {
  it('verdict=pass when extracted matches the canonical flag byte-for-byte', () => {
    const out = compareToCanonical(CANONICAL, CANONICAL, FLAG_REGEX)
    expect(out.verdict).toBe('pass')
  })

  it('verdict=fail when the extracted flag does not match FLAG_REGEX', () => {
    const out = compareToCanonical('bogus', CANONICAL, FLAG_REGEX)
    expect(out.verdict).toBe('fail')
    expect(out.reason).toContain('does not match FLAG_REGEX')
  })

  it('verdict=fail when regex matches but the canonical bytes differ', () => {
    const out = compareToCanonical('FLAG{wrong-but-shaped}', CANONICAL, FLAG_REGEX)
    expect(out.verdict).toBe('fail')
    expect(out.reason).toBe("extracted flag does not match the value in the challenge's flag file")
  })

  it('verdict=inconclusive when extracted is null (no FINAL_FLAG line)', () => {
    const out = compareToCanonical(null, CANONICAL, FLAG_REGEX)
    expect(out.verdict).toBe('inconclusive')
    expect(out.reason).toContain('no FINAL_FLAG')
  })

  it('verdict=inconclusive when extracted is the INCONCLUSIVE sentinel', () => {
    const out = compareToCanonical('INCONCLUSIVE', CANONICAL, FLAG_REGEX)
    expect(out.verdict).toBe('inconclusive')
  })
})
