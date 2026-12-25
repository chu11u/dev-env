import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { searchMarket } from '../lib/api'
import type { MarketSearchResponse } from '../types/shopping'
import ProductSearchResultCard from './ProductSearchResultCard'

const RADIUS_OPTIONS = [3, 5, 8, 10, 15]
const DEFAULT_RADIUS = 10
const SEARCH_LIMIT = 40
const DEBOUNCE_MS = 350
const MIN_QUERY = 2

function readParam(key: string): string {
  try {
    return new URLSearchParams(window.location.search).get(key) || ''
  } catch {
    return ''
  }
}

function initialQuery(): string {
  return readParam('q')
}

function initialRadius(): number {
  const raw = Number(readParam('radius_km'))
  return RADIUS_OPTIONS.includes(raw) ? raw : DEFAULT_RADIUS
}

function formatSyncedAt(value: string | null | undefined): string | null {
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

export function ProductSearchPanel() {
  const [query, setQuery] = useState(initialQuery)
  const [radiusKm, setRadiusKm] = useState(initialRadius)
  const [includePet, setIncludePet] = useState(false)
  const [sortMode, setSortMode] = useState<'server' | 'unit'>('server')
  const [result, setResult] = useState<MarketSearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  const runSearch = useCallback(async (term: string, km: number, pet: boolean) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    setError(null)
    try {
      const data = await searchMarket(term, km, {
        includePet: pet,
        limit: SEARCH_LIMIT,
        signal: controller.signal,
      })
      setResult(data)
    } catch (err) {
      if (controller.signal.aborted) return
      const message = err instanceof Error ? err.message : ''
      setError(
        message.includes('429')
          ? 'יותר מדי חיפושים, נסו שוב בעוד דקה'
          : message || 'שגיאה בחיפוש המוצרים',
      )
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const term = query.trim()
    if (term.length < MIN_QUERY) {
      controllerRef.current?.abort()
      controllerRef.current = null
      setResult(null)
      setError(null)
      setLoading(false)
      return
    }
    const timer = window.setTimeout(() => {
      void runSearch(term, radiusKm, includePet)
    }, DEBOUNCE_MS)
    return () => {
      window.clearTimeout(timer)
      controllerRef.current?.abort()
    }
  }, [query, radiusKm, includePet, runSearch])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    params.set('tab', 'search')
    const term = query.trim()
    if (term) params.set('q', term)
    else params.delete('q')
    if (radiusKm === DEFAULT_RADIUS) params.delete('radius_km')
    else params.set('radius_km', String(radiusKm))
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
  }, [query, radiusKm])

  const products = useMemo(() => {
    const list = result?.products ?? []
    if (sortMode === 'server') return list
    return [...list].sort((a, b) => {
      if (a.match_all !== b.match_all) return a.match_all ? -1 : 1
      return a.min_price - b.min_price
    })
  }, [result, sortMode])

  const syncedAt = formatSyncedAt(result?.last_sync_at)
  const activeQuery = result?.query ?? query.trim()
  const activeRadius = result?.radius_km ?? radiusKm
  const canSubmit = query.trim().length >= MIN_QUERY

  return (
    <div className="grid gap-4">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!canSubmit) return
          void runSearch(query.trim(), radiusKm, includePet)
        }}
        className="rounded-2xl border border-stone-200 bg-white p-4"
      >
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor="product-search" className="block text-xs text-stone-500">
              חיפוש מוצר
            </label>
            <input
              id="product-search"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="למשל: סלמון טרי, חלב 3%, במבה"
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="search-radius" className="block text-xs text-stone-500">
              רדיוס
            </label>
            <select
              id="search-radius"
              value={radiusKm}
              onChange={(event) => setRadiusKm(Number(event.target.value))}
              className="mt-1 rounded-xl border border-stone-200 px-3 py-2 text-sm"
            >
              {RADIUS_OPTIONS.map((km) => (
                <option key={km} value={km}>
                  {km} ק״מ
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={!canSubmit}
            className={`rounded-xl px-4 py-2 text-sm font-medium text-white ${
              canSubmit ? 'bg-stone-900' : 'cursor-not-allowed bg-stone-300'
            }`}
          >
            חפש
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-600">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includePet}
              onChange={(event) => setIncludePet(event.target.checked)}
            />
            כולל מזון לחיות
          </label>
          <div className="flex items-center gap-2">
            <span>מיון:</span>
            <button
              type="button"
              onClick={() => setSortMode('server')}
              className={`rounded-lg px-2 py-1 ${
                sortMode === 'server' ? 'bg-stone-200 text-stone-900' : 'text-stone-600'
              }`}
            >
              זול לק״ג/ליטר
            </button>
            <button
              type="button"
              onClick={() => setSortMode('unit')}
              className={`rounded-lg px-2 py-1 ${
                sortMode === 'unit' ? 'bg-stone-200 text-stone-900' : 'text-stone-600'
              }`}
            >
              זול למוצר
            </button>
          </div>
        </div>
      </form>

      {result && (
        <div className="flex flex-wrap items-center gap-3 px-1 text-xs text-stone-500">
          {syncedAt && <span>עודכן: {syncedAt}</span>}
          {result.store_count !== undefined && <span>{result.store_count} סניפים</span>}
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
          מחפש...
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && result && products.length === 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-500">
          לא נמצאו מוצרים עבור "{activeQuery}" ברדיוס {activeRadius} ק״מ.
        </div>
      )}

      {result && result.relaxed && result.relaxed_to && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          אין התאמה לכל המילים, מוצגות תוצאות עבור "{result.relaxed_to}"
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

export default ProductSearchPanel
