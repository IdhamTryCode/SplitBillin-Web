import type { ManualSplit } from './schemas'

export function isPercentTotalValid(sum: number): boolean {
  return Math.abs(sum - 100) <= 1e-6
}

export function changeSplit(manual: ManualSplit, split: ManualSplit['split']): ManualSplit {
  return manual.split === split ? manual : { ...manual, split, values: {} }
}

/** Apply a typed percent; an empty field removes the value instead of storing 0. */
export function setPercentValue(values: Record<string, number>, memberId: string, text: string): Record<string, number> {
  const next = { ...values }
  const n = Number(text)
  if (text.trim() === '' || !Number.isFinite(n)) delete next[memberId]
  else next[memberId] = n
  return next
}
