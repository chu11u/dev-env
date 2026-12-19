import { useMemo, useState } from 'react'
import type { PriceEntry, WeekDetail } from '../types/shopping'
import {
  computeDefaultHealth,
  computeOverviewStats,
  computePurchaseCadence,
  computeTopItems,
  mergeWeeksWithPrices,
  normalizeItemKey,
} from '../lib/analytics'

interface InsightsPanelProps {
  weeks: WeekDetail[]
  prices?: PriceEntry[]
}

export function InsightsPanel({ weeks, prices = [] }: InsightsPanelProps) {
  const [search, setSearch] = useState('')
  const effectiveWeeks = useMemo(() => mergeWeeksWithPrices(weeks, prices), [weeks, prices])
  const overview = computeOverviewStats(effectiveWeeks)
  const topItems = useMemo(() => computeTopItems(effectiveWeeks), [effectiveWeeks])
  const cadence = computePurchaseCadence(effectiveWeeks)
  const defaultHealth = computeDefaultHealth(effectiveWeeks)

  const query = normalizeItemKey(search)
  const rankedTopItems = topItems.map((item, index) => ({ item, rank: index + 1 }))
  const visibleTopItems = query
    ? rankedTopItems.filter(({ item }) => normalizeItemKey(item.name).includes(query))
    : rankedTopItems

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">שבועות מתועדים</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">{overview.totalWeeks}</div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">סה״כ פריטים שנקנו</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">{overview.totalBought}</div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">מוצרים ייחודיים</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">{overview.uniqueProducts}</div>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">ממוצע לשבוע</div>
          <div className="mt-1 text-2xl font-bold text-stone-900">{overview.avgBoughtPerWeek}</div>
        </div>
      </div>

      {/* Slot 1: Top Consumed Products (computeTopItems) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="text-base font-semibold text-stone-900">מוצרים מובילים</h3>
        {topItems.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">אין עדיין נתוני קניות להצגה.</p>
        ) : (
          <>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש מוצר לפי שם"
              aria-label="חיפוש מוצר לפי שם"
              className="mt-3 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
            />
            {visibleTopItems.length === 0 ? (
              <p className="mt-3 text-sm text-stone-500">לא נמצאו מוצרים תואמים.</p>
            ) : (
              <ul className="mt-3 divide-y divide-stone-100 text-sm">
                {visibleTopItems.map(({ item, rank }) => (
                  <li key={item.key} className="flex items-center justify-between gap-3 py-2">
                    <span className="flex items-center gap-3">
                      <span className="w-6 text-stone-400">#{rank}</span>
                      <span className="font-medium text-stone-900">{item.name}</span>
                    </span>
                    <span className="text-stone-600">
                      {item.buyCount} קניות ({Math.round(item.weekRate * 100)}% מהשבועות)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      {/* Slot 2: Purchase Cadence (computePurchaseCadence) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="text-base font-semibold text-stone-900">תדירות קנייה</h3>
        {cadence.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            עדיין אין מוצרים שנקנו בשני שבועות שונים לפחות.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {cadence.map((item) => (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-medium text-stone-900">{item.name}</span>
                <span className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    כל {item.avgWeeksBetween} שבועות בממוצע
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                    נקנה ב-{item.weeksBought} שבועות שונים
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Slot 3: Default & Leftover Health (computeDefaultHealth) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="text-base font-semibold text-stone-900">בריאות רשימת ברירת המחדל</h3>
        {defaultHealth.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            עדיין אין נתוני ברירת מחדל (Defaults) להצגה — יופיעו אחרי סגירת השבוע הראשון.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {defaultHealth.map((item) => (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-stone-900">{item.name}</span>
                  {item.skipRate >= 0.5 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900">
                      שווה להשהות ב-Defaults
                    </span>
                  )}
                </span>
                <span className="text-amber-700">
                  דולג ב-{Math.round(item.skipRate * 100)}% מהשבועות ({item.weeksSkipped}/{item.weeksSeen})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
