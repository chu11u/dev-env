import { useEffect, useRef } from 'react'
import type { WeekDetail as WeekDetailModel, WeekItem } from '../types/shopping'
import { formatWeekLabel, sourceLabel } from '../lib/format'
import { normalizeItemKey } from '../lib/analytics'

export interface ItemHistoryModalProps {
  itemName: string
  weeks: WeekDetailModel[]
  onClose: () => void
}

type Status = 'bought' | 'leftover' | 'queued' | 'removed'

const STATUS_META: Record<Status, { label: string; badge: string }> = {
  bought: { label: 'נקנה', badge: 'bg-emerald-100 text-emerald-800' },
  leftover: { label: 'נשאר', badge: 'bg-amber-100 text-amber-800' },
  queued: { label: 'לשבוע הבא', badge: 'bg-indigo-100 text-indigo-800' },
  removed: { label: 'הוסר', badge: 'bg-stone-200 text-stone-700' },
}

const STATUSES: Status[] = ['bought', 'leftover', 'queued', 'removed']

interface Occurrence {
  weekStart: string
  status: Status
  item: WeekItem
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function ItemHistoryModal({ itemName, weeks, onClose }: ItemHistoryModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeButtonRef.current?.focus()

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      previouslyFocused?.focus()
    }
  }, [onClose])

  const key = normalizeItemKey(itemName)
  const occurrences: Occurrence[] = []
  const sortedWeeks = [...weeks].sort((a, b) => a.week_start.localeCompare(b.week_start))
  for (const week of sortedWeeks) {
    for (const status of STATUSES) {
      for (const item of week[status]) {
        if (normalizeItemKey(item.name) === key) {
          occurrences.push({ weekStart: week.week_start, status, item })
        }
      }
    }
  }

  const count = (s: Status) => occurrences.filter((o) => o.status === s).length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-label={`היסטוריית ${itemName}`}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">{itemName}</h2>
            <p className="text-xs text-stone-500">היסטוריית הפריט לאורך השבועות</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="סגור"
            className="rounded-lg px-2.5 py-1 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-emerald-50 p-3">
            <div className="text-xs text-emerald-700">נקנה</div>
            <div className="text-xl font-bold text-emerald-900">{count('bought')}</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <div className="text-xs text-amber-700">נשאר</div>
            <div className="text-xl font-bold text-amber-900">{count('leftover')}</div>
          </div>
          <div className="rounded-xl bg-stone-100 p-3">
            <div className="text-xs text-stone-600">הוסר</div>
            <div className="text-xl font-bold text-stone-800">{count('removed')}</div>
          </div>
        </div>

        <section className="mt-4 rounded-2xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-stone-800">שבוע אחר שבוע</h3>
          {occurrences.length === 0 ? (
            <p className="text-xs text-stone-400">לא נמצאו הופעות של הפריט.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {occurrences.map((o, idx) => {
                const src = sourceLabel(o.item.source)
                const meta = STATUS_META[o.status]
                return (
                  <li
                    key={`${o.weekStart}-${o.status}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-stone-900">
                        {formatWeekLabel(o.weekStart)}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                      {o.item.specification && (
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                          {o.item.specification}
                        </span>
                      )}
                      {src && (
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-500">
                          {src}
                        </span>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <p className="mt-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 text-center text-xs text-stone-500">
          היסטוריית מחירים תתווסף בהמשך.
        </p>
      </div>
    </div>
  )
}