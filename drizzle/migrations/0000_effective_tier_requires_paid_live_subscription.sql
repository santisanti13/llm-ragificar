CREATE OR REPLACE FUNCTION public.get_effective_tier(_user_id uuid)
RETURNS public.subscription_tier
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT COALESCE((
    SELECT us.tier
    FROM public.user_subscriptions us
    WHERE us.user_id = _user_id
      AND us.tier <> 'free'
      AND (
        -- Plan asignado manualmente (sin Stripe)
        us.stripe_subscription_id IS NULL
        -- Suscripción de Stripe real y pagada
        OR (
          us.environment = 'live'
          AND (
            (us.status IN ('active','trialing','past_due')
              AND (us.current_period_end IS NULL OR us.current_period_end > now()))
            OR (us.status = 'canceled' AND us.current_period_end > now())
          )
        )
      )
    ORDER BY us.tier DESC
    LIMIT 1
  ), 'free'::public.subscription_tier);
$function$;

GRANT EXECUTE ON FUNCTION public.get_effective_tier(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.has_active_paid_subscription(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT public.get_effective_tier(_user_id) <> 'free';
$function$;

CREATE OR REPLACE FUNCTION public.can_user_create_project(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  WITH effective_user AS (
    SELECT COALESCE(auth.uid(), user_uuid) AS uid
  ),
  tier_limits AS (
    SELECT (get_tier_limits(get_effective_tier(eu.uid))->>'projects')::int AS max_projects
    FROM effective_user eu
  ),
  current_projects AS (
    SELECT COUNT(*)::int AS project_count
    FROM projects p, effective_user eu
    WHERE p.user_id = eu.uid
  )
  SELECT CASE
    WHEN tl.max_projects = -1 THEN true
    ELSE cp.project_count < tl.max_projects
  END
  FROM tier_limits tl, current_projects cp;
$function$;

CREATE OR REPLACE FUNCTION public.can_user_make_query(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  WITH effective_user AS (
    SELECT COALESCE(auth.uid(), user_uuid) AS uid
  ),
  tier_limits AS (
    SELECT (get_tier_limits(get_effective_tier(eu.uid))->>'queries_per_month')::int AS max_queries
    FROM effective_user eu
  ),
  current_month_queries AS (
    SELECT COUNT(*)::int AS query_count
    FROM api_query_logs aql, effective_user eu
    WHERE aql.user_id = eu.uid
      AND aql.created_at >= date_trunc('month', now())
      AND aql.status = 'success'
  )
  SELECT CASE
    WHEN tl.max_queries = -1 THEN true
    ELSE cmq.query_count < tl.max_queries
  END
  FROM tier_limits tl, current_month_queries cmq;
$function$;

CREATE OR REPLACE FUNCTION public.get_user_usage_stats(user_uuid uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  WITH effective_user AS (
    SELECT COALESCE(auth.uid(), user_uuid) AS uid
  ),
  user_tier AS (
    SELECT get_effective_tier(eu.uid) AS tier
    FROM effective_user eu
  ),
  current_usage AS (
    SELECT
      COUNT(DISTINCT p.id) AS projects_used,
      (SELECT COUNT(*) FROM api_query_logs aql, effective_user eu2
       WHERE aql.user_id = eu2.uid
       AND aql.created_at >= date_trunc('month', now())
       AND aql.status = 'success') AS queries_this_month,
      COALESCE(SUM(d.file_size), 0) AS total_storage_bytes
    FROM effective_user eu
    LEFT JOIN projects p ON p.user_id = eu.uid
    LEFT JOIN documents d ON d.project_id = p.id
  )
  SELECT jsonb_build_object(
    'tier', ut.tier,
    'limits', get_tier_limits(ut.tier),
    'usage', jsonb_build_object(
      'projects', cu.projects_used,
      'queries_this_month', cu.queries_this_month,
      'storage_mb', ROUND(cu.total_storage_bytes / 1048576.0, 2)
    )
  )
  FROM user_tier ut, current_usage cu;
$function$;