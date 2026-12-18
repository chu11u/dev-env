import type { WeekDetail as WeekDetailModel, WeekItem } from '../types/shopping'
import { formatEventTime, formatWeekLabel, sourceLabel } from '../lib/format'

interface WeekDetailProps {
  week: WeekDetailModel | null
  onSelectItem?: (name: string) => void
}

function ItemSection({
  title,
  items,
  badgeClass,
  emptyText,
  onSelectItem,
}: {
  title: string
  items: WeekItem[]
  badgeClass: string
  emptyText: string
  onSelectItem?: (name: string) => void
}) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-stone-800">{title}</h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}>
          {items.length}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-stone-400">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {items.map((item, idx) => {
            const src = sourceLabel(item.source)
            const when = formatEventTime(item.event_at)
            return (
              <li
                key={`${item.name}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {onSelectItem ? (
                    <button
                      type="button"
                      onClick={() => onSelectItem(item.name)}
                      className="rounded font-medium text-stone-900 hover:text-sky-700 hover:underline focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:ring-offset-1"
                    >
                      {item.name}
                    </button>
                  ) : (
                    <span className="font-medium text-stone-900">{item.name}</span>
                  )}
                  {item.specification && (
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
                      {item.specification}
                    </span>
                  )}
                  {src && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs ${
                        item.source === 'default'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-stone-100 text-stone-500'
                      }`}
                    >
                      {src}
                    </span>
                  )}
                </div>
                {when && <span className="text-xs text-stone-400">{when}</span>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export function WeekDetail({ week, onSelectItem }: WeekDetailProps) {
  if (!week) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-8 text-center text-sm text-stone-500">
        בחרו שבוע מהרשימה כדי לראות את הפריטים שנקנו, נשארו או הוסרו.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-bold text-stone-900">
          פירוט שבוע {formatWeekLabel(week.week_start)}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-emerald-50 p-3">
            <div className="text-xs text-emerald-700">נקנו</div>
            <div className="text-xl font-bold text-emerald-900">{week.bought_count}</div>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <div className="text-xs text-amber-700">שאריות</div>
            <div className="text-xl font-bold text-amber-900">{week.leftover_count}</div>
          </div>
          <div className="rounded-xl bg-indigo-50 p-3">
            <div className="text-xs text-indigo-700">לשבוע הבא</div>
            <div className="text-xl font-bold text-indigo-900">{week.queued_count}</div>
          </div>
          <div className="rounded-xl bg-stone-100 p-3">
            <div className="text-xs text-stone-600">הוסרו</div>
            <div className="text-xl font-bold text-stone-800">{week.removed_count}</div>
          </div>
        </div>
      </div>

      <ItemSection
        title="פריטים שנקנו"
        items={week.bought}
        badgeClass="bg-emerald-100 text-emerald-800"
        emptyText="לא נרשמו רכישות בשבוע הזה."
        onSelectItem={onSelectItem}
      />
      <ItemSection
        title="נשארו לקנייה (עברו לשבוע הבא)"
        items={week.leftover}
        badgeClass="bg-amber-100 text-amber-800"
        emptyText="אין שאריות — הרשימה נוקתה לגמרי."
        onSelectItem={onSelectItem}
      />
      <ItemSection
        title="הוזמנו מראש לשבוע הבא"
        items={week.queued}
        badgeClass="bg-indigo-100 text-indigo-800"
        emptyText="לא נרשמו פריטים ברשימת שבוע הבא."
        onSelectItem={onSelectItem}
      />
      {week.removed.length > 0 && (
        <ItemSection
          title="הוסרו במהלך השבוע"
          items={week.removed}
          badgeClass="bg-stone-200 text-stone-700"
          emptyText="לא הוסרו פריטים."
          onSelectItem={onSelectItem}
        />
      )}
    </div>
  )
}
