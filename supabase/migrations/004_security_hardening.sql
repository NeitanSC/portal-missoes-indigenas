-- =============================================================================
-- 004 — Reforços de segurança (auditoria de 06/12/2026)
-- Seguro para rodar mais de uma vez (SQL Editor do Supabase).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Perfis: a trava de papel/e-mail não disparava.
-- Em função SECURITY DEFINER, current_user é o dono da função (postgres),
-- nunca 'authenticated'. Como SECURITY INVOKER, current_user é o papel de
-- quem fez a alteração pela API.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.id IS DISTINCT FROM OLD.id THEN
      RAISE EXCEPTION 'Somente a administração pode alterar permissões.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

ALTER FUNCTION public.set_updated_at() SET search_path = public;

-- ---------------------------------------------------------------------------
-- Postagens: quem não é administrador publica só em nome do próprio
-- perfil de missionário (antes, sem missionário escolhido, passava).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.can_post_as(target UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin()
    OR (
      target IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.missionaries m
        WHERE m.id = target AND m.profile_id = auth.uid()
      )
    );
$$;

-- ---------------------------------------------------------------------------
-- Pedidos de acesso: só pelo servidor (chave de serviço) ou admin logado.
-- ---------------------------------------------------------------------------
REVOKE ALL ON public.access_requests FROM anon;

-- ---------------------------------------------------------------------------
-- Storage: buckets públicos entregam as fotos pelo link público sem precisar
-- de regra de leitura. A regra antiga deixava qualquer um LISTAR todos os
-- arquivos pela API. Agora só quem enviou (ou o admin) lista os seus.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "post_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "missionary_photos_public_read" ON storage.objects;

DROP POLICY IF EXISTS "post_images_owner_read" ON storage.objects;
CREATE POLICY "post_images_owner_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'post-images'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "missionary_photos_owner_read" ON storage.objects;
CREATE POLICY "missionary_photos_owner_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'missionary-photos'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

-- Atualização de arquivos: a regra precisa valer também para o resultado.
DROP POLICY IF EXISTS "post_images_owner_update" ON storage.objects;
CREATE POLICY "post_images_owner_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'post-images'
    AND public.is_missionario_or_admin()
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'post-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "missionary_photos_admin_manage" ON storage.objects;
CREATE POLICY "missionary_photos_admin_manage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'missionary-photos' AND public.is_admin())
  WITH CHECK (bucket_id = 'missionary-photos' AND public.is_admin());

-- Limites de tamanho e tipo também no próprio Storage.
UPDATE storage.buckets
  SET file_size_limit = 5242880,
      allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  WHERE id = 'post-images';
UPDATE storage.buckets
  SET file_size_limit = 5242880,
      allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp']
  WHERE id = 'missionary-photos';

-- ---------------------------------------------------------------------------
-- Limite de tentativas (pedido de acesso). Só o servidor chama.
-- As chaves guardam apenas um resumo (hash) do IP/e-mail.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.rate_limit_hits (
  id BIGSERIAL PRIMARY KEY,
  key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS rate_limit_hits_key_time ON public.rate_limit_hits (key, created_at DESC);

ALTER TABLE public.rate_limit_hits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limit_hits FROM anon, authenticated;
REVOKE ALL ON SEQUENCE public.rate_limit_hits_id_seq FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.rate_limit_hit(p_key TEXT, p_limit INT, p_window_seconds INT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  hits INT;
BEGIN
  -- Limpeza ocasional do que já passou de um dia.
  IF random() < 0.05 THEN
    DELETE FROM public.rate_limit_hits WHERE created_at < NOW() - INTERVAL '1 day';
  END IF;

  SELECT count(*) INTO hits
    FROM public.rate_limit_hits
    WHERE key = p_key AND created_at > NOW() - make_interval(secs => p_window_seconds);

  IF hits >= p_limit THEN
    RETURN FALSE;
  END IF;

  INSERT INTO public.rate_limit_hits (key) VALUES (p_key);
  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.rate_limit_hit(TEXT, INT, INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_limit_hit(TEXT, INT, INT) TO service_role;
