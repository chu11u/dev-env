import type { MarketSearchProduct } from '../types/shopping'

interface ProductSearchResultCardProps {
  product: MarketSearchProduct
  expanded: boolean
  onToggle: () => void
}

function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `₪${value.toFixed(2)}`
}

function formatUnitPrice(value: number | null | undefined, unit: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `₪${value.toFixed(2)} ל${unit || 'יח'}`
}

function formatDistance(km: number | null | undefined): string {
  if (km === null || km === undefined || Number.isNaN(km)) return '—'
  return `${km.toFixed(1)} ק"מ`
}

export default function ProductSearchResultCard({
  product,
  expanded,
  onToggle,
}: ProductSearchResultCardProps) {
  const unit = product.unit || 'יח'
  const hasPromo = product.offers.some(
    (offer) => offer.promo_price !== null && offer.promo_price !== undefined,
  )
  const sizeLabel = [product.quantity, product.brand].filter(Boolean).join(' · ')

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-start justify-between gap-3 p-4 text-right"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-gray-900">{product.name}</h3>
            {hasPromo && (
              <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                מבצע
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {sizeLabel ? `${sizeLabel} · ` : ''}
            {product.store_count} חנויות
          </p>
          <p className="mt-1 text-xs text-gray-500">{product.cheapest_store || '—'}</p>
        </div>

        <div className="shrink-0 text-left">
          <div className="text-sm font-semibold text-gray-900">
            {formatPrice(product.min_price)}
            {product.unit === 'kg' && <span className="text-xs font-normal"> לק"ג</span>}
          </div>
          <div className="text-xs text-gray-500">{formatUnitPrice(product.price_per_unit, unit)}</div>
          <div className="text-xs text-gray-400">עד {formatPrice(product.max_price)}</div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-200">
          {product.offers.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">אין הצעות מחיר זמינות</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-500">
                    <th className="px-4 py-2 font-medium">חנות</th>
                    <th className="px-4 py-2 font-medium">כתובת</th>
                    <th className="px-4 py-2 font-medium">מבצע</th>
                    <th className="px-4 py-2 font-medium">מרחק</th>
                    <th className="px-4 py-2 font-medium">מחיר</th>
                    <th className="px-4 py-2 font-medium">ליחידה</th>
                  </tr>
                </thead>
                <tbody>
                  {product.offers.map((offer) => {
                    const hasOfferPromo =
                      offer.promo_price !== null && offer.promo_price !== undefined
                    return (
                      <tr key={`${offer.store_id}-${offer.branch}`} className="border-t border-gray-100">
                        <td className="px-4 py-2 text-gray-900">{offer.store_name}</td>
                        <td className="px-4 py-2 text-gray-500">{offer.address || '—'}</td>
                        <td className="px-4 py-2 text-gray-500">{offer.promo_text || '—'}</td>
                        <td className="px-4 py-2 text-gray-500">{formatDistance(offer.distance_km)}</td>
                        <td className="px-4 py-2">
                          <span className="font-semibold text-gray-900">
                            {formatPrice(hasOfferPromo ? offer.promo_price : offer.regular_price)}
                          </span>
                          {hasOfferPromo && (
                            <span className="mr-2 text-xs text-gray-400 line-through">
                              {formatPrice(offer.regular_price)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-gray-500">
                          {formatUnitPrice(offer.price_per_unit, offer.unit || unit)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
