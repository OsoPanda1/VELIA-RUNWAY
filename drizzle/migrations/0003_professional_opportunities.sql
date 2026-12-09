ALTER TABLE public.profiles ADD COLUMN company_name text, ADD COLUMN city text, ADD COLUMN website text, ADD COLUMN about text;
ALTER TABLE public.castings ADD COLUMN category text NOT NULL DEFAULT 'casting', ADD COLUMN target_levels public.model_level[] NOT NULL DEFAULT ARRAY['principiante','medio','avanzado','profesional']::public.model_level[], ADD COLUMN interests text[] NOT NULL DEFAULT '{}', ADD COLUMN closed boolean NOT NULL DEFAULT false;
ALTER TABLE public.castings ADD CONSTRAINT casting_category_valid CHECK (category IN ('casting','diseno','desfile'));
ALTER TABLE public.castings ADD CONSTRAINT casting_levels_required CHECK (cardinality(target_levels)>0);
ALTER POLICY "own insert" ON public.castings WITH CHECK (auth.uid()=owner_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=auth.uid() AND p.account_type='agency'));
ALTER POLICY "own update" ON public.castings USING (auth.uid()=owner_id) WITH CHECK (auth.uid()=owner_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=auth.uid() AND p.account_type='agency'));
ALTER POLICY "own insert" ON public.casting_applications WITH CHECK (auth.uid()=user_id AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=auth.uid() AND p.account_type='model'));
CREATE OR REPLACE FUNCTION public.validate_casting_application() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE opportunity public.castings; portfolio public.models;
BEGIN
 SELECT * INTO opportunity FROM public.castings WHERE id=NEW.casting_id FOR SHARE;
 IF NOT FOUND OR opportunity.closed OR (opportunity.deadline IS NOT NULL AND opportunity.deadline < (now() AT TIME ZONE 'America/Mexico_City')::date) THEN RAISE EXCEPTION 'Convocatoria cerrada'; END IF;
 IF opportunity.owner_id=NEW.user_id THEN RAISE EXCEPTION 'No puedes postularte a tu convocatoria'; END IF;
 SELECT * INTO portfolio FROM public.models WHERE user_id=NEW.user_id AND published=true;
 IF NOT FOUND THEN RAISE EXCEPTION 'Publica tu portafolio antes de postularte'; END IF;
 IF NOT (portfolio.level=ANY(opportunity.target_levels)) THEN RAISE EXCEPTION 'Nivel no admitido'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_application BEFORE INSERT ON public.casting_applications FOR EACH ROW EXECUTE FUNCTION public.validate_casting_application();
CREATE TABLE public.casting_reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 casting_id uuid NOT NULL REFERENCES public.castings(id) ON DELETE CASCADE,
 reporter_id uuid NOT NULL,
 reason text NOT NULL CHECK (length(trim(reason))>=10),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(casting_id, reporter_id)
);
GRANT SELECT, INSERT ON public.casting_reports TO authenticated;
GRANT ALL ON public.casting_reports TO service_role;
ALTER TABLE public.casting_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own report read" ON public.casting_reports FOR SELECT TO authenticated USING (auth.uid()=reporter_id);
CREATE POLICY "own report insert" ON public.casting_reports FOR INSERT TO authenticated WITH CHECK (auth.uid()=reporter_id);
COMMENT ON TABLE public.casting_reports IS 'User-submitted safety reports. Collection does not imply verification or a staffed moderation workflow.';