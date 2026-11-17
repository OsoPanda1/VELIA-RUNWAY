CREATE TYPE public.model_level AS ENUM ('principiante','medio','avanzado','profesional');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  account_type text NOT NULL DEFAULT 'agency' CHECK (account_type IN ('model','agency')),
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, account_type, full_name)
  VALUES (NEW.id,
    CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'model' THEN 'model' ELSE 'agency' END,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  stage_name text NOT NULL,
  city text,
  age int,
  height_cm int,
  level public.model_level NOT NULL DEFAULT 'principiante',
  specialties text[] NOT NULL DEFAULT '{}',
  style text,
  seeking text,
  bio text,
  experience text,
  rate_from int,
  rate_notes text,
  photos text[] NOT NULL DEFAULT '{}',
  video_url text,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT max_four_photos CHECK (coalesce(array_length(photos,1),0) <= 4)
);
GRANT SELECT ON public.models TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.models TO authenticated;
GRANT ALL ON public.models TO service_role;
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published" ON public.models FOR SELECT TO anon, authenticated USING (published OR auth.uid() = user_id);
CREATE POLICY "own insert" ON public.models FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.models FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own delete" ON public.models FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.model_contacts (
  user_id uuid PRIMARY KEY,
  email text,
  phone text,
  whatsapp text,
  instagram text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.model_contacts TO authenticated;
GRANT ALL ON public.model_contacts TO service_role;
ALTER TABLE public.model_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "registered read" ON public.model_contacts FOR SELECT TO authenticated USING (true);
CREATE POLICY "own insert" ON public.model_contacts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own update" ON public.model_contacts FOR UPDATE TO authenticated USING (auth.uid() = user_id);