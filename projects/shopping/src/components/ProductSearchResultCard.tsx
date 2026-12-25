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

function unitLabel(basis: MarketSearchProduct['basis']): string | null {
  if (basis === 'kg') return 'לק"ג'
  if (basis === 'l') return 'לליטר'
  return null
}

function formatUnitPrice(value: number | null | undefined, label: string | null): string {
  if (label === null) return ''
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `₪${value.toFixed(2)} ${label}`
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
  const { cheapest } = product
  const hasPromo = cheapest.promo_price !== null
  const unit = unitLabel(product.basis)
  const subtitle = [product.size_label, product.manufacturer, `${product.store_count} סניפים`]
    .filter(Boolean)
    .join(' · ')
  const cheapestLine = [cheapest.chain_name, cheapest.store_name, formatDistance(cheapest.distance_km)]
    .filter(Boolean)
    .join(' · ')

  return (
    <div
      className={
        product.match_all
          ? 'rounded-lg border border-gray-200 bg-white shadow-sm'
          : 'rounded-lg border border-dashed border-gray-300 bg-white opacity-70 shadow-sm'
      }
    >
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
          <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
          <p className="mt-1 text-xs text-gray-500">{cheapestLine}</p>
        </div>

        <div className="shrink-0 text-left">
          <div className="text-sm font-semibold text-gray-900">
            {formatPrice(product.min_price)}
            {product.is_weighted && <span className="text-xs font-normal"> לק"ג</span>}
          </div>
          {unit !== null && (
            <div className="text-xs text-gray-500">{formatUnitPrice(product.min_price_per_unit, unit)}</div>
          )}
          {product.max_price > product.min_price && (
            <div className="text-xs text-gray-400">עד {formatPrice(product.max_price)}</div>
          )}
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
                    const hasOfferPromo = offer.promo_price !== null
                    const offerUnit = unitLabel(product.basis)
                    return (
                      <tr key={`${offer.chain}:${offer.store_id}`} className="border-t border-gray-100">
                        <td className="px-4 py-2 text-gray-900">
                          {[offer.chain_name, offer.store_name].filter(Boolean).join(' · ')}
                        </td>
                        <td className="px-4 py-2 text-gray-500">{offer.address || '—'}</td>
                        <td className="px-4 py-2 text-gray-500">{offer.promo_description || '—'}</td>
                        <td className="px-4 py-2 text-gray-500">{formatDistance(offer.distance_km)}</td>
                        <td className="px-4 py-2">
                          <span className="font-semibold text-gray-900">
                            {formatPrice(hasOfferPromo ? offer.promo_price : offer.price)}
                          </span>
                          {hasOfferPromo && (
                            <span className="mr-2 text-xs text-gray-400 line-through">
                              {formatPrice(offer.price)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-gray-500">
                          {offerUnit === null ? '—' : formatUnitPrice(offer.price_per_unit, offerUnit)}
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
