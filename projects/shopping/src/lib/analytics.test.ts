import { describe, expect, it } from 'vitest'
import fixtures from '../data/fixtures.json'
import type { WeekDetail } from '../types/shopping'
import { computeOverviewStats, computeTopItems, normalizeItemKey } from './analytics'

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

describe('computeTopItems', () => {
  it('returns an empty list for empty input', () => {
    expect(computeTopItems([])).toEqual([])
  })

  it('aggregates one entry per unique product from fixture weeks', () => {
    const top = computeTopItems(sampleWeeks)
    expect(top).toHaveLength(12)
    expect(top.reduce((sum, item) => sum + item.buyCount, 0)).toBe(25)
    expect(new Set(top.map((item) => item.key)).size).toBe(top.length)
  })

  it('computes week counts and rates within valid bounds', () => {
    const top = computeTopItems(sampleWeeks)
    for (const item of top) {
      expect(item.weeksBought).toBeGreaterThanOrEqual(1)
      expect(item.weeksBought).toBeLessThanOrEqual(item.buyCount)
      expect(item.weeksBought).toBeLessThanOrEqual(sampleWeeks.length)
      expect(item.weekRate).toBeCloseTo(item.weeksBought / sampleWeeks.length)
      expect(item.lastBoughtWeek).toBeTruthy()
    }
  })

  it('sorts by buyCount desc, then weeksBought desc, then name asc', () => {
    const top = computeTopItems(sampleWeeks)
    for (let i = 1; i < top.length; i += 1) {
      const prev = top[i - 1]
      const cur = top[i]
      if (prev.buyCount === cur.buyCount) {
        if (prev.weeksBought === cur.weeksBought) {
          expect(prev.name.localeCompare(cur.name, 'he-IL')).toBeLessThanOrEqual(0)
        } else {
          expect(prev.weeksBought).toBeGreaterThan(cur.weeksBought)
        }
      } else {
        expect(prev.buyCount).toBeGreaterThan(cur.buyCount)
      }
    }
  })
})
