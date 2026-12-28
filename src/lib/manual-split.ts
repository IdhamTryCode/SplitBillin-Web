import type { ManualSplit } from './schemas'

export function isPercentTotalValid(sum: number): boolean {
  return Math.abs(sum - 100) <= 1e-6
}

export function changeSplit(manual: ManualSplit, split: ManualSplit['split']): ManualSplit {
  return manual.split === split ? manual : { ...manual, split, values: {} }
}
