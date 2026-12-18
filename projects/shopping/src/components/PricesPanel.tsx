import type { PriceEntry } from '../types/shopping'

interface PricesPanelProps {
  prices: PriceEntry[]
}

export function PricesPanel({ prices }: PricesPanelProps) {
  if (prices.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
        <h3 className="text-base font-semibold text-stone-800">אין מחירים שמורים עדיין</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
          טבלת המחירים מוכנה במסד הנתונים (כולל חנות, כמות ויחידת מידה). בעתיד נוכל להזין מחירים
          מקבלות, מהודעת וואטסאפ או ישירות מכאן.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <table className="w-full text-right text-sm">
        <thead className="bg-stone-50 text-xs text-stone-500">
          <tr>
            <th className="px-4 py-3 font-medium">מוצר</th>
            <th className="px-4 py-3 font-medium">מחיר</th>
            <th className="px-4 py-3 font-medium">חנות</th>
            <th className="px-4 py-3 font-medium">כמות</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {prices.map((row, idx) => (
            <tr key={`${row.item_key}-${idx}`}>
              <td className="px-4 py-3 font-medium text-stone-900">{row.name}</td>
              <td className="px-4 py-3 text-stone-700">
                {row.price.toFixed(2)} {row.currency}
              </td>
              <td className="px-4 py-3 text-stone-500">{row.store || '—'}</td>
              <td className="px-4 py-3 text-stone-500">
                {[row.quantity, row.unit].filter(Boolean).join(' ') || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
