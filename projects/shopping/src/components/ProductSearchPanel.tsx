import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MarketSearchProduct, MarketSearchResponse } from '../types/shopping'
import { searchMarket } from '../lib/api'

const RADIUS_OPTIONS = [3, 5, 8, 10, 15] as const

type SortMode = 'unit' | 'price'

function fmtMoney(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—'
  return `₪${n.toFixed(2)}`
}

function fmtKm(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return ''
  return `${n.toFixed(1)} ק״מ`
}

function basisLabel(basis: MarketSearchProduct['basis']): string {
  if (basis === 'kg') return 'לק״ג'
  if (basis === 'l') return 'לליטר'
  return ''
}

function fmtSyncTime(iso: string | null): string {
  if (!iso) return 'טרם סונכרן'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('he-IL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

/** Keep ?tab=search&q=... in the address bar so a link (or a bot) can open a ready search. */
function syncUrl(q: string, radiusKm: number) {
  try {
    const url = new URL(window.location.href)
    url.searchParams.set('tab', 'search')
    if (q) url.searchParams.set('q', q)
    else url.searchParams.delete('q')
    if (radiusKm !== 10) url.searchParams.set('radius_km', String(radiusKm))
    else url.searchParams.delete('radius_km')
    window.history.replaceState(null, '', url.toString())
  } catch {
    // ignore
  }
}

export function ProductSearchPanel() {
  const initial = useMemo(() => {
    try {
      const sp = new URLSearchParams(window.location.search)
      const rad = Number(sp.get('radius_km') || '10')
      return {
        q: (sp.get('q') || '').trim(),
        radiusKm: RADIUS_OPTIONS.includes(rad as (typeof RADIUS_OPTIONS)[number]) ? rad : 10,
      }
    } catch {
      return { q: '', radiusKm: 10 }
    }
  }, [])

  const [input, setInput] = useState(initial.q)
  const [query, setQuery] = useState(initial.q)
  const [radiusKm, setRadiusKm] = useState<number>(initial.radiusKm)
  const [includePet, setIncludePet] = useState(false)
  const [sortMode, setSortMode] = useState<SortMode>('unit')
  const [data, setData] = useState<MarketSearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    syncUrl(query, radiusKm)
    if (query.length < 2) {
      setData(null)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    searchMarket(query, radiusKm, { includePet, limit: 40 })
      .then((res) => {
        if (!cancelled) {
          setData(res)
          setExpanded(null)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'שגיאה בחיפוש')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [query, radiusKm, includePet])

  const onSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      setQuery(input.replace(/\s+/g, ' ').trim())
    },
    [input],
  )

  const products = useMemo(() => {
    const list = [...(data?.products ?? [])]
    if (sortMode === 'price') {
      list.sort((a, b) => Number(b.match_all) - Number(a.match_all) || a.min_price - b.min_price)
    }
    return list
  }, [data, sortMode])

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-bold text-stone-900">חיפוש מוצר בכל הסופרים באזור</h2>
        <p className="text-xs text-stone-500">
          מחפש בקטלוג המחירים המלא של הסופרים הקרובים — גם מוצרים שמעולם לא קנינו.
          {data && ` עודכן: ${fmtSyncTime(data.last_sync_at)}`}
          {data?.store_count ? ` · ${data.store_count} סניפים` : ''}
        </p>

        <form onSubmit={onSubmit} className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="למשל: סלמון טרי, חלב 3%, במבה"
            aria-label="שם מוצר לחיפוש"
            className="min-w-0 flex-1 rounded-xl border border-stone-300 px-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            disabled={input.trim().length < 2}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            חפש
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-600">
          <label className="flex items-center gap-1.5">
            רדיוס
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="rounded-lg border border-stone-300 px-2 py-1"
            >
              {RADIUS_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r} ק״מ
                </option>
              ))}
            </select>
          </label>
          <div className="flex rounded-lg bg-stone-100 p-0.5">
            {(
              [
                ['unit', 'זול לק״ג/ליטר'],
                ['price', 'זול למוצר'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSortMode(id)}
                className={`rounded-md px-2.5 py-1 ${sortMode === id ? 'bg-white font-semibold shadow-xs' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={includePet} onChange={(e) => setIncludePet(e.target.checked)} />
            כולל מזון לחיות
          </label>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">מחפש...</div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
      ) : !data ? null : products.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          לא נמצאו מוצרים עבור "{data.query}" ברדיוס {data.radius_km} ק״מ.
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-stone-500">
            {data.total_products ?? products.length} מוצרים
            {data.relaxed && data.relaxed_to && ` · אין התאמה לכל המילים, מוצגות תוצאות עבור "${data.relaxed_to}"`}
            {' · '}המחיר כולל מבצעים ליחידה אחת; מבצעי כמות ומועדון מוצגים כהערה.
          </p>
          {products.map((p) => {
            const isOpen = expanded === p.barcode
            const c = p.cheapest
            return (
              <div
                key={p.barcode}
                className={`rounded-2xl border bg-white ${p.match_all ? 'border-stone-200' : 'border-dashed border-stone-200 opacity-80'}`}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : p.barcode)}
                  className="flex w-full flex-wrap items-start justify-between gap-3 p-4 text-right"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-stone-900">{p.name}</div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {[p.size_label, p.manufacturer, `${p.store_count} סניפים`].filter(Boolean).join(' · ')}
                    </div>
                    <div className="mt-1.5 text-xs text-emerald-800">
                      הכי זול: <span className="font-semibold">{c.chain_name}</span> {c.store_name}
                      {c.distance_km !== null && ` (${fmtKm(c.distance_km)})`}
                      {c.promo_price !== null && c.promo_description && (
                        <span className="mr-1 rounded bg-rose-100 px-1.5 py-0.5 text-rose-700">מבצע</span>
                      )}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-lg font-bold text-stone-900">
                      {fmtMoney(p.min_price)}
                      {p.is_weighted && <span className="text-xs font-normal text-stone-500"> לק״ג</span>}
                    </div>
                    {p.min_price_per_unit !== null && !p.is_weighted && (
                      <div className="text-xs text-stone-500">
                        {fmtMoney(p.min_price_per_unit)} {basisLabel(p.basis)}
                      </div>
                    )}
                    {p.max_price > p.min_price && (
                      <div className="text-[11px] text-stone-400">עד {fmtMoney(p.max_price)}</div>
                    )}
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-stone-100 px-4 pb-4">
                    <table className="mt-2 w-full text-sm">
                      <thead>
                        <tr className="text-xs text-stone-500">
                          <th className="py-1 text-right font-medium">סניף</th>
                          <th className="py-1 text-right font-medium">מרחק</th>
                          <th className="py-1 text-left font-medium">מחיר</th>
                          <th className="py-1 text-left font-medium">{basisLabel(p.basis) || 'ליחידה'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.offers.map((o) => (
                          <tr key={`${o.chain}:${o.store_id}`} className="border-t border-stone-50 align-top">
                            <td className="py-1.5">
                              <div>
                                <span className="font-medium">{o.chain_name}</span> {o.store_name}
                              </div>
                              {o.address && <div className="text-[11px] text-stone-400">{o.address}</div>}
                              {o.promo_description && (
                                <div className="text-[11px] text-rose-600">🏷 {o.promo_description}</div>
                              )}
                            </td>
                            <td className="py-1.5 text-xs text-stone-500">{fmtKm(o.distance_km)}</td>
                            <td className="py-1.5 text-left">
                              {o.promo_price !== null ? (
                                <>
                                  <span className="font-semibold text-rose-700">{fmtMoney(o.promo_price)}</span>{' '}
                                  <s className="text-xs text-stone-400">{fmtMoney(o.price)}</s>
                                </>
                              ) : (
                                fmtMoney(o.price)
                              )}
                            </td>
                            <td className="py-1.5 text-left text-xs text-stone-500">{fmtMoney(o.price_per_unit)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {p.store_count > p.offers.length && (
                      <p className="mt-2 text-[11px] text-stone-400">
                        מוצגים {p.offers.length} הסניפים הזולים מתוך {p.store_count}.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
