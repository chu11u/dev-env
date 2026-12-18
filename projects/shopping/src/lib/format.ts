import type { ItemSource } from '../types/shopping'

const SOURCE_LABELS: Record<ItemSource, string> = {
  default: 'ברירת מחדל',
  whatsapp: 'וואטסאפ',
  next_week: 'שבוע הבא',
  leftover: 'שארית',
  bring_manual: 'ידני ב-Bring!',
  '': '',
}

export function formatWeekLabel(weekStartIso: string): string {
  const d = new Date(weekStartIso)
  if (Number.isNaN(d.getTime())) return weekStartIso
  return new Intl.DateTimeFormat('he-IL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function formatEventTime(tsSec: number | null): string {
  if (!tsSec) return ''
  const d = new Date(tsSec * 1000)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('he-IL', {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export function sourceLabel(source: ItemSource): string {
  return SOURCE_LABELS[source] ?? ''
}
