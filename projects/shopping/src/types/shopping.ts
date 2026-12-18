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
}

export interface HistoryResponse {
  mode: 'live' | 'fixture'
  weeks: WeekDetail[]
}

export interface PricesResponse {
  mode: 'live' | 'fixture'
  prices: PriceEntry[]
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
