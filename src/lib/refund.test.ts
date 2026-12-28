import { expect, it, vi } from 'vitest'
import { checkScanGuard } from './scan-guard'
import { rateLimit, refundRateLimitDb } from './rate-limit'

const rpc = vi.fn().mockResolvedValue({ data: true })
vi.mock('./supabase/admin', () => ({ createAdminClient: () => ({ rpc }) }))
vi.mock('./turnstile', () => ({ verifyTurnstile: async () => ({ ok: true }) }))

it.each([[null, 'ip:x'], ['abc', 'user:abc']])('returns daily key for %s', async (userId, key) => {
  const result = await checkScanGuard({ ip: 'x', userId })
  expect(result).toEqual({ ok: true, dailyKey: expect.stringMatching('^scan:day:' + key + ':') })
  expect(rpc).toHaveBeenCalledWith('check_rate_limit', expect.objectContaining({
    p_key: result.ok && result.dailyKey,
  }))
})

it('refunds one memory hit even when RPC fails', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  rpc.mockResolvedValueOnce({ error: 'offline' })
  rateLimit('test', 2, 60000)
  rateLimit('test', 2, 60000)
  await refundRateLimitDb('test')
  expect(log).toHaveBeenCalled()
  log.mockRestore()
  expect(rateLimit('test', 2, 60000)).toBe(true)
  expect(rateLimit('test', 2, 60000)).toBe(false)
})
