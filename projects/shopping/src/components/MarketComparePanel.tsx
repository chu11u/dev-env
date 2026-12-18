import { useEffect, useState } from 'react'
import type {
  MarketCompareResponse,
  MarketCompareStore,
  MarketPromo,
  ReceiptSummary,
} from '../types/shopping'
import { fetchMarketCompare, fetchMarketPromos } from '../lib/api'

interface MarketComparePanelProps {
  receipts: ReceiptSummary[]
}

const RADIUS_OPTIONS = [3, 5, 8, 10, 15] as const

function fmtMoney(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'
  return `₪${n.toFixed(2)}`
}

function fmtSyncTime(iso: string | null): string {
  if (!iso) return 'טרם סונכרן'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('he-IL', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function MarketComparePanel({ receipts }: MarketComparePanelProps) {
  const [radiusKm, setRadiusKm] = useState<number>(10)
  const [mode, setMode] = useState<'receipt' | 'current'>(receipts.length > 0 ? 'receipt' : 'current')
  const [selectedReceiptId, setSelectedReceiptId] = useState<number | undefined>(receipts[0]?.id)
  const [expandedKey, setExpandedKey] = useState<string | null>(null)
  const [data, setData] = useState<MarketCompareResponse | null>(null)
  const [promos, setPromos] = useState<MarketPromo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [cmp, pr] = await Promise.all([
          fetchMarketCompare(radiusKm, mode, mode === 'receipt' ? selectedReceiptId : undefined),
          fetchMarketPromos(radiusKm, 30),
        ])
        if (cancelled) return
        setData(cmp)
        setPromos(pr.promos || [])
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'שגיאה בטעינת השוואת סופרים')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [radiusKm, mode, selectedReceiptId])

  const stores = data?.stores ?? []
  const bestStore: MarketCompareStore | null = stores[0] ?? null

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900">השוואת סופרים באזור</h2>
            <p className="text-xs text-stone-500">
              מחירים ומבצעים רשמיים (חוק המזון) ברדיוס מהבית · עדכון אחרון:{' '}
              <span className="font-medium text-stone-700">{fmtSyncTime(data?.last_sync_at ?? null)}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode toggle */}
            <div className="flex rounded-xl bg-stone-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => setMode('receipt')}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  mode === 'receipt'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                השוואת קבלה
              </button>
              <button
                type="button"
                onClick={() => setMode('current')}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  mode === 'current'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                הרשימה השבועית (Bring!)
              </button>
            </div>
          </div>
        </div>

        {/* Radius pills + receipt selector */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-stone-600">מרחק מהבית:</span>
            {RADIUS_OPTIONS.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadiusKm(km)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  radiusKm === km
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                עד {km} ק״מ
              </button>
            ))}
          </div>

          {mode === 'receipt' && receipts.length > 0 && (
            <select
              value={selectedReceiptId ?? receipts[0].id}
              onChange={(e) => setSelectedReceiptId(Number(e.target.value))}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-800"
            >
              {receipts.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.store} ({r.receipt_date}) · {fmtMoney(r.total_amount)}
                </option>
              ))}
            </select>
          )}
        </div>

        {data && (
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-stone-500">
            <span>
              פריטים בסל: <strong className="text-stone-800">{data.total_items}</strong>
            </span>
            <span>·</span>
            <span>
              ממופים לברקוד: <strong className="text-stone-800">{data.mapped_items}</strong>
            </span>
            <span>·</span>
            <span>
              סופרים בטווח: <strong className="text-stone-800">{stores.length}</strong>
            </span>
            {data.receipt && (
              <>
                <span>·</span>
                <span>
                  קבלה מקורית:{' '}
                  <strong className="text-stone-800">
                    {data.receipt.store} {fmtMoney(data.receipt.total_amount)}
                  </strong>
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          מחשב השוואת מחירים בין הסופרים באזור...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      ) : stores.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          {mode === 'current' && (data?.mapped_items ?? 0) === 0 ? (
            <>
              אין כרגע פריטים עם ברקוד מוכר ברשימת Bring! הפעילה (או שהרשימה ריקה לאחר הקנייה).
              נסה לעבור ל־<strong>״השוואת קבלה״</strong> או להרחיב את רדיוס המרחק.
            </>
          ) : (
            <>
              הסנכרון הראשוני של הסופרים עדיין רץ ברקע או שאין סופרים מסונכרנים בטווח {radiusKm} ק״מ.
              רענן בעוד דקה או הגדל את הרדיוס.
            </>
          )}
        </div>
      ) : (
        <>
          {/* Ranked stores */}
          <div className="space-y-3">
            {stores.map((st, idx) => {
              const key = `${st.chain}:${st.store_id}`
              const expanded = expandedKey === key
              const isWinner = idx === 0
              const diffBest = bestStore ? st.promo_total - bestStore.promo_total : 0

              return (
                <div
                  key={key}
                  className={`rounded-2xl border bg-white transition ${
                    isWinner ? 'border-emerald-400 ring-1 ring-emerald-200' : 'border-stone-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedKey(expanded ? null : key)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 p-4 text-right"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isWinner
                              ? 'bg-emerald-600 text-white'
                              : 'bg-stone-100 text-stone-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="font-bold text-stone-900">
                          {st.chain_name} — {st.store_name}
                        </span>
                        {isWinner && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            הכי משתלם
                          </span>
                        )}
                        {st.distance_km !== null && (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-600">
                            {st.distance_km} ק״מ
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-stone-500">
                        <span>{st.city_name}{st.address ? ` · ${st.address}` : ''}</span>
                        <span>·</span>
                        <span>
                          נמצאו {st.matched_count}/{st.mapped_count} פריטים ({st.coverage_pct}%)
                        </span>
                        {st.promo_savings > 0 && (
                          <>
                            <span>·</span>
                            <span className="font-medium text-emerald-700">
                              מבצעים: -{fmtMoney(st.promo_savings)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-left">
                      <div className="text-lg font-bold text-stone-900">{fmtMoney(st.promo_total)}</div>
                      {st.promo_savings > 0 && (
                        <div className="text-[11px] text-stone-400 line-through">
                          מדף {fmtMoney(st.shelf_total)}
                        </div>
                      )}
                      {st.delta_vs_paid !== null ? (
                        <div
                          className={`text-xs font-medium ${
                            st.delta_vs_paid < -0.5
                              ? 'text-emerald-700'
                              : st.delta_vs_paid > 0.5
                                ? 'text-rose-600'
                                : 'text-stone-500'
                          }`}
                        >
                          {st.delta_vs_paid > 0 ? '+' : ''}
                          {st.delta_vs_paid.toFixed(2)}₪ מול הקבלה
                        </div>
                      ) : !isWinner && diffBest > 0 ? (
                        <div className="text-xs text-stone-500">+{fmtMoney(diffBest)} מהזול</div>
                      ) : null}
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-stone-100 px-4 pb-4 pt-3">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead>
                            <tr className="border-b border-stone-200 text-stone-500">
                              <th className="py-2 font-medium">מוצר</th>
                              <th className="py-2 font-medium">כמות</th>
                              <th className="py-2 font-medium">מחיר בסניף</th>
                              {mode === 'receipt' && <th className="py-2 font-medium">שולם בקבלה</th>}
                              <th className="py-2 font-medium">מבצע פעיל</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {st.lines.map((ln) => {
                              const diff =
                                ln.paid_line_total !== null ? ln.promo_total - ln.paid_line_total : null
                              return (
                                <tr key={`${ln.barcode}-${ln.name}`}>
                                  <td className="py-2">
                                    <div className="font-medium text-stone-900">{ln.name}</div>
                                    <div className="text-[11px] text-stone-400">{ln.store_item_name}</div>
                                  </td>
                                  <td className="py-2 text-stone-600">
                                    {ln.quantity} {ln.unit === 'kg' ? 'ק״ג' : 'יח׳'}
                                  </td>
                                  <td className="py-2 font-semibold text-stone-900">
                                    {fmtMoney(ln.promo_total)}
                                    {ln.promo_total < ln.shelf_total && (
                                      <span className="mr-1.5 text-[11px] font-normal text-stone-400 line-through">
                                        {fmtMoney(ln.shelf_total)}
                                      </span>
                                    )}
                                  </td>
                                  {mode === 'receipt' && (
                                    <td className="py-2">
                                      <span>{fmtMoney(ln.paid_line_total)}</span>
                                      {diff !== null && Math.abs(diff) >= 0.05 && (
                                        <span
                                          className={`mr-1.5 text-[11px] font-medium ${
                                            diff < 0 ? 'text-emerald-700' : 'text-rose-600'
                                          }`}
                                        >
                                          ({diff > 0 ? '+' : ''}
                                          {diff.toFixed(2)})
                                        </span>
                                      )}
                                    </td>
                                  )}
                                  <td className="py-2 text-emerald-700">
                                    {ln.promo_applied || ln.promos[0] || '—'}
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                      {st.missing_items.length > 0 && (
                        <p className="mt-3 text-[11px] text-stone-400">
                          לא נמצא ברקוד תואם בסניף ({st.missing_items.length}):{' '}
                          {st.missing_items.slice(0, 12).join(', ')}
                          {st.missing_items.length > 12 ? '...' : ''}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Promo radar */}
      {promos.length > 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h3 className="text-base font-bold text-stone-900">
            מבצעים פעילים על המוצרים שלכם ({promos.length})
          </h3>
          <p className="mt-0.5 text-xs text-stone-500">
            מבצעים שנמצאו בסופרים עד {radiusKm} ק״מ על ברקודים שקניתם
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {promos.slice(0, 16).map((p, i) => (
              <div
                key={`${p.chain}-${p.store_id}-${p.barcode}-${i}`}
                className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-stone-900">{p.canonical_name}</div>
                    <div className="text-xs font-medium text-emerald-800">{p.promo_description}</div>
                  </div>
                  {p.shelf_price !== null && (
                    <span className="shrink-0 rounded-lg bg-white px-2 py-0.5 text-xs text-stone-600">
                      מדף {fmtMoney(p.shelf_price)}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500">
                  <span>
                    {p.chain_name} {p.store_name}
                    {p.distance_km !== null ? ` · ${p.distance_km} ק״מ` : ''}
                  </span>
                  {p.end_date && <span>עד {p.end_date}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
