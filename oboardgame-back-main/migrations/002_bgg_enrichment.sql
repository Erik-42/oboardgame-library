-- Migration 002 : enrichissement catalogue BoardGameGeek (idempotent)
-- Ajoute les colonnes BGG sur boardgame si absentes.

ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS bgg_id INT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE "boardgame" ADD COLUMN IF NOT EXISTS thumbnail TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'boardgame_bgg_id_key'
  ) THEN
    ALTER TABLE "boardgame" ADD CONSTRAINT boardgame_bgg_id_key UNIQUE (bgg_id);
  END IF;
END $$;
