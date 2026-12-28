import { expect, it, vi } from 'vitest'
import { setPaidStatusAction } from './bill-actions'

const member = { id: 'm', paid_at: null as string | null }
const rpc = vi.fn().mockResolvedValue({ data: true })
const update = vi.fn(() => ({ eq: async () => ({ error: null }) }))
vi.mock('next/headers', () => ({ headers: async () => new Headers() }))
vi.mock('../supabase/admin', () => ({ createAdminClient: () => ({ rpc, from: () => ({ update }) }) }))
vi.mock('../supabase/server', () => ({ getUser: async () => null }))
vi.mock('../rate-limit', () => ({ clientIp: () => 'ip', rateLimitDb: async () => true }))
vi.mock('../bills', () => ({
  findBill: async () => ({ status: 'ok', row: { data: { members: [member] } } }),
  manageAccess: () => 'token',
}))

it('preserves the first timestamp and can clear it', async () => {
  const first = await setPaidStatusAction('b', 't', 'm', true)
  if (!first.ok || !first.paidAt) throw Error('expected timestamp')
  member.paid_at = first.paidAt
  expect(await setPaidStatusAction('b', 't', 'm', true)).toEqual(first)
  expect(rpc).toHaveBeenCalledTimes(1)
  expect(await setPaidStatusAction('b', 't', 'm', false)).toEqual({ ok: true, paidAt: null })
  expect(rpc).toHaveBeenLastCalledWith('set_member_paid', { p_id: 'b', p_member_id: 'm', p_paid_at: null })
})

it('falls back only for missing RPC', async () => {
  member.paid_at = null
  rpc.mockResolvedValueOnce({ error: { code: 'other' } })
  expect(await setPaidStatusAction('b', 't', 'm', true)).toMatchObject({ ok: false })
  expect(update).not.toHaveBeenCalled()
  rpc.mockResolvedValueOnce({ error: { code: 'PGRST202' } })
  expect(await setPaidStatusAction('b', 't', 'm', true)).toMatchObject({ ok: true })
  expect(update).toHaveBeenCalledWith({ data: { members: [{ id: 'm', paid_at: expect.any(String) }] } })
})
