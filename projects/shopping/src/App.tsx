import { useEffect, useState } from 'react'
import type { PriceEntry, ReceiptSummary, WeekDetail as WeekDetailModel } from './types/shopping'
import { fetchHistory, fetchPrices, fetchReceipts } from './lib/api'
import { WeekList } from './components/WeekList'
import { WeekDetail } from './components/WeekDetail'
import { InsightsPanel } from './components/InsightsPanel'
import { PricesPanel } from './components/PricesPanel'
import { MarketComparePanel } from './components/MarketComparePanel'
import { ItemHistoryModal } from './components/ItemHistoryModal'
import { ProductSearchPanel } from './components/ProductSearchPanel'

type TabId = 'weeks' | 'insights' | 'prices' | 'market' | 'search'

const TAB_IDS: readonly TabId[] = ['weeks', 'insights', 'prices', 'market', 'search']

/** ?tab=search&q=סלמון opens straight into a product search (shareable / bot-friendly link). */
function initialTab(): TabId {
  try {
    const sp = new URLSearchParams(window.location.search)
    const t = sp.get('tab') as TabId | null
    if (t && TAB_IDS.includes(t)) return t
    if (sp.get('q')) return 'search'
  } catch {
    // ignore
  }
  return 'weeks'
}

export function App() {
  const [tab, setTab] = useState<TabId>(initialTab)
  const [mode, setMode] = useState<'live' | 'fixture'>('fixture')
  const [weeks, setWeeks] = useState<WeekDetailModel[]>([])
  const [prices, setPrices] = useState<PriceEntry[]>([])
  const [receipts, setReceipts] = useState<ReceiptSummary[]>([])
  const [selectedWeekStart, setSelectedWeekStart] = useState<string | null>(null)
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const [hist, pr, rec] = await Promise.all([
          fetchHistory(52),
          fetchPrices(500),
          fetchReceipts(52),
        ])
        if (cancelled) return
        setMode(hist.mode)
        setWeeks(hist.weeks)
        setPrices(pr.prices)
        setReceipts(rec.receipts)
        setSelectedWeekStart((prev) => prev ?? hist.weeks[0]?.week_start ?? null)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'שגיאה בטעינת הנתונים')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [refreshTick])

  const selectedWeek = weeks.find((w) => w.week_start === selectedWeekStart) ?? null

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold text-stone-900">היסטוריית קניות</h1>
            <p className="text-xs text-stone-500">מעקב רשימות Bring! שבועיות, תובנות וצריכה</p>
          </div>
          <div className="flex items-center gap-2">
            {mode === 'fixture' && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                מצב דמו (נתוני דוגמה)
              </span>
            )}
            <nav className="flex rounded-xl bg-stone-100 p-1 text-sm">
              {(
                [
                  ['weeks', 'שבועות'],
                  ['insights', 'תובנות'],
                  ['prices', 'מחירים'],
                  ['market', 'השוואת סופרים'],
                  ['search', 'חיפוש מוצר'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`rounded-lg px-3.5 py-1.5 font-medium transition ${
                    tab === id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {tab === 'search' ? (
          <ProductSearchPanel />
        ) : loading ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            טוען היסטוריית קניות...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : tab === 'weeks' ? (
          <div className="grid gap-6 md:grid-cols-[300px_1fr]">
            <WeekList
              weeks={weeks}
              selectedWeekStart={selectedWeekStart}
              onSelect={setSelectedWeekStart}
            />
            <WeekDetail week={selectedWeek} onSelectItem={setSelectedItem} />
          </div>
        ) : tab === 'insights' ? (
          <InsightsPanel weeks={weeks} prices={prices} />
        ) : tab === 'prices' ? (
          <PricesPanel
            prices={prices}
            receipts={receipts}
            onDataChanged={() => setRefreshTick((t) => t + 1)}
          />
        ) : (
          <MarketComparePanel receipts={receipts} />
        )}
      </main>

      {selectedItem && (
        <ItemHistoryModal
          itemName={selectedItem}
          weeks={weeks}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  )
}
