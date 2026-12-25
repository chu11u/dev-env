export type ItemSource =
  | 'default'
  | 'whatsapp'
  | 'next_week'
  | 'leftover'
  | 'bring_manual'
  | ''

export type ItemKind = 'bought' | 'leftover' | 'queued' | 'removed'

export interface WeekItem {
  name: string
  specification: string
  list: string
  source: ItemSource
  event_at: number | null
}

export interface WeekSummary {
  week_start: string
  snapshot_at: number
  bought_count: number
  leftover_count: number
  queued_count: number
  removed_count: number
  in_progress?: boolean
  receipt_count?: number
  receipt_total?: number
  receipt_savings?: number
}

export interface WeekDetail extends WeekSummary {
  bought: WeekItem[]
  leftover: WeekItem[]
  queued: WeekItem[]
  removed: WeekItem[]
}

export interface PriceEntry {
  week_start: string | null
  item_key: string
  name: string
  price: number
  currency: string
  recorded_at: number
  store: string
  quantity: string
  unit: string
  source: string
  receipt_id?: number | null
  barcode?: string
  receipt_name?: string
  list_unit_price?: number | null
  net_unit_price?: number | null
  line_total?: number | null
  discount?: number
  planned?: boolean
  receipt_date?: string
}

export interface ReceiptSummary {
  id: number
  week_start: string
  store: string
  branch: string
  receipt_no: string
  receipt_date: string
  total_amount: number
  savings: number
  currency: string
  item_count: number
  planned_total: number
  unplanned_total: number
  math_diff: number
  source: string
  media_files?: string[]
  created_at: number
}

export interface ReceiptDetail extends ReceiptSummary {
  items: PriceEntry[]
}

export interface HistoryResponse {
  mode: 'live' | 'fixture'
  weeks: WeekDetail[]
}

export interface PricesResponse {
  mode: 'live' | 'fixture'
  prices: PriceEntry[]
}

export interface ReceiptsResponse {
  mode: 'live' | 'fixture'
  receipts: ReceiptSummary[]
}

export interface OverviewStats {
  totalWeeks: number
  totalBought: number
  uniqueProducts: number
  avgBoughtPerWeek: number
}

export interface TopItemStat {
  key: string
  name: string
  buyCount: number
  weeksBought: number
  weekRate: number
  lastBoughtWeek: string
}

export interface CadenceStat {
  key: string
  name: string
  weeksBought: number
  avgWeeksBetween: number
  lastBoughtWeek: string
}

export interface DefaultHealthStat {
  key: string
  name: string
  weeksSeen: number
  weeksBought: number
  weeksSkipped: number
  skipRate: number
}

export interface MarketCompareLine {
  name: string
  barcode: string
  store_item_name: string
  quantity: number
  unit: string
  unit_price: number
  shelf_total: number
  promo_total: number
  paid_line_total: number | null
  promo_applied: string | null
  promos: string[]
}

export interface MarketCompareStore {
  chain: string
  store_id: string
  chain_name: string
  store_name: string
  city_name: string
  address: string
  distance_km: number | null
  last_synced_at: string | null
  matched_count: number
  mapped_count: number
  coverage_pct: number
  shelf_total: number
  promo_total: number
  promo_savings: number
  comparable_paid_total: number | null
  delta_vs_paid: number | null
  missing_items: string[]
  lines: MarketCompareLine[]
}

export interface MarketCompareResponse {
  mode: 'current' | 'receipt'
  radius_km: number
  default_radius_km: number
  last_sync_at: string | null
  total_items: number
  mapped_items: number
  unmapped_items: string[]
  receipt?: {
    id: number
    store: string
    branch: string
    receipt_date: string
    total_amount: number
    savings: number
    item_count: number
  }
  stores: MarketCompareStore[]
}

export interface MarketPromo {
  canonical_name: string
  barcode: string
  item_name: string
  shelf_price: number | null
  promo_description: string
  min_qty: number | null
  discounted_price: number | null
  end_date: string
  chain: string
  chain_name: string
  store_id: string
  store_name: string
  city_name: string
  distance_km: number | null
}

export interface MarketPromosResponse {
  radius_km: number
  last_sync_at: string | null
  promos: MarketPromo[]
}

export interface MarketSearchOffer {
  chain: string
  chain_name: string
  store_id: string
  store_name: string
  city_name: string
  address: string
  distance_km: number | null
  price: number
  promo_price: number | null
  promo_description: string | null
  effective_price: number
  price_per_unit: number | null
}

export interface MarketSearchProduct {
  barcode: string
  name: string
  manufacturer: string
  is_weighted: boolean
  basis: 'kg' | 'l' | null
  size_label: string
  match_all: boolean
  match_count: number
  store_count: number
  min_price: number
  max_price: number
  min_price_per_unit: number | null
  cheapest: MarketSearchOffer
  offers: MarketSearchOffer[]
}

export interface MarketSearchResponse {
  query: string
  terms: string[]
  radius_km: number
  last_sync_at: string | null
  relaxed: boolean
  relaxed_to?: string
  store_count?: number
  total_products?: number
  products: MarketSearchProduct[]
}
