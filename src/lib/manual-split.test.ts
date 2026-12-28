import { expect, it } from 'vitest'
import { isPercentTotalValid, changeSplit } from './manual-split'

it('tolerates floating point error only', () => {
  expect(isPercentTotalValid(31.67 + 31.67 + 4.68 + 31.98)).toBe(true)
  expect(isPercentTotalValid(99.9)).toBe(false)
})

it('clears values only when switching modes', () => {
  const manual = { split: 'amount' as const, values: { a: 50000 } }
  expect(changeSplit(manual, 'amount')).toBe(manual)
  expect(changeSplit(manual, 'percent')).toEqual({ split: 'percent', values: {} })
  expect(changeSplit(manual, 'equal').values).toEqual({})
})
