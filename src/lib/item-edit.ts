import type { BillItem } from './schemas'

export function nextLineTotal(original: BillItem, qty: number, unitPrice: number): number {
  return qty === original.qty && unitPrice === original.unit_price ? original.line_total : qty * unitPrice
}
