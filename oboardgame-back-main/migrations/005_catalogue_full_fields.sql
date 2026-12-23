-- Migration 005 : champs complets catalogue (BGG et sources externes)
-- Ajoute les colonnes pour stocker toutes les informations d'un jeu
-- issues des catalogues externes (BoardGameGeek en priorité).

ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS description_full TEXT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS yearpublished INT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS min_players INT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS max_players INT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS source VARCHAR(32) DEFAULT 'local';
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS external_id VARCHAR(64);
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS external_url TEXT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS categories JSONB DEFAULT '[]'::jsonb;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS mechanics JSONB DEFAULT '[]'::jsonb;

-- Index pour recherche sur source/external_id (import idempotent depuis BGG)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'boardgame_external_source_id_key'
  ) THEN
    ALTER TABLE "boardgame" ADD CONSTRAINT boardgame_external_source_id_key UNIQUE (source, external_id);
  END IF;
END $$;

-- Index de recherche plein texte léger sur le nom
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE indexname = 'idx_boardgame_name_ilike'
  ) THEN
    CREATE INDEX idx_boardgame_name_ilike ON "boardgame" (name varchar_pattern_ops);
  END IF;
END $$;
