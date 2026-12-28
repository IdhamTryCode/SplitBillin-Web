import { expect, it } from 'vitest'
import { normalizeScanResult } from './normalize-receipt'
import { ScanResultSchema } from '../schemas'

const normal = {
  is_receipt: true, merchant: 'Toko', date: '2026-06-09',
  items: [{ name: 'Teh', qty: 1, unit_price: 17400, line_total: 17400, discount: 0 }],
  subtotal: 17400, discount: 0, service_charge: 0, tax: 0, rounding: 0, other_fees: [], total: 17400,
}

it('preserves normal receipts and leaves invalid envelopes alone', () => {
  expect(normalizeScanResult(normal)).toEqual(normal)
  expect(ScanResultSchema.safeParse(normalizeScanResult(normal)).success).toBe(true)
  for (const raw of [null, 1, { is_receipt: 'true' }]) expect(normalizeScanResult(raw)).toBe(raw)
})

it('repairs noisy fields before strict parsing', () => {
  const parsed = normalizeScanResult({
    ...normal, merchant: '  ' + 'a'.repeat(81), date: '2026-6-9',
    items: [null, 3, [], { name: ' ', qty: '1.7', unit_price: '-17.400', line_total: -17400, discount: -2 }],
    subtotal: '17,400', total: 'Rp 17.400', discount: -5, tax: 'oops', service_charge: 3.7, rounding: -3,
    other_fees: [{ name: '', amount: '-1.000' }, { name: 'b'.repeat(61), amount: null }],
  })
  expect(parsed).toEqual({
    ...normal, merchant: 'a'.repeat(80), discount: 5, service_charge: 3700, rounding: -3,
    items: [{ ...normal.items[0], name: 'Item', qty: 2, discount: 2 }],
    other_fees: [{ name: 'Biaya lain', amount: -1000 }, { name: 'b'.repeat(60), amount: 0 }],
  })
  expect(ScanResultSchema.safeParse(parsed).success).toBe(true)
})

it.each(['2026-2-29', '9/6/2026'])('rejects bad totals and clears invalid date %s', date => {
  const result = normalizeScanResult({ ...normal, date, merchant: 1, items: [{ qty: -2 }], other_fees: {}, total: '?' })
  expect(result).toMatchObject({ date: null, merchant: '', items: [{ qty: 1 }], other_fees: [], total: '?' })
  expect(ScanResultSchema.safeParse(result).success).toBe(false)
})

it('treats fractional rupiah as a misread thousands separator', () => {
  const parsed = normalizeScanResult({
    ...normal, total: 17.4, subtotal: 17.4,
    items: [{ name: 'Teh', qty: 1, unit_price: 17.4, line_total: 17.4, discount: 0 }],
  })
  expect(parsed).toEqual(normal)
  expect(normalizeScanResult({ ...normal, rounding: -0.5 })).toMatchObject({ rounding: -500 })
})
