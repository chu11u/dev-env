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
 * Planned worker slice (Slice 2 — Purchase Cadence):
 * For items bought in at least 2 distinct weeks, compute average weeks between purchases
 * using week_start timestamps sorted chronologically.
 */
export function computePurchaseCadence(_weeks: WeekDetail[]): CadenceStat[] {
  return []
}

/**
 * Planned worker slice (Slice 3 — Default & Leftover Health):
 * For items appearing with source === 'default' (in bought, leftover, or removed),
 * calculate weeksSeen, weeksBought, weeksSkipped (leftover + removed without being bought),
 * and skipRate sorted descending.
 */
export function computeDefaultHealth(_weeks: WeekDetail[]): DefaultHealthStat[] {
  return []
}
