import type { WeekDetail } from '../types/shopping'
import { formatWeekLabel } from '../lib/format'

interface WeekListProps {
  weeks: WeekDetail[]
  selectedWeekStart: string | null
  onSelect: (weekStart: string) => void
}

export function WeekList({ weeks, selectedWeekStart, onSelect }: WeekListProps) {
  if (weeks.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">
        עדיין אין שבועות סגורים. הסנאפשוט הראשון יישמר בסגירת השבוע הבאה (יום ראשון 06:00).
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
        שבועות ({weeks.length})
      </h2>
      <ul className="space-y-2">
        {weeks.map((week) => {
          const active = week.week_start === selectedWeekStart
          return (
            <li key={week.week_start}>
              <button
                type="button"
                onClick={() => onSelect(week.week_start)}
                className={`w-full rounded-xl border p-3.5 text-right transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-stone-900">
                      שבוע {formatWeekLabel(week.week_start)}
                    </span>
                    {week.in_progress && (
                      <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-800">
                        השבוע
                      </span>
                    )}
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                    {week.bought_count} נקנו
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-stone-500">
                  <span>שאריות: {week.leftover_count}</span>
                  <span>·</span>
                  <span>לשבוע הבא: {week.queued_count}</span>
                  {week.removed_count > 0 && (
                    <>
                      <span>·</span>
                      <span>הוסרו: {week.removed_count}</span>
                    </>
                  )}
                  {(week.receipt_total ?? 0) > 0 && (
                    <>
                      <span>·</span>
                      <span className="font-medium text-stone-700">
                        ₪{(week.receipt_total ?? 0).toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
