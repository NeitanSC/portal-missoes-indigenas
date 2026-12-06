-- =============================================================================
-- 003 — Regras de acesso revisadas, apoio aos missionários, pedidos de oração
--       e solicitações de acesso.
-- Seguro para rodar mais de uma vez (SQL Editor do Supabase).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Missionários: dados de apoio
-- ---------------------------------------------------------------------------
ALTER TABLE public.missionaries
  ADD COLUMN IF NOT EXISTS organization TEXT,
  ADD COLUMN IF NOT EXISTS support_url TEXT,
  ADD COLUMN IF NOT EXISTS pix_key TEXT,
  ADD COLUMN IF NOT EXISTS people_group TEXT;

ALTER TABLE public.missionaries
  DROP CONSTRAINT IF EXISTS missionaries_organization_length,
  ADD CONSTRAINT missionaries_organization_length CHECK (organization IS NULL OR char_length(organization) <= 120),
  DROP CONSTRAINT IF EXISTS missionaries_support_url_https,
  ADD CONSTRAINT missionaries_support_url_https CHECK (support_url IS NULL OR support_url ~* '^https://'),
  DROP CONSTRAINT IF EXISTS missionaries_pix_key_length,
  ADD CONSTRAINT missionaries_pix_key_length CHECK (pix_key IS NULL OR char_length(pix_key) <= 140),
  DROP CONSTRAINT IF EXISTS missionaries_people_group_length,
  ADD CONSTRAINT missionaries_people_group_length CHECK (people_group IS NULL OR char_length(people_group) <= 120);

-- Um perfil de login fica ligado a no máximo um missionário.
CREATE UNIQUE INDEX IF NOT EXISTS missionaries_profile_id_unique
  ON public.missionaries (profile_id) WHERE profile_id IS NOT NULL;

-- E-mail e telefone de contato são só da administração: o público (anon) e
-- os usuários logados não leem essas colunas pela API. A administração lê
-- pelo servidor, com a chave de serviço.
REVOKE SELECT ON public.missionaries FROM anon, authenticated;
GRANT SELECT (
  id, profile_id, name, location, photo_url, bio, organization, support_url,
  pix_key, people_group, created_at, updated_at
) ON public.missionaries TO anon, authenticated;

-- O próprio missionário edita o seu perfil, mas não troca o vínculo de conta.
DROP POLICY IF EXISTS "missionaries_own_update" ON public.missionaries;
CREATE POLICY "missionaries_own_update"
  ON public.missionaries FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid() AND public.get_user_role() = 'missionario')
  WITH CHECK (profile_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Postagens: tipo (atualização ou pedido de oração)
-- ---------------------------------------------------------------------------
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'atualizacao';

ALTER TABLE public.posts
  DROP CONSTRAINT IF EXISTS posts_kind_valid,
  ADD CONSTRAINT posts_kind_valid CHECK (kind IN ('atualizacao', 'oracao'));

CREATE INDEX IF NOT EXISTS idx_posts_missionary_id ON public.posts (missionary_id, created_at DESC);

-- Missionário só publica em nome do missionário ligado à própria conta
-- (o administrador pode publicar por qualquer um).
CREATE OR REPLACE FUNCTION public.can_post_as(target UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin()
    OR target IS NULL
    OR EXISTS (
      SELECT 1 FROM public.missionaries m
      WHERE m.id = target AND m.profile_id = auth.uid()
    );
$$;

DROP POLICY IF EXISTS "posts_missionario_insert" ON public.posts;
CREATE POLICY "posts_missionario_insert"
  ON public.posts FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_missionario_or_admin()
    AND author_id = auth.uid()
    AND public.can_post_as(missionary_id)
  );

DROP POLICY IF EXISTS "posts_author_update" ON public.posts;
CREATE POLICY "posts_author_update"
  ON public.posts FOR UPDATE
  TO authenticated
  USING (public.is_admin() OR (author_id = auth.uid() AND public.is_missionario_or_admin()))
  WITH CHECK (
    public.is_admin()
    OR (author_id = auth.uid() AND public.can_post_as(missionary_id))
  );

DROP POLICY IF EXISTS "posts_author_delete" ON public.posts;
CREATE POLICY "posts_author_delete"
  ON public.posts FOR DELETE
  TO authenticated
  USING (public.is_admin() OR (author_id = auth.uid() AND public.is_missionario_or_admin()));

-- ---------------------------------------------------------------------------
-- Perfis: ninguém muda o próprio papel; só o administrador
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF current_user = 'authenticated' AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role OR NEW.email IS DISTINCT FROM OLD.email OR NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Somente a administração pode alterar permissões.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_protect_role ON public.profiles;
CREATE TRIGGER profiles_protect_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- Storage: missionário envia a própria foto na pasta com o seu id
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "missionary_photos_own_upload" ON storage.objects;
CREATE POLICY "missionary_photos_own_upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'missionary-photos'
    AND public.get_user_role() = 'missionario'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "post_images_owner_update" ON storage.objects;
CREATE POLICY "post_images_owner_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'post-images'
    AND public.is_missionario_or_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Solicitações de acesso (quem ainda não foi liberado pede pelo site)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.access_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 200),
  organization TEXT CHECK (organization IS NULL OR char_length(organization) <= 120),
  message TEXT CHECK (message IS NULL OR char_length(message) <= 1000),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'recusado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL
);

-- Uma solicitação pendente por e-mail (evita repetição).
CREATE UNIQUE INDEX IF NOT EXISTS access_requests_pending_email
  ON public.access_requests (lower(email)) WHERE status = 'pendente';

ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

-- Ninguém de fora lê ou escreve direto: o site grava pelo servidor (chave de
-- serviço) depois de validar. Só o administrador vê e decide.
DROP POLICY IF EXISTS "access_requests_admin_all" ON public.access_requests;
CREATE POLICY "access_requests_admin_all"
  ON public.access_requests FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

REVOKE ALL ON public.access_requests FROM anon;
