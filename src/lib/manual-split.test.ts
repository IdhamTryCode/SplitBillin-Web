import { expect, it } from 'vitest'
import { isPercentTotalValid, changeSplit, setPercentValue } from './manual-split'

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

it('stores an emptied percent field as missing, not 0', () => {
  expect(setPercentValue({ a: 40, b: 60 }, 'a', '')).toEqual({ b: 60 })
  expect(setPercentValue({ b: 60 }, 'a', '33.01')).toEqual({ a: 33.01, b: 60 })
  expect(setPercentValue({ a: 40 }, 'a', '0')).toEqual({ a: 0 })
})
