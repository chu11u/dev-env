import { useEffect, useMemo, useState } from 'react'
import {
  deleteReceipt,
  EditAuthError,
  fetchReceiptDetail,
  getSavedEditToken,
  setSavedEditToken,
  updateReceipt,
} from '../lib/api'

interface EditableItem {
  name: string
  receipt_name: string
  barcode: string
  quantity: number
  unit: 'unit' | 'kg'
  list_unit_price: number
  line_total: number
  discount: number
  planned: boolean
}

interface ReceiptEditorModalProps {
  receiptId: number
  knownStores: string[]
  onClose: () => void
  onSaved: () => void
}

export function ReceiptEditorModal({
  receiptId,
  knownStores,
  onClose,
  onSaved,
}: ReceiptEditorModalProps) {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editToken, setEditToken] = useState(() => getSavedEditToken())
  const [needsEditToken, setNeedsEditToken] = useState(() => !getSavedEditToken())
  const [error, setError] = useState<string | null>(null)

  const [store, setStore] = useState('')
  const [branch, setBranch] = useState('')
  const [receiptNo, setReceiptNo] = useState('')
  const [receiptDate, setReceiptDate] = useState('')
  const [totalAmount, setTotalAmount] = useState(0)
  const [savings, setSavings] = useState(0)
  const [mediaFiles, setMediaFiles] = useState<string[]>([])
  const [mediaIdx, setMediaIdx] = useState(0)
  const [items, setItems] = useState<EditableItem[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const det = await fetchReceiptDetail(receiptId)
        if (cancelled) return
        setStore(det.store || '')
        setBranch(det.branch || '')
        setReceiptNo(det.receipt_no || '')
        setReceiptDate(det.receipt_date || '')
        setTotalAmount(det.total_amount || 0)
        setSavings(det.savings || 0)
        setMediaFiles(det.media_files || [])
        setMediaIdx(0)
        setItems(
          (det.items || []).map((it) => ({
            name: it.name || it.receipt_name || '',
            receipt_name: it.receipt_name || it.name || '',
            barcode: it.barcode || '',
            quantity: Number(it.quantity) || 1,
            unit: it.unit === 'kg' ? 'kg' : 'unit',
            list_unit_price: Number(it.list_unit_price ?? it.net_unit_price ?? it.price) || 0,
            line_total: Number(it.line_total ?? it.price) || 0,
            discount: Number(it.discount) || 0,
            planned: Boolean(it.planned),
          })),
        )
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'שגיאה בטעינת הקבלה')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [receiptId])

  const calcTotal = useMemo(
    () => items.reduce((acc, it) => acc + (Number(it.line_total) || 0), 0),
    [items],
  )
  const mathDiff = Math.round((calcTotal - (Number(totalAmount) || 0)) * 100) / 100
  const isMathOk = Math.abs(mathDiff) <= 0.5

  const updateRow = <K extends keyof EditableItem>(idx: number, field: K, value: EditableItem[K]) => {
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  const removeRow = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx))
  }

  const addRow = () => {
    setItems((prev) => [
      ...prev,
      {
        name: '',
        receipt_name: '',
        barcode: '',
        quantity: 1,
        unit: 'unit',
        list_unit_price: 0,
        line_total: 0,
        discount: 0,
        planned: false,
      },
    ])
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    try {
      setSavedEditToken(editToken)
      await updateReceipt(
        receiptId,
        {
          store: store.trim(),
          branch: branch.trim(),
          receipt_no: receiptNo.trim(),
          receipt_date: receiptDate.trim(),
          total_amount: Number(totalAmount) || 0,
          savings: Number(savings) || 0,
          items: items
            .filter((it) => it.name.trim() || it.receipt_name.trim())
            .map((it) => ({
              ...it,
              name: (it.name || it.receipt_name).trim(),
              receipt_name: (it.receipt_name || it.name).trim(),
              quantity: Number(it.quantity) || 1,
              list_unit_price: Number(it.list_unit_price) || 0,
              line_total: Number(it.line_total) || 0,
              discount: Number(it.discount) || 0,
            })),
        },
        editToken,
      )
      setNeedsEditToken(false)
      onSaved()
    } catch (err) {
      if (err instanceof EditAuthError && err.status === 401) {
        setNeedsEditToken(true)
      }
      setError(err instanceof Error ? err.message : 'שגיאה בשמירת השינויים')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    setError(null)
    try {
      setSavedEditToken(editToken)
      await deleteReceipt(receiptId, editToken)
      setNeedsEditToken(false)
      onSaved()
    } catch (err) {
      if (err instanceof EditAuthError && err.status === 401) {
        setNeedsEditToken(true)
      }
      setError(err instanceof Error ? err.message : 'שגיאה במחיקת הקבלה')
    } finally {
      setDeleting(false)
    }
  }

  const activeMediaName = mediaFiles[mediaIdx]
  const isPdf = activeMediaName?.toLowerCase().endsWith('.pdf')
  const mediaUrl = activeMediaName ? `/api/receipts/${receiptId}/media/${mediaIdx}` : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-3 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-stone-900">עריכת קבלה #{receiptId}</h2>
            <p className="text-xs text-stone-500">
              תקנו שם חנות, תאריך או שורות שנקלטו לא מדויק מהסריקה
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                isMathOk ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'
              }`}
            >
              סכום שורות: ₪{calcTotal.toFixed(2)} (הפרש: {mathDiff > 0 ? '+' : ''}
              {mathDiff.toFixed(2)}₪)
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-2.5 py-1.5 text-sm text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            >
              ✕
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">טוען פרטי קבלה...</div>
        ) : (
          <div className={`grid flex-1 overflow-hidden ${mediaUrl ? 'lg:grid-cols-[1fr_360px]' : 'grid-cols-1'}`}>
            {/* Form side */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">חנות</span>
                  <input
                    list="known-stores-list"
                    value={store}
                    onChange={(e) => setStore(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                  <datalist id="known-stores-list">
                    {knownStores.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">סניף</span>
                  <input
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">תאריך</span>
                  <input
                    type="date"
                    value={receiptDate}
                    onChange={(e) => setReceiptDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">מס׳ קבלה</span>
                  <input
                    value={receiptNo}
                    onChange={(e) => setReceiptNo(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">סה״כ לתשלום (₪)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1 block font-medium text-stone-600">חיסכון (₪)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={savings}
                    onChange={(e) => setSavings(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-stone-700">שורות מוצרים ({items.length})</h3>
                  <button
                    type="button"
                    onClick={addRow}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                  >
                    + הוסף שורה
                  </button>
                </div>

                <div className="overflow-x-auto rounded-xl border border-stone-200">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-stone-50 text-stone-500">
                      <tr>
                        <th className="px-2 py-2 font-medium">מוצר</th>
                        <th className="px-2 py-2 font-medium">כמות</th>
                        <th className="px-2 py-2 font-medium">יח׳</th>
                        <th className="px-2 py-2 font-medium">מחירון</th>
                        <th className="px-2 py-2 font-medium">הנחה</th>
                        <th className="px-2 py-2 font-medium">סה״כ</th>
                        <th className="px-2 py-2 font-medium">ברקוד</th>
                        <th className="px-2 py-2 font-medium" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {items.map((it, idx) => (
                        <tr key={idx}>
                          <td className="px-1.5 py-1.5">
                            <input
                              value={it.name}
                              onChange={(e) => updateRow(idx, 'name', e.target.value)}
                              className="w-36 rounded-lg border border-stone-200 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-1.5 py-1.5">
                            <input
                              type="number"
                              step="0.001"
                              value={it.quantity}
                              onChange={(e) => updateRow(idx, 'quantity', Number(e.target.value))}
                              className="w-16 rounded-lg border border-stone-200 px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="px-1.5 py-1.5">
                            <select
                              value={it.unit}
                              onChange={(e) =>
                                updateRow(idx, 'unit', e.target.value === 'kg' ? 'kg' : 'unit')
                              }
                              className="rounded-lg border border-stone-200 px-1.5 py-1 text-xs"
                            >
                              <option value="unit">יח׳</option>
                              <option value="kg">ק״ג</option>
                            </select>
                          </td>
                          <td className="px-1.5 py-1.5">
                            <input
                              type="number"
                              step="0.01"
                              value={it.list_unit_price}
                              onChange={(e) =>
                                updateRow(idx, 'list_unit_price', Number(e.target.value))
                              }
                              className="w-16 rounded-lg border border-stone-200 px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="px-1.5 py-1.5">
                            <input
                              type="number"
                              step="0.01"
                              value={it.discount}
                              onChange={(e) => updateRow(idx, 'discount', Number(e.target.value))}
                              className="w-14 rounded-lg border border-stone-200 px-1.5 py-1 text-xs"
                            />
                          </td>
                          <td className="px-1.5 py-1.5">
                            <input
                              type="number"
                              step="0.01"
                              value={it.line_total}
                              onChange={(e) => updateRow(idx, 'line_total', Number(e.target.value))}
                              className="w-16 rounded-lg border border-stone-200 px-1.5 py-1 text-xs font-semibold"
                            />
                          </td>
                          <td className="px-1.5 py-1.5">
                            <input
                              value={it.barcode}
                              onChange={(e) => updateRow(idx, 'barcode', e.target.value)}
                              className="w-28 rounded-lg border border-stone-200 px-1.5 py-1 font-mono text-[11px]"
                            />
                          </td>
                          <td className="px-1.5 py-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => removeRow(idx)}
                              title="מחק שורה"
                              className="rounded px-1.5 py-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                            >
                              🗑
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Original photo/PDF preview side */}
            {mediaUrl && (
              <div className="flex flex-col border-t border-stone-200 bg-stone-50 p-3 lg:border-r lg:border-t-0">
                <div className="mb-2 flex items-center justify-between text-xs text-stone-600">
                  <span className="font-medium">
                    צילום מקורי ({mediaIdx + 1}/{mediaFiles.length})
                  </span>
                  <div className="flex items-center gap-1">
                    {mediaFiles.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setMediaIdx((i) => (i - 1 + mediaFiles.length) % mediaFiles.length)
                          }
                          className="rounded border border-stone-200 bg-white px-2 py-0.5 hover:bg-stone-100"
                        >
                          הקודם
                        </button>
                        <button
                          type="button"
                          onClick={() => setMediaIdx((i) => (i + 1) % mediaFiles.length)}
                          className="rounded border border-stone-200 bg-white px-2 py-0.5 hover:bg-stone-100"
                        >
                          הבא
                        </button>
                      </>
                    )}
                    <a
                      href={mediaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded border border-stone-200 bg-white px-2 py-0.5 text-emerald-700 hover:bg-stone-100"
                    >
                      הגדל
                    </a>
                  </div>
                </div>
                <div className="flex-1 overflow-auto rounded-xl border border-stone-200 bg-white">
                  {isPdf ? (
                    <iframe src={mediaUrl} title="Receipt PDF" className="h-[520px] w-full" />
                  ) : (
                    <img
                      src={mediaUrl}
                      alt={`Receipt #${receiptId}`}
                      className="w-full object-contain"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 px-5 py-3">
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={loading || saving || deleting}
                className="rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                מחק קבלה
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-red-700">למחוק לצמיתות?</span>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  {deleting ? 'מוחק...' : 'כן, מחק'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-600"
                >
                  ביטול
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {needsEditToken ? (
              <input
                type="password"
                value={editToken}
                onChange={(e) => setEditToken(e.target.value)}
                placeholder="קוד עריכה (נשמר בדפדפן)"
                aria-label="קוד עריכה"
                className="w-44 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs text-stone-800 focus:border-emerald-500 focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setNeedsEditToken(true)}
                className="rounded-lg px-2 py-1 text-[11px] text-stone-500 hover:bg-stone-200/70"
                title="החלף קוד עריכה שמור"
              >
                🔑 קוד שמור
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              ביטול
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={loading || saving || deleting}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? 'שומר...' : 'שמור שינויים'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
