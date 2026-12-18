import { describe, expect, it } from 'vitest'
import fixtures from '../data/fixtures.json'
import type { ItemSource, WeekDetail, WeekItem } from '../types/shopping'
import {
  computeDefaultHealth,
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

describe('computeDefaultHealth', () => {
  it('returns an empty list for empty input', () => {
    expect(computeDefaultHealth([])).toEqual([])
  })

  it('computes exact stats for fixture default items', () => {
    const health = computeDefaultHealth(sampleWeeks)
    const byName = new Map(health.map((item) => [item.name, item]))

    expect(byName.get('טחינה')).toMatchObject({
      weeksSeen: 3,
      weeksBought: 0,
      weeksSkipped: 3,
      skipRate: 1,
    })
    expect(byName.get('חמאה')).toMatchObject({
      weeksSeen: 4,
      weeksBought: 1,
      weeksSkipped: 3,
      skipRate: 0.75,
    })
    expect(byName.get('מלפפונים')).toMatchObject({
      weeksSeen: 4,
      weeksBought: 3,
      weeksSkipped: 1,
      skipRate: 0.25,
    })
    expect(byName.get('חלב')).toMatchObject({
      weeksSeen: 4,
      weeksBought: 4,
      weeksSkipped: 0,
      skipRate: 0,
    })
    expect(byName.get('עגבניות')).toMatchObject({
      weeksSeen: 4,
      weeksBought: 4,
      weeksSkipped: 0,
      skipRate: 0,
    })

    expect(health.map((item) => item.name)).toEqual([
      'טחינה',
      'חמאה',
      'מלפפונים',
      'חלב',
      'עגבניות',
    ])
    expect(health.filter((item) => item.skipRate >= 0.5).map((item) => item.name)).toEqual([
      'טחינה',
      'חמאה',
    ])
  })

  it('matches an independent computation on fixture weeks', () => {
    const expected = new Map<string, { seen: number; bought: number }>()
    for (const week of sampleWeeks) {
      const boughtKeys = new Set(week.bought.map((item) => normalizeItemKey(item.name)))
      const seen = new Set<string>()
      for (const list of [week.bought, week.leftover, week.removed]) {
        for (const item of list) {
          if (item.source === 'default') seen.add(normalizeItemKey(item.name))
        }
      }
      for (const key of seen) {
        const entry = expected.get(key) ?? { seen: 0, bought: 0 }
        entry.seen += 1
        if (boughtKeys.has(key)) entry.bought += 1
        expected.set(key, entry)
      }
    }

    const health = computeDefaultHealth(sampleWeeks)
    expect(health.map((item) => item.key).sort()).toEqual([...expected.keys()].sort())

    for (const item of health) {
      const exp = expected.get(item.key)!
      expect(item.weeksSeen).toBe(exp.seen)
      expect(item.weeksBought).toBe(exp.bought)
      expect(item.weeksSkipped).toBe(exp.seen - exp.bought)
      expect(item.weeksBought + item.weeksSkipped).toBe(item.weeksSeen)
      expect(item.skipRate).toBeCloseTo(item.weeksSkipped / item.weeksSeen)
      expect(item.skipRate).toBeGreaterThanOrEqual(0)
      expect(item.skipRate).toBeLessThanOrEqual(1)
    }

    for (let i = 1; i < health.length; i += 1) {
      const prev = health[i - 1]
      const cur = health[i]
      expect(
        cur.skipRate - prev.skipRate ||
          cur.weeksSkipped - prev.weeksSkipped ||
          prev.name.localeCompare(cur.name, 'he-IL'),
      ).toBeLessThanOrEqual(0)
    }
  })

  it('ranks high-skip defaults above low-skip defaults and ignores non-default items', () => {
    const template = sampleWeeks.flatMap((week) => week.bought)[0]
    const make = (name: string, source: ItemSource): WeekItem => ({ ...template, name, source })

    const weeks: WeekDetail[] = [
      {
        ...sampleWeeks[0],
        week_start: '2024-01-01',
        bought: [make('חלב', 'default')],
        leftover: [make('חמאה', 'default')],
        removed: [make('טחינה', 'default')],
      },
      {
        ...sampleWeeks[0],
        week_start: '2024-01-08',
        bought: [make('חלב', 'default'), make('עגבניות', 'default')],
        leftover: [make('חמאה', 'default'), make('אקראי', 'whatsapp')],
        removed: [make('טחינה', 'default')],
      },
      {
        ...sampleWeeks[0],
        week_start: '2024-01-15',
        bought: [make('חלב', 'default'), make('חמאה', 'default'), make('עגבניות', 'default')],
        leftover: [],
        removed: [],
      },
    ]

    const health = computeDefaultHealth(weeks)
    const byName = new Map(health.map((item) => [item.name, item]))

    expect(byName.has('אקראי')).toBe(false)
    expect(byName.get('טחינה')).toMatchObject({ weeksSeen: 2, weeksBought: 0, weeksSkipped: 2, skipRate: 1 })
    expect(byName.get('חמאה')).toMatchObject({ weeksSeen: 3, weeksBought: 1, weeksSkipped: 2 })
    expect(byName.get('חלב')).toMatchObject({ weeksSeen: 3, weeksBought: 3, weeksSkipped: 0, skipRate: 0 })
    expect(byName.get('עגבניות')).toMatchObject({ weeksSeen: 2, weeksBought: 2, weeksSkipped: 0, skipRate: 0 })

    expect(health.map((item) => item.name)).toEqual(['טחינה', 'חמאה', 'חלב', 'עגבניות'])
  })
})
