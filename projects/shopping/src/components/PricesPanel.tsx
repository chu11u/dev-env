import { useMemo, useState } from 'react'
import type { PriceEntry, ReceiptSummary } from '../types/shopping'

interface PricesPanelProps {
  prices: PriceEntry[]
  receipts: ReceiptSummary[]
}

type PlanFilter = 'all' | 'planned' | 'unplanned'

function formatUnit(unit: string): string {
  if (unit === 'kg') return 'ק״ג'
  if (unit === 'unit') return 'יח׳'
  return unit
}

export function PricesPanel({ prices, receipts }: PricesPanelProps) {
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null)
  const [planFilter, setPlanFilter] = useState<PlanFilter>('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('he-IL')
    return prices.filter((row) => {
      if (selectedReceiptId !== null && row.receipt_id !== selectedReceiptId) return false
      if (planFilter === 'planned' && !row.planned) return false
      if (planFilter === 'unplanned' && row.planned) return false
      if (q) {
        const hay = `${row.name} ${row.receipt_name ?? ''} ${row.store} ${row.barcode ?? ''}`.toLocaleLowerCase('he-IL')
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [prices, selectedReceiptId, planFilter, query])

  if (prices.length === 0 && receipts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <h3 className="text-base font-semibold text-stone-800">אין קבלות או מחירים שמורים עדיין</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
          שלחו צילום קבלה (או קישור לקבלה דיגיטלית) עם הכיתוב <span className="font-mono">#קבלה</span>{' '}
          ל-Message Yourself בוואטסאפ, והמחירים יופיעו כאן אוטומטית.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {receipts.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-700">קבלות ({receipts.length})</h2>
            {selectedReceiptId !== null && (
              <button
                type="button"
                onClick={() => setSelectedReceiptId(null)}
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                הצג את כל הקבלות
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {receipts.map((rec) => {
              const active = selectedReceiptId === rec.id
              const plannedPct =
                rec.total_amount > 0 ? Math.round((rec.planned_total / rec.total_amount) * 100) : 0
              const unplannedPct = Math.max(0, 100 - plannedPct)
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedReceiptId(active ? null : rec.id)}
                  className={`rounded-2xl border p-4 text-right transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-stone-900">
                        {rec.store}
                        {rec.branch ? ` · ${rec.branch}` : ''}
                      </div>
                      <div className="mt-0.5 text-xs text-stone-500">
                        {rec.receipt_date || rec.week_start.slice(0, 10)}
                        {rec.receipt_no ? ` · קבלה #${rec.receipt_no}` : ''} · {rec.item_count} שורות
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-lg font-bold text-stone-900">
                        ₪{rec.total_amount.toFixed(2)}
                      </div>
                      {rec.savings > 0 && (
                        <div className="text-xs font-medium text-emerald-700">
                          חיסכון ₪{rec.savings.toFixed(2)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-stone-600">
                      <span>מתוכנן: ₪{rec.planned_total.toFixed(2)} ({plannedPct}%)</span>
                      <span>לא ברשימה: ₪{rec.unplanned_total.toFixed(2)} ({unplannedPct}%)</span>
                    </div>
                    <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-stone-200">
                      <div
                        className="bg-emerald-500"
                        style={{ width: `${plannedPct}%` }}
                      />
                      <div
                        className="bg-amber-400"
                        style={{ width: `${unplannedPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex rounded-xl bg-stone-100 p-1 text-xs">
            {(
              [
                ['all', `הכל (${prices.length})`],
                ['planned', 'מתוכנן'],
                ['unplanned', 'לא ברשימה'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setPlanFilter(id)}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  planFilter === id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חיפוש מוצר, חנות או ברקוד..."
            className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none sm:w-64"
          />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-right text-sm">
            <thead className="bg-stone-50 text-xs text-stone-500">
              <tr>
                <th className="px-4 py-3 font-medium">מוצר</th>
                <th className="px-4 py-3 font-medium">כמות</th>
                <th className="px-4 py-3 font-medium">מחיר ליחידה (נטו)</th>
                <th className="px-4 py-3 font-medium">סה״כ שורה</th>
                <th className="px-4 py-3 font-medium">סטטוס</th>
                <th className="px-4 py-3 font-medium">חנות / תאריך</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((row, idx) => {
                const netUnit = row.net_unit_price ?? row.price
                const listUnit = row.list_unit_price ?? netUnit
                const hasPromo = (row.discount ?? 0) > 0 && listUnit > netUnit
                const lineTotal = row.line_total ?? row.price
                return (
                  <tr key={`${row.item_key}-${row.receipt_id ?? 0}-${idx}`} className="hover:bg-stone-50/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-stone-900">{row.name}</div>
                      {row.receipt_name && row.receipt_name !== row.name && (
                        <div className="text-xs text-stone-400">{row.receipt_name}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {[row.quantity, formatUnit(row.unit)].filter(Boolean).join(' ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-stone-700">
                      <span className="font-medium">₪{netUnit.toFixed(2)}</span>
                      {row.unit && <span className="text-xs text-stone-400">/{formatUnit(row.unit)}</span>}
                      {hasPromo && (
                        <span className="mr-1.5 text-xs text-stone-400 line-through">
                          ₪{listUnit.toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-stone-900">
                      ₪{lineTotal.toFixed(2)}
                      {(row.discount ?? 0) > 0 && (
                        <div className="text-xs font-normal text-emerald-700">
                          -₪{(row.discount ?? 0).toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          row.planned
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {row.planned ? 'מתוכנן' : 'לא ברשימה'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      <div>{row.store || '—'}</div>
                      <div>{row.receipt_date || ''}</div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-stone-400">
                    לא נמצאו שורות תואמות לחיפוש.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
