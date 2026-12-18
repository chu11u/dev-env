import type {
  CadenceStat,
  DefaultHealthStat,
  OverviewStats,
  TopItemStat,
  WeekDetail,
} from '../types/shopping'

export function normalizeItemKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('he-IL')
}

export function computeOverviewStats(weeks: WeekDetail[]): OverviewStats {
  const totalWeeks = weeks.length
  let totalBought = 0
  const unique = new Set<string>()

  for (const week of weeks) {
    for (const item of week.bought) {
      totalBought += 1
      unique.add(normalizeItemKey(item.name))
    }
  }

  return {
    totalWeeks,
    totalBought,
    uniqueProducts: unique.size,
    avgBoughtPerWeek: totalWeeks > 0 ? Math.round((totalBought / totalWeeks) * 10) / 10 : 0,
  }
}

/**
 * Slice 1 — Top Consumed Products:
 * Aggregate bought items across all weeks, sorted by buyCount desc,
 * then weeksBought desc, then name asc.
 */
export function computeTopItems(weeks: WeekDetail[]): TopItemStat[] {
  const totalWeeks = weeks.length
  const acc = new Map<
    string,
    { name: string; buyCount: number; weeksBought: number; lastBoughtWeek: string }
  >()

  for (const week of weeks) {
    const seenThisWeek = new Set<string>()
    for (const item of week.bought) {
      const key = normalizeItemKey(item.name)
      let entry = acc.get(key)
      if (!entry) {
        entry = {
          name: item.name.trim().replace(/\s+/g, ' '),
          buyCount: 0,
          weeksBought: 0,
          lastBoughtWeek: week.week_start,
        }
        acc.set(key, entry)
      }
      entry.buyCount += 1
      if (!seenThisWeek.has(key)) {
        seenThisWeek.add(key)
        entry.weeksBought += 1
      }
      if (week.week_start > entry.lastBoughtWeek) {
        entry.lastBoughtWeek = week.week_start
      }
    }
  }

  const stats: TopItemStat[] = []
  for (const [key, entry] of acc) {
    stats.push({
      key,
      name: entry.name,
      buyCount: entry.buyCount,
      weeksBought: entry.weeksBought,
      weekRate: totalWeeks > 0 ? entry.weeksBought / totalWeeks : 0,
      lastBoughtWeek: entry.lastBoughtWeek,
    })
  }

  stats.sort(
    (a, b) =>
      b.buyCount - a.buyCount ||
      b.weeksBought - a.weeksBought ||
      a.name.localeCompare(b.name, 'he-IL'),
  )

  return stats
}

/**
 * Slice 2 — Purchase Cadence:
 * Average the gaps between distinct purchase weeks for each product.
 */
export function computePurchaseCadence(weeks: WeekDetail[]): CadenceStat[] {
  const acc = new Map<string, { name: string; weeks: Set<string> }>()

  for (const week of weeks) {
    for (const item of week.bought) {
      const key = normalizeItemKey(item.name)
      let entry = acc.get(key)
      if (!entry) {
        entry = {
          name: item.name.trim().replace(/\s+/g, ' '),
          weeks: new Set<string>(),
        }
        acc.set(key, entry)
      }
      entry.weeks.add(week.week_start)
    }
  }

  const stats: CadenceStat[] = []
  const millisecondsPerWeek = 7 * 86400 * 1000

  for (const [key, entry] of acc) {
    if (entry.weeks.size < 2) continue

    const dates = [...entry.weeks].sort((a, b) => Date.parse(a) - Date.parse(b))
    let totalWeeksBetween = 0
    for (let i = 1; i < dates.length; i += 1) {
      totalWeeksBetween += (Date.parse(dates[i]) - Date.parse(dates[i - 1])) / millisecondsPerWeek
    }

    stats.push({
      key,
      name: entry.name,
      avgWeeksBetween: Math.round((totalWeeksBetween / (dates.length - 1)) * 10) / 10,
      weeksBought: dates.length,
      lastBoughtWeek: dates[dates.length - 1],
    })
  }

  stats.sort(
    (a, b) =>
      a.avgWeeksBetween - b.avgWeeksBetween ||
      b.weeksBought - a.weeksBought ||
      a.name.localeCompare(b.name, 'he-IL'),
  )

  return stats
}

/**
 * Slice 3 — Default & Leftover Health:
 * For items appearing with source === 'default' (in bought, leftover, or removed),
 * calculate weeksSeen, weeksBought, weeksSkipped (leftover + removed without being bought),
 * and skipRate sorted descending.
 */
export function computeDefaultHealth(weeks: WeekDetail[]): DefaultHealthStat[] {
  const acc = new Map<string, { name: string; weeksSeen: number; weeksBought: number }>()

  for (const week of weeks) {
    const boughtKeys = new Set(week.bought.map((item) => normalizeItemKey(item.name)))
    const seenThisWeek = new Set<string>()

    for (const list of [week.bought, week.leftover, week.removed]) {
      for (const item of list) {
        if (item.source !== 'default') continue
        const key = normalizeItemKey(item.name)
        if (seenThisWeek.has(key)) continue
        seenThisWeek.add(key)

        let entry = acc.get(key)
        if (!entry) {
          entry = {
            name: item.name.trim().replace(/\s+/g, ' '),
            weeksSeen: 0,
            weeksBought: 0,
          }
          acc.set(key, entry)
        }
        entry.weeksSeen += 1
        if (boughtKeys.has(key)) entry.weeksBought += 1
      }
    }
  }

  const stats: DefaultHealthStat[] = []
  for (const [key, entry] of acc) {
    const weeksSkipped = entry.weeksSeen - entry.weeksBought
    stats.push({
      key,
      name: entry.name,
      weeksSeen: entry.weeksSeen,
      weeksBought: entry.weeksBought,
      weeksSkipped,
      skipRate: entry.weeksSeen > 0 ? weeksSkipped / entry.weeksSeen : 0,
    })
  }

  stats.sort(
    (a, b) =>
      b.skipRate - a.skipRate ||
      b.weeksSkipped - a.weeksSkipped ||
      a.name.localeCompare(b.name, 'he-IL'),
  )

  return stats
}
