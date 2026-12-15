-- 1) Documents: file must live in the owner's folder, and respect the plan's file size cap
CREATE OR REPLACE FUNCTION public.enforce_document_rules()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  max_mb int;
BEGIN
  IF left(NEW.file_path, 37) <> NEW.user_id::text || '/'
     OR NEW.file_path ~ '(^|/)\.\.(/|$)' THEN
    RAISE EXCEPTION 'El archivo no pertenece a esta cuenta.'
      USING ERRCODE = 'P0001', HINT = 'invalid_file_path';
  END IF;

  IF TG_OP = 'INSERT' THEN
    max_mb := (public.get_tier_limits(public.get_effective_tier(NEW.user_id))->>'max_file_size_mb')::int;
    IF max_mb <> -1 AND NEW.file_size > max_mb::bigint * 1048576 THEN
      RAISE EXCEPTION 'El archivo supera el tamaño máximo de tu plan (% MB).', max_mb
        USING ERRCODE = 'P0001', HINT = 'file_too_large';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_document_rules_before_write ON public.documents;
CREATE TRIGGER enforce_document_rules_before_write
BEFORE INSERT OR UPDATE OF file_path, user_id ON public.documents
FOR EACH ROW EXECUTE FUNCTION public.enforce_document_rules();

-- 2) Public demo: atomic daily counter, callable only by the server
CREATE OR REPLACE FUNCTION public.consume_demo_quota(_ip_hash text, _daily_limit int)
RETURNS int
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
  INSERT INTO public.demo_usage (ip_hash, day, count)
  VALUES (_ip_hash, (now() AT TIME ZONE 'utc')::date, 1)
  ON CONFLICT (ip_hash, day) DO UPDATE
    SET count = public.demo_usage.count + 1, updated_at = now()
    WHERE public.demo_usage.count < _daily_limit
  RETURNING count;
$$;

REVOKE ALL ON FUNCTION public.consume_demo_quota(text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_demo_quota(text, int) TO service_role;