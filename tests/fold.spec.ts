import { describe, expect, it } from 'vitest'
import { DEFAULT_COMPACTION_POLICY, foldCompactionPolicy, migrateLegacyCompactionPolicy, normalizeCompactionPolicy } from '../src/memory/fold.ts'

describe('compaction policy replay', () => {
  it('updates inherited thresholds and preserves explicit session settings', () => {
    const legacy = { enabled: false, thresholdRatio: 0.164, retainTokens: 8192, maxTokens: 1024, updatedAt: 0 }
    expect(foldCompactionPolicy([]).thresholdRatio).toBe(0.4)
    expect(migrateLegacyCompactionPolicy(legacy)).toEqual({ ...legacy, thresholdRatio: 0.4 })
    expect(migrateLegacyCompactionPolicy({ ...legacy, updatedAt: 1 }).thresholdRatio).toBe(0.4)
    expect(migrateLegacyCompactionPolicy({ ...legacy, thresholdRatio: 0.5 }).thresholdRatio).toBe(0.5)
  })

  it('repairs legacy policies missing a timestamp before crossing the Remote boundary', () => {
    const policy = foldCompactionPolicy([{
      type: 'mindspace-compaction/policy',
      data: { enabled: false, thresholdRatio: 0.2, retainTokens: 32_000, maxTokens: 4_000 },
    }] as never)
    expect(policy).toEqual({ enabled: false, thresholdRatio: 0.2, retainTokens: 32_000, maxTokens: 4_000, updatedAt: 0 })
  })

  it('never emits non-finite or incomplete values', () => {
    expect(normalizeCompactionPolicy({ enabled: true, thresholdRatio: Number.NaN, retainTokens: 1, maxTokens: 9_999, updatedAt: Number.NaN }))
      .toEqual(DEFAULT_COMPACTION_POLICY)
  })
})
