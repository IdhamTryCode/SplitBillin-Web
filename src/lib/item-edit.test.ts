import { expect, it } from 'vitest'
import { nextLineTotal } from './item-edit'

it('preserves printed totals on rename or reverting edits', () => {
  const item = { id: 'a', name: 'A', qty: 3, unit_price: 33, line_total: 100, discount: 0 }
  expect(nextLineTotal({ ...item, name: 'B' }, 3, 33)).toBe(100)
  expect(nextLineTotal(item, 4, 33)).toBe(132)
  expect(nextLineTotal(item, 3, 40)).toBe(120)
  expect(nextLineTotal(item, 3, 33)).toBe(100)
})
