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
 * Planned worker slice (Slice 1 — Top Consumed Products):
 * Aggregate bought items across all closed weeks, sorted by buyCount desc,
 * including weeksBought, weekRate (weeksBought / weeks.length), and lastBoughtWeek.
 */
export function computeTopItems(_weeks: WeekDetail[]): TopItemStat[] {
  return []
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
