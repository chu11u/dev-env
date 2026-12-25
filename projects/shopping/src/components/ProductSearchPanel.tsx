import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { searchMarket } from '../lib/api'
import type { MarketSearchResponse } from '../types/shopping'
import ProductSearchResultCard from './ProductSearchResultCard'

const RADIUS_OPTIONS = [3, 5, 8, 10, 15]
const DEFAULT_RADIUS_KM = 10
const DEBOUNCE_MS = 350
const RESULT_LIMIT = 40
const MIN_QUERY_LENGTH = 2

type SortMode = 'server' | 'unit'

function readParam(key: string): string {
  try {
    return new URLSearchParams(window.location.search).get(key) ?? ''
  } catch {
    return ''
  }
}

function initialQuery(): string {
  return readParam('q')
}

function initialRadius(): number {
  const parsed = Number(readParam('radius_km'))
  return RADIUS_OPTIONS.includes(parsed) ? parsed : DEFAULT_RADIUS_KM
}

function syncUrl(query: string, radiusKm: number): void {
  try {
    const params = new URLSearchParams(window.location.search)
    params.set('tab', 'search')
    if (query.trim()) params.set('q', query)
    else params.delete('q')
    if (radiusKm === DEFAULT_RADIUS_KM) params.delete('radius_km')
    else params.set('radius_km', String(radiusKm))
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
  } catch {
    // ignore history errors
  }
}

function formatSyncedAt(value: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function describeError(err: unknown): string {
  const message = err instanceof Error ? err.message : ''
  if (message.includes('429')) return 'יותר מדי חיפושים, נסו שוב בעוד דקה'
  return message || 'שגיאה בחיפוש'
}

export function ProductSearchPanel() {
  const [query, setQuery] = useState(initialQuery)
  const [radiusKm, setRadiusKm] = useState(initialRadius)
  const [includePet, setIncludePet] = useState(false)
  const [sortMode, setSortMode] = useState<SortMode>('server')
  const [response, setResponse] = useState<MarketSearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const runSearch = useCallback(async (q: string, radius: number, pet: boolean) => {
    abortRef.current?.abort()
    const trimmed = q.trim()
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResponse(null)
      setLoading(false)
      setError(null)
      return
    }
    const controller = new AbortController()
    abortRef.current = controller
    setLoading(true)
    setError(null)
    try {
      const res = await searchMarket(trimmed, radius, {
        includePet: pet,
        limit: RESULT_LIMIT,
        signal: controller.signal,
      })
      setResponse(res)
    } catch (err) {
      if (!controller.signal.aborted) setError(describeError(err))
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runSearch(query, radiusKm, includePet)
    }, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [query, radiusKm, includePet, runSearch])

  useEffect(() => {
    syncUrl(query, radiusKm)
  }, [query, radiusKm])

  useEffect(() => () => abortRef.current?.abort(), [])

  const products = useMemo(() => {
    const list = response?.products ?? []
    if (sortMode === 'server') return list
    return [...list].sort((a, b) => {
      if (a.match_all !== b.match_all) return a.match_all ? -1 : 1
      return a.min_price - b.min_price
    })
  }, [response, sortMode])

  const syncedAt = formatSyncedAt(response?.last_sync_at ?? null)
  const activeQuery = response?.query ?? query.trim()
  const activeRadius = response?.radius_km ?? radiusKm

  return (
    <div className="grid gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void runSearch(query, radiusKm, includePet)
        }}
        className="rounded-2xl border border-stone-200 bg-white p-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="למשל: סלמון טרי, חלב 3%, במבה"
            className="min-w-0 flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
          <select
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
          >
            {RADIUS_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r} ק״מ
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white"
          >
            חפש
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-600">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includePet}
              onChange={(e) => setIncludePet(e.target.checked)}
            />
            כולל מזון לחיות
          </label>
          <label className="flex items-center gap-2">
            מיון:
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-xl border border-stone-300 px-2 py-1 text-xs"
            >
              <option value="server">זול לק״ג/ליטר</option>
              <option value="unit">זול למוצר</option>
            </select>
          </label>
        </div>
      </form>

      {response && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          {syncedAt && <span>עודכן: {syncedAt}</span>}
          {response.store_count !== undefined && <span>{response.store_count} סניפים</span>}
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
          מחפש...
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {response && !loading && !error && products.length === 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
          לא נמצאו מוצרים עבור "{activeQuery}" ברדיוס {activeRadius} ק״מ.
        </div>
      )}

      {response?.relaxed && response.relaxed_to && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          אין התאמה לכל המילים, מוצגות תוצאות עבור "{response.relaxed_to}"
        </div>
      )}

      {products.map((product) => (
        <ProductSearchResultCard
          key={product.barcode}
          product={product}
          expanded={expanded === product.barcode}
          onToggle={() => setExpanded(expanded === product.barcode ? null : product.barcode)}
        />
      ))}
    </div>
  )
}
