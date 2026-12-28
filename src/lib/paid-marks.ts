import { summarizeBill } from './breakdown'
import type { BillData, BillMember } from './schemas'

export function carryPaidMarks(previous: BillData, next: BillData): { members: BillMember[]; resetNames: string[] } {
  const before = summarizeBill(previous).memberTotals
  const after = summarizeBill(next).memberTotals
  const marks = new Map(previous.members.map(m => [m.id, m.paid_at]))
  const resetNames: string[] = []
  const members = next.members.map(m => {
    const paidAt = m.is_payer ? null : marks.get(m.id) ?? null
    if (paidAt && before[m.id] !== after[m.id]) {
      resetNames.push(m.name)
      return { ...m, paid_at: null }
    }
    return { ...m, paid_at: paidAt }
  })
  return { members, resetNames }
}
