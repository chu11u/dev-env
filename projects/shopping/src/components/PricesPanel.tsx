import { useMemo, useState } from 'react'
import type { PriceEntry, ReceiptSummary } from '../types/shopping'
import { ReceiptEditorModal } from './ReceiptEditorModal'

interface PricesPanelProps {
  prices: PriceEntry[]
  receipts: ReceiptSummary[]
  onDataChanged: () => void
}

type PlanFilter = 'all' | 'planned' | 'unplanned'
type ViewMode = 'grouped' | 'rows'
type SortKey =
  | 'most_bought'
  | 'price_desc'
  | 'price_asc'
  | 'total_spend_desc'
  | 'price_jump_desc'
  | 'recent'
  | 'name_asc'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'most_bought', label: 'הכי נקנים' },
  { value: 'price_desc', label: 'מחיר: גבוה לנמוך' },
  { value: 'price_asc', label: 'מחיר: נמוך לגבוה' },
  { value: 'total_spend_desc', label: 'סה״כ הוצאה (גבוה לנמוך)' },
  { value: 'price_jump_desc', label: 'התייקרות גדולה ביותר' },
  { value: 'recent', label: 'אחרון שנקנה' },
  { value: 'name_asc', label: 'שם (א-ת)' },
]

interface ProductGroup {
  key: string
  name: string
  unit: string
  entries: PriceEntry[]
  latest: PriceEntry
  minPrice: number
  minStore: string
  maxPrice: number
  trendPct: number | null
  totalSpent: number
}

function formatUnit(unit: string): string {
  if (unit === 'kg') return 'ק״ג'
  if (unit === 'unit') return 'יח׳'
  return unit
}

function netUnitOf(row: PriceEntry): number {
  return row.net_unit_price ?? row.price
}

function lineTotalOf(row: PriceEntry): number {
  return row.line_total ?? row.price
}

function rowKeyOf(row: PriceEntry): string {
  return row.item_key || row.name.trim().toLocaleLowerCase('he-IL')
}

function compareHe(a: string, b: string): number {
  return a.localeCompare(b, 'he-IL')
}

function compareRecentRows(a: PriceEntry, b: PriceEntry): number {
  const da = a.receipt_date || ''
  const db = b.receipt_date || ''
  if (da !== db) return db.localeCompare(da)
  return (b.recorded_at || 0) - (a.recorded_at || 0)
}

function sortGroups(groups: ProductGroup[], sortKey: SortKey): ProductGroup[] {
  const out = [...groups]
  const byName = (a: ProductGroup, b: ProductGroup) => compareHe(a.name, b.name)
  const byCount = (a: ProductGroup, b: ProductGroup) => b.entries.length - a.entries.length
  out.sort((a, b) => {
    switch (sortKey) {
      case 'price_desc':
        return netUnitOf(b.latest) - netUnitOf(a.latest) || byName(a, b)
      case 'price_asc':
        return netUnitOf(a.latest) - netUnitOf(b.latest) || byName(a, b)
      case 'total_spend_desc':
        return b.totalSpent - a.totalSpent || byName(a, b)
      case 'price_jump_desc': {
        if (a.trendPct === null && b.trendPct === null) return byName(a, b)
        if (a.trendPct === null) return 1
        if (b.trendPct === null) return -1
        return b.trendPct - a.trendPct || byName(a, b)
      }
      case 'recent':
        return compareRecentRows(a.latest, b.latest) || byName(a, b)
      case 'name_asc':
        return byName(a, b)
      case 'most_bought':
      default:
        return byCount(a, b) || byName(a, b)
    }
  })
  return out
}

function sortRows(rows: PriceEntry[], sortKey: SortKey): PriceEntry[] {
  const out = [...rows]
  const byName = (a: PriceEntry, b: PriceEntry) => compareHe(a.name, b.name)
  const counts = new Map<string, number>()
  if (sortKey === 'most_bought') {
    for (const r of rows) {
      const k = rowKeyOf(r)
      counts.set(k, (counts.get(k) ?? 0) + 1)
    }
  }
  out.sort((a, b) => {
    switch (sortKey) {
      case 'price_desc':
        return netUnitOf(b) - netUnitOf(a) || byName(a, b)
      case 'price_asc':
        return netUnitOf(a) - netUnitOf(b) || byName(a, b)
      case 'total_spend_desc':
        return lineTotalOf(b) - lineTotalOf(a) || byName(a, b)
      case 'price_jump_desc':
        return (b.discount ?? 0) - (a.discount ?? 0) || byName(a, b)
      case 'recent':
        return compareRecentRows(a, b) || byName(a, b)
      case 'name_asc':
        return byName(a, b)
      case 'most_bought':
      default: {
        const ka = rowKeyOf(a)
        const kb = rowKeyOf(b)
        const diff = (counts.get(kb) ?? 0) - (counts.get(ka) ?? 0)
        if (diff !== 0) return diff
        if (ka !== kb) return byName(a, b) || ka.localeCompare(kb)
        return compareRecentRows(a, b)
      }
    }
  })
  return out
}

export function PricesPanel({ prices, receipts, onDataChanged }: PricesPanelProps) {
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | null>(null)
  const [editingReceiptId, setEditingReceiptId] = useState<number | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('grouped')
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const [planFilter, setPlanFilter] = useState<PlanFilter>('all')
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('most_bought')

  const knownStores = useMemo(() => {
    const base = [
      'תלם מרקט',
      'רמי לוי שיווק השקמה',
      'קשת טעמים',
      'אושר עד',
      'יוחננוף',
      'חצי חינם',
      'שופרסל',
      'היפר דודו',
      'פרש מרקט',
      'ויקטורי',
      'קרפור',
    ]
    const seen = new Set(base)
    for (const r of receipts) {
      if (r.store && !seen.has(r.store)) {
        seen.add(r.store)
        base.push(r.store)
      }
    }
    return base
  }, [receipts])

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

  const grouped = useMemo<ProductGroup[]>(() => {
    const map = new Map<string, PriceEntry[]>()
    for (const row of filtered) {
      const k = rowKeyOf(row)
      const arr = map.get(k)
      if (arr) arr.push(row)
      else map.set(k, [row])
    }
    const out: ProductGroup[] = []
    for (const [key, arr] of map.entries()) {
      const sorted = [...arr].sort(compareRecentRows)
      const latest = sorted[0]
      let minEntry = sorted[0]
      let maxPrice = netUnitOf(sorted[0])
      let totalSpent = 0
      for (const e of sorted) {
        const p = netUnitOf(e)
        if (p < netUnitOf(minEntry)) minEntry = e
        if (p > maxPrice) maxPrice = p
        totalSpent += lineTotalOf(e)
      }
      // Compare latest against most recent prior trip (if any)
      let trendPct: number | null = null
      const prev = sorted.find(
        (e) =>
          (e.receipt_id !== latest.receipt_id || e.receipt_date !== latest.receipt_date) &&
          netUnitOf(e) > 0,
      )
      if (prev) {
        const pPrev = netUnitOf(prev)
        const pCur = netUnitOf(latest)
        trendPct = Math.round(((pCur - pPrev) / pPrev) * 100)
      }
      out.push({
        key,
        name: latest.name,
        unit: latest.unit,
        entries: sorted,
        latest,
        minPrice: netUnitOf(minEntry),
        minStore: minEntry.store,
        maxPrice,
        trendPct,
        totalSpent,
      })
    }
    return sortGroups(out, sortKey)
  }, [filtered, sortKey])

  const sortedRows = useMemo(() => sortRows(filtered, sortKey), [filtered, sortKey])

  const effectiveView: ViewMode = selectedReceiptId !== null ? 'rows' : viewMode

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
                הצג את כל המוצרים (מקובץ)
              </button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {receipts.map((rec) => {
              const active = selectedReceiptId === rec.id
              const plannedPct =
                rec.total_amount > 0 ? Math.round((rec.planned_total / rec.total_amount) * 100) : 0
              const unplannedPct = Math.max(0, 100 - plannedPct)
              const hasDiff = Math.abs(rec.math_diff || 0) > 0.5
              return (
                <div
                  key={rec.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedReceiptId(active ? null : rec.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedReceiptId(active ? null : rec.id)
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-4 text-right transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 font-semibold text-stone-900">
                        <span>
                          {rec.store}
                          {rec.branch ? ` · ${rec.branch}` : ''}
                        </span>
                        {hasDiff && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                            הפרש ₪{rec.math_diff.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-stone-500">
                        {rec.receipt_date || rec.week_start.slice(0, 10)}
                        {rec.receipt_no ? ` · קבלה #${rec.receipt_no}` : ''} · {rec.item_count} שורות
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-left">
                      <div className="text-lg font-bold text-stone-900">
                        ₪{rec.total_amount.toFixed(2)}
                      </div>
                      <div className="flex items-center gap-2">
                        {rec.savings > 0 && (
                          <span className="text-xs font-medium text-emerald-700">
                            חיסכון ₪{rec.savings.toFixed(2)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setEditingReceiptId(rec.id)
                          }}
                          className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          ערוך
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-stone-600">
                      <span>מתוכנן: ₪{rec.planned_total.toFixed(2)} ({plannedPct}%)</span>
                      <span>לא ברשימה: ₪{rec.unplanned_total.toFixed(2)} ({unplannedPct}%)</span>
                    </div>
                    <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-stone-200">
                      <div className="bg-emerald-500" style={{ width: `${plannedPct}%` }} />
                      <div className="bg-amber-400" style={{ width: `${unplannedPct}%` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {selectedReceiptId === null && (
              <div className="flex rounded-xl bg-stone-100 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${
                    viewMode === 'grouped'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  לפי מוצר ({grouped.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('rows')}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${
                    viewMode === 'rows'
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  כל השורות ({filtered.length})
                </button>
              </div>
            )}

            <div className="flex rounded-xl bg-stone-100 p-1 text-xs">
              {(
                [
                  ['all', 'הכל'],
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
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label dir="rtl" className="flex items-center gap-1.5 text-xs font-medium text-stone-600">
              <span>מיון:</span>
              <select
                dir="rtl"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-sm text-stone-900 focus:border-emerald-500 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="חיפוש מוצר, חנות או ברקוד..."
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none sm:w-64"
            />
          </div>
        </div>

        {effectiveView === 'grouped' ? (
          <div className="space-y-2">
            {grouped.map((g) => {
              const expanded = expandedKey === g.key
              const latestPrice = netUnitOf(g.latest)
              const hasRange = g.maxPrice - g.minPrice >= 0.05
              const showTotal = g.entries.length > 1 || sortKey === 'total_spend_desc'
              return (
                <div key={g.key} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setExpandedKey(expanded ? null : g.key)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-right hover:bg-stone-50/70"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-stone-900">{g.name}</span>
                        {g.entries.length > 1 && (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                            ×{g.entries.length}
                          </span>
                        )}
                        {g.trendPct !== null && g.trendPct !== 0 && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              g.trendPct < 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {g.trendPct < 0 ? '↓' : '↑'} {Math.abs(g.trendPct)}%
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-stone-500">
                        {hasRange ? (
                          <>
                            טווח: ₪{g.minPrice.toFixed(2)}–₪{g.maxPrice.toFixed(2)} · הכי זול:{' '}
                            <span className="font-medium text-emerald-700">{g.minStore}</span>
                          </>
                        ) : (
                          <>
                            אחרון: {g.latest.store} · {g.latest.receipt_date}
                          </>
                        )}
                        {showTotal && (
                          <>
                            {' · '}
                            <span className="font-medium text-stone-700">
                              סה״כ ₪{g.totalSpent.toFixed(2)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-left">
                      <div className="font-bold text-stone-900">
                        ₪{latestPrice.toFixed(2)}
                        {g.unit && (
                          <span className="text-xs font-normal text-stone-400">
                            /{formatUnit(g.unit)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-400">
                        {g.latest.store} · {g.latest.receipt_date}
                      </div>
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-stone-100 bg-stone-50/50 px-4 py-2.5">
                      <table className="w-full text-right text-xs">
                        <thead className="text-stone-400">
                          <tr>
                            <th className="py-1 font-medium">תאריך</th>
                            <th className="py-1 font-medium">חנות</th>
                            <th className="py-1 font-medium">שם בקבלה</th>
                            <th className="py-1 font-medium">כמות</th>
                            <th className="py-1 font-medium">נטו ליח׳</th>
                            <th className="py-1 font-medium">סה״כ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {g.entries.map((e, idx) => (
                            <tr key={`${e.receipt_id ?? 0}-${idx}`}>
                              <td className="py-1.5 text-stone-600">{e.receipt_date || '—'}</td>
                              <td className="py-1.5 font-medium text-stone-800">{e.store || '—'}</td>
                              <td className="py-1.5 text-stone-500">{e.receipt_name || e.name}</td>
                              <td className="py-1.5 text-stone-600">
                                {[e.quantity, formatUnit(e.unit)].filter(Boolean).join(' ')}
                              </td>
                              <td className="py-1.5 font-semibold text-stone-900">
                                ₪{netUnitOf(e).toFixed(2)}
                              </td>
                              <td className="py-1.5 text-stone-700">
                                ₪{lineTotalOf(e).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            })}
            {grouped.length === 0 && (
              <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-400">
                לא נמצאו מוצרים תואמים לחיפוש.
              </div>
            )}
          </div>
        ) : (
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
                {sortedRows.map((row, idx) => {
                  const netUnit = netUnitOf(row)
                  const listUnit = row.list_unit_price ?? netUnit
                  const hasPromo = (row.discount ?? 0) > 0 && listUnit > netUnit
                  const lineTotal = lineTotalOf(row)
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
                {sortedRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-stone-400">
                      לא נמצאו שורות תואמות לחיפוש.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingReceiptId !== null && (
        <ReceiptEditorModal
          receiptId={editingReceiptId}
          knownStores={knownStores}
          onClose={() => setEditingReceiptId(null)}
          onSaved={() => {
            setEditingReceiptId(null)
            onDataChanged()
          }}
        />
      )}
    </div>
  )
}
