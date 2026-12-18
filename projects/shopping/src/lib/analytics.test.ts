import { describe, expect, it } from 'vitest'
import fixtures from '../data/fixtures.json'
import type { WeekDetail } from '../types/shopping'
import {
  computeOverviewStats,
  computePurchaseCadence,
  computeTopItems,
  normalizeItemKey,
} from './analytics'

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

describe('computePurchaseCadence', () => {
  it('returns an empty list for empty input', () => {
    expect(computePurchaseCadence([])).toEqual([])
  })

  it('includes exactly the fixture products bought in at least two distinct weeks', () => {
    const purchaseWeeks = new Map<string, Set<string>>()
    for (const week of sampleWeeks) {
      for (const item of week.bought) {
        const key = normalizeItemKey(item.name)
        if (!purchaseWeeks.has(key)) purchaseWeeks.set(key, new Set())
        purchaseWeeks.get(key)!.add(week.week_start)
      }
    }

    const cadence = computePurchaseCadence(sampleWeeks)
    const eligibleKeys = [...purchaseWeeks]
      .filter(([, dates]) => dates.size >= 2)
      .map(([key]) => key)
      .sort()

    expect(cadence.map((item) => item.key).sort()).toEqual(eligibleKeys)
    for (const item of cadence) {
      const dates = [...purchaseWeeks.get(item.key)!]
        .sort((a, b) => Date.parse(a) - Date.parse(b))
      const gaps = dates.slice(1).map(
        (date, index) => (Date.parse(date) - Date.parse(dates[index])) / (7 * 86400 * 1000),
      )
      const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length
      expect(item.weeksBought).toBe(dates.length)
      expect(item.lastBoughtWeek).toBe(dates[dates.length - 1])
      expect(item.avgWeeksBetween).toBe(Math.round(average * 10) / 10)
    }

    for (let i = 1; i < cadence.length; i += 1) {
      const prev = cadence[i - 1]
      const cur = cadence[i]
      expect(
        prev.avgWeeksBetween - cur.avgWeeksBetween ||
          cur.weeksBought - prev.weeksBought ||
          prev.name.localeCompare(cur.name, 'he-IL'),
      ).toBeLessThanOrEqual(0)
    }
  })

  it('deduplicates purchases within a week and excludes one-week products', () => {
    const template = sampleWeeks.flatMap((week) => week.bought)[0]
    const weeks: WeekDetail[] = [
      {
        ...sampleWeeks[0],
        week_start: '2024-01-25',
        bought: [{ ...template, name: 'milk' }],
      },
      {
        ...sampleWeeks[0],
        week_start: '2024-01-01',
        bought: [
          { ...template, name: ' Milk ' },
          { ...template, name: 'MILK' },
          { ...template, name: 'One-off' },
          { ...template, name: 'One-off' },
        ],
      },
      {
        ...sampleWeeks[0],
        week_start: '2024-01-08',
        bought: [{ ...template, name: 'Milk' }],
      },
    ]

    expect(computePurchaseCadence(weeks)).toEqual([
      {
        key: 'milk',
        name: 'milk',
        avgWeeksBetween: 1.7,
        weeksBought: 3,
        lastBoughtWeek: '2024-01-25',
      },
    ])
  })
})
