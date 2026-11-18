CREATE TABLE public.castings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  title text NOT NULL,
  company text,
  description text,
  requirements text,
  city text,
  pay text,
  deadline date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.castings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.castings TO authenticated;
GRANT ALL ON public.castings TO service_role;
ALTER TABLE public.castings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON public.castings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "own insert" ON public.castings FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "own update" ON public.castings FOR UPDATE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "own delete" ON public.castings FOR DELETE TO authenticated USING (auth.uid() = owner_id);

CREATE TABLE public.casting_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  casting_id uuid NOT NULL REFERENCES public.castings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (casting_id, user_id)
);
GRANT SELECT, INSERT, DELETE ON public.casting_applications TO authenticated;
GRANT ALL ON public.casting_applications TO service_role;
ALTER TABLE public.casting_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own insert" ON public.casting_applications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own or owner read" ON public.casting_applications FOR SELECT TO authenticated USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.castings c WHERE c.id = casting_id AND c.owner_id = auth.uid()));
CREATE POLICY "own delete" ON public.casting_applications FOR DELETE TO authenticated USING (auth.uid() = user_id);