CREATE OR REPLACE FUNCTION public.refund_rate_limit(p_key text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE rate_limits SET count = GREATEST(count - 1, 0) WHERE key = p_key;
$$;
REVOKE ALL ON FUNCTION public.refund_rate_limit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refund_rate_limit(text) TO service_role;

CREATE OR REPLACE FUNCTION public.set_member_paid(p_id text, p_member_id text, p_paid_at text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_idx int;
BEGIN
  SELECT i - 1 INTO v_idx
  FROM bills b, jsonb_array_elements(b.data->'members') WITH ORDINALITY AS m(elem, i)
  WHERE b.id = p_id AND m.elem->>'id' = p_member_id
  FOR UPDATE OF b;
  IF v_idx IS NULL THEN RETURN false; END IF;
  UPDATE bills
    SET data = jsonb_set(data, ARRAY['members', v_idx::text, 'paid_at'],
                         COALESCE(to_jsonb(p_paid_at), 'null'::jsonb))
    WHERE id = p_id;
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.set_member_paid(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_member_paid(text, text, text) TO service_role;
