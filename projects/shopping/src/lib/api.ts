import type {
  HistoryResponse,
  MarketCompareResponse,
  MarketPromosResponse,
  PricesResponse,
  ReceiptsResponse,
  WeekDetail,
} from '../types/shopping'

export async function fetchHistory(limit = 52): Promise<HistoryResponse> {
  const res = await fetch(`/api/history?limit=${encodeURIComponent(String(limit))}&include_items=1`)
  if (!res.ok) {
    throw new Error(`Failed to load history (${res.status})`)
  }
  return (await res.json()) as HistoryResponse
}

export async function fetchWeekDetail(weekStart: string): Promise<WeekDetail> {
  const res = await fetch(`/api/history/${encodeURIComponent(weekStart)}`)
  if (!res.ok) {
    throw new Error(`Failed to load week (${res.status})`)
  }
  return (await res.json()) as WeekDetail
}

export async function fetchPrices(limit = 500): Promise<PricesResponse> {
  const res = await fetch(`/api/prices?limit=${encodeURIComponent(String(limit))}`)
  if (!res.ok) {
    throw new Error(`Failed to load prices (${res.status})`)
  }
  return (await res.json()) as PricesResponse
}

export async function fetchReceipts(limit = 52): Promise<ReceiptsResponse> {
  const res = await fetch(`/api/receipts?limit=${encodeURIComponent(String(limit))}`)
  if (!res.ok) {
    throw new Error(`Failed to load receipts (${res.status})`)
  }
  return (await res.json()) as ReceiptsResponse
}

export async function fetchMarketCompare(
  radiusKm = 10,
  mode: 'current' | 'receipt' = 'receipt',
  receiptId?: number,
): Promise<MarketCompareResponse> {
  const params = new URLSearchParams({
    radius_km: String(radiusKm),
    mode,
  })
  if (receiptId !== undefined) params.set('receipt_id', String(receiptId))
  const res = await fetch(`/api/market/compare?${params.toString()}`)
  if (!res.ok) {
    throw new Error(`Failed to load store comparison (${res.status})`)
  }
  return (await res.json()) as MarketCompareResponse
}

export async function fetchMarketPromos(radiusKm = 10, limit = 40): Promise<MarketPromosResponse> {
  const res = await fetch(
    `/api/market/promos?radius_km=${encodeURIComponent(String(radiusKm))}&limit=${encodeURIComponent(String(limit))}`,
  )
  if (!res.ok) {
    throw new Error(`Failed to load promos (${res.status})`)
  }
  return (await res.json()) as MarketPromosResponse
}
