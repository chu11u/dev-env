import type {
  HistoryResponse,
  MarketCompareResponse,
  MarketPromosResponse,
  MarketSearchResponse,
  PricesResponse,
  ReceiptDetail,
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

export async function fetchReceiptDetail(id: number): Promise<ReceiptDetail> {
  const res = await fetch(`/api/receipts/${encodeURIComponent(String(id))}`)
  if (!res.ok) {
    throw new Error(`Failed to load receipt (${res.status})`)
  }
  return (await res.json()) as ReceiptDetail
}

const EDIT_TOKEN_STORAGE_KEY = 'shopping_edit_token'

export function getSavedEditToken(): string {
  try {
    return window.localStorage.getItem(EDIT_TOKEN_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export function setSavedEditToken(token: string): void {
  try {
    const trimmed = token.trim()
    if (trimmed) {
      window.localStorage.setItem(EDIT_TOKEN_STORAGE_KEY, trimmed)
    } else {
      window.localStorage.removeItem(EDIT_TOKEN_STORAGE_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export class EditAuthError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function updateReceipt(
  id: number,
  payload: {
    store: string
    branch: string
    receipt_no: string
    receipt_date: string
    total_amount: number
    savings: number
    items: Array<{
      name: string
      receipt_name: string
      barcode: string
      quantity: number
      unit: 'unit' | 'kg'
      list_unit_price: number
      line_total: number
      discount: number
      planned: boolean
    }>
  },
  editToken?: string,
): Promise<ReceiptDetail> {
  const token = (editToken ?? getSavedEditToken()).trim()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['X-Edit-Token'] = token
  const res = await fetch(`/api/receipts/${encodeURIComponent(String(id))}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(payload),
  })
  if (res.status === 401 || res.status === 403) {
    throw new EditAuthError(
      res.status,
      res.status === 403 ? 'עריכת קבלות מושבתת בשרת' : 'נדרש קוד עריכה תקף כדי לשמור שינויים',
    )
  }
  if (!res.ok) {
    throw new Error(`Failed to save receipt (${res.status})`)
  }
  return (await res.json()) as ReceiptDetail
}

export async function deleteReceipt(id: number, editToken?: string): Promise<void> {
  const token = (editToken ?? getSavedEditToken()).trim()
  const headers: Record<string, string> = {}
  if (token) headers['X-Edit-Token'] = token
  const res = await fetch(`/api/receipts/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    headers,
  })
  if (res.status === 401 || res.status === 403) {
    throw new EditAuthError(
      res.status,
      res.status === 403 ? 'מחיקת קבלות מושבתת בשרת' : 'נדרש קוד עריכה תקף כדי למחוק קבלה',
    )
  }
  if (!res.ok) {
    throw new Error(`Failed to delete receipt (${res.status})`)
  }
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

export async function searchMarket(
  query: string,
  radiusKm = 10,
  opts: { includePet?: boolean; limit?: number; signal?: AbortSignal } = {},
): Promise<MarketSearchResponse> {
  const params = new URLSearchParams({
    q: query,
    radius_km: String(radiusKm),
  })
  if (opts.includePet) params.set('include_pet', '1')
  if (opts.limit !== undefined) params.set('limit', String(opts.limit))
  const res = await fetch(`/api/market/search?${params.toString()}`, {
    signal: opts.signal,
  })
  if (!res.ok) {
    throw new Error(`Failed to search market (${res.status})`)
  }
  return (await res.json()) as MarketSearchResponse
}
