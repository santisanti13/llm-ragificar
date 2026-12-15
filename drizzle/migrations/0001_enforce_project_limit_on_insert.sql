CREATE OR REPLACE FUNCTION public.enforce_project_limit()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  max_projects int;
  current_count int;
BEGIN
  -- Serializa las altas de un mismo usuario para que dos peticiones a la vez no se salten el límite
  PERFORM pg_advisory_xact_lock(hashtextextended('projects_limit:' || NEW.user_id::text, 0));

  max_projects := (public.get_tier_limits(public.get_effective_tier(NEW.user_id))->>'projects')::int;

  IF max_projects = -1 THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*)::int INTO current_count
  FROM public.projects p
  WHERE p.user_id = NEW.user_id;

  IF current_count >= max_projects THEN
    RAISE EXCEPTION 'Has alcanzado el límite de proyectos de tu plan (%). Mejora tu plan para crear más.', max_projects
      USING ERRCODE = 'P0001', HINT = 'project_limit_reached';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_project_limit_before_insert ON public.projects;
CREATE TRIGGER enforce_project_limit_before_insert
BEFORE INSERT ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.enforce_project_limit();