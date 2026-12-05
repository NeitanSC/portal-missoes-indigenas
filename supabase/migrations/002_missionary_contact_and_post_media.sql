-- =============================================================================
-- 002 — Contato/bio dos missionários e várias imagens por postagem
-- Seguro para rodar mais de uma vez.
-- =============================================================================

ALTER TABLE public.missionaries
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS bio TEXT;

ALTER TABLE public.missionaries
  DROP CONSTRAINT IF EXISTS missionaries_bio_length,
  ADD CONSTRAINT missionaries_bio_length CHECK (bio IS NULL OR char_length(bio) <= 500);

ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS media_urls TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.posts
  DROP CONSTRAINT IF EXISTS posts_media_urls_max,
  ADD CONSTRAINT posts_media_urls_max CHECK (cardinality(media_urls) <= 10);

-- Copia a imagem antiga (se a coluna ainda existir) para o novo array
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'posts' AND column_name = 'image_url'
  ) THEN
    UPDATE public.posts
      SET media_urls = ARRAY[image_url]
      WHERE image_url IS NOT NULL AND cardinality(media_urls) = 0;
    ALTER TABLE public.posts DROP COLUMN image_url;
  END IF;
END $$;
