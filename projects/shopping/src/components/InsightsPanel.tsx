import type { WeekDetail } from '../types/shopping'
import {
  computeDefaultHealth,
  computeOverviewStats,
  computePurchaseCadence,
  computeTopItems,
} from '../lib/analytics'

interface InsightsPanelProps {
  weeks: WeekDetail[]
}

export function InsightsPanel({ weeks }: InsightsPanelProps) {
  const overview = computeOverviewStats(weeks)
  const topItems = computeTopItems(weeks)
  const cadence = computePurchaseCadence(weeks)
  const defaultHealth = computeDefaultHealth(weeks)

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
          <p className="mt-2 text-sm text-stone-500">
            מודול דירוג המוצרים המובילים ממתין למימוש (`computeTopItems` — Slice 1).
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {topItems.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-2">
                <span className="font-medium text-stone-900">{item.name}</span>
                <span className="text-stone-600">
                  {item.buyCount} קניות ({Math.round(item.weekRate * 100)}% מהשבועות)
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Slot 2: Purchase Cadence (computePurchaseCadence) */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h3 className="text-base font-semibold text-stone-900">תדירות קנייה</h3>
        {cadence.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">
            מודול חישוב תדירות הקנייה (ממוצע שבועות בין קניות) ממתין למימוש (`computePurchaseCadence` — Slice 2).
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {cadence.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-2">
                <span className="font-medium text-stone-900">{item.name}</span>
                <span className="text-stone-600">כל {item.avgWeeksBetween} שבועות</span>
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
            מודול מעקב פריטי ברירת מחדל שנשארים או מוסרים לעיתים קרובות ממתין למימוש (`computeDefaultHealth` — Slice 3).
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {defaultHealth.map((item) => (
              <li key={item.key} className="flex items-center justify-between py-2">
                <span className="font-medium text-stone-900">{item.name}</span>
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
