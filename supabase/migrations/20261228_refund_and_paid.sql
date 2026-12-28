CREATE OR REPLACE FUNCTION public.refund_rate_limit(p_key text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE rate_limits SET count = GREATEST(count - 1, 0) WHERE key = p_key;
$$;
REVOKE ALL ON FUNCTION public.refund_rate_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_rate_limit(text) TO service_role;
