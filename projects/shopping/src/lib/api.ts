import type { HistoryResponse, PricesResponse, ReceiptsResponse, WeekDetail } from '../types/shopping'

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
