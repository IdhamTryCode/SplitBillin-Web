function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function numberValue(value: unknown, money = true): number | null {
  if (typeof value === 'string') {
    let text = value.trim()
    if (money) {
      text = text.replace(/^(-?)Rp\.?\s*/i, '$1')
      if (/^[+-]?\d{1,3}([.,])\d{3}(?:\1\d{3})*$/.test(text)) text = text.replace(/[.,]/g, '')
    }
    if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(text)) return null
    value = Number(text.replace(',', '.'))
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  // Rupiah has no fractions: 17.4 means the model read "17.400" as a decimal.
  return Math.round(money && !Number.isInteger(value) ? value * 1000 : value)
}

function name(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function receiptDate(value: unknown): string | null {
  const match = typeof value === 'string' && /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value)
  if (!match) return null
  const date = [match[1], match[2].padStart(2, '0'), match[3].padStart(2, '0')].join('-')
  const parsed = new Date(date + 'T00:00:00Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(date) ? date : null
}

export function normalizeScanResult(raw: unknown): unknown {
  try {
    if (!record(raw) || raw.is_receipt !== true) return raw
    return {
      ...raw,
      merchant: name(raw.merchant).slice(0, 80),
      date: receiptDate(raw.date),
      items: Array.isArray(raw.items) ? raw.items.filter(record).map(item => ({
        ...item,
        name: name(item.name) || 'Item',
        qty: Math.max(1, numberValue(item.qty, false) ?? 1),
        unit_price: Math.abs(numberValue(item.unit_price) ?? 0),
        line_total: Math.abs(numberValue(item.line_total) ?? 0),
        discount: Math.abs(numberValue(item.discount) ?? 0),
      })) : [],
      subtotal: numberValue(raw.subtotal) ?? 0,
      discount: Math.abs(numberValue(raw.discount) ?? 0),
      service_charge: numberValue(raw.service_charge) ?? 0,
      tax: numberValue(raw.tax) ?? 0,
      rounding: numberValue(raw.rounding) ?? 0,
      total: numberValue(raw.total) ?? raw.total,
      other_fees: Array.isArray(raw.other_fees) ? raw.other_fees.filter(record).map(fee => ({
        ...fee,
        name: name(fee.name).slice(0, 60) || 'Biaya lain',
        amount: numberValue(fee.amount) ?? 0,
      })) : [],
    }
  } catch {
    return raw
  }
}
