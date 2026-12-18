import { describe, expect, it } from 'vitest'
import fixtures from '../data/fixtures.json'
import type { WeekDetail } from '../types/shopping'
import { computeOverviewStats, normalizeItemKey } from './analytics'

const sampleWeeks = fixtures.weeks as WeekDetail[]

describe('shopping analytics frame', () => {
  it('normalizes whitespace and casing for item keys', () => {
    expect(normalizeItemKey('  חלב   3% ')).toBe('חלב 3%')
    expect(normalizeItemKey('Milk')).toBe('milk')
  })

  it('computes overview totals from closed weeks', () => {
    const stats = computeOverviewStats(sampleWeeks)
    expect(stats.totalWeeks).toBe(4)
    expect(stats.totalBought).toBe(25)
    expect(stats.uniqueProducts).toBe(12)
    expect(stats.avgBoughtPerWeek).toBe(6.3)
  })

  it('handles empty week list cleanly', () => {
    expect(computeOverviewStats([])).toEqual({
      totalWeeks: 0,
      totalBought: 0,
      uniqueProducts: 0,
      avgBoughtPerWeek: 0,
    })
  })
})
