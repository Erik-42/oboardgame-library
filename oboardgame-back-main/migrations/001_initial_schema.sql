-- Migration 001 : schéma initial (idempotent)
-- S'applique sur toute base existante, neuve ou déjà partiellement créée.
-- Ne détruit aucune donnée.

SET client_encoding = 'UTF8';

-- Types enum (PostgreSQL ne propose pas CREATE TYPE IF NOT EXISTS)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'game_type') THEN
    CREATE TYPE game_type AS ENUM ('Dés', 'Cartes', 'Plateau');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'library_status') THEN
    CREATE TYPE library_status AS ENUM ('possédé', 'souhaité', 'emprunté', 'joué');
  END IF;
END $$;

-- Table schema_migrations (suivi des migrations appliquées)
CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Table "user"
CREATE TABLE IF NOT EXISTS "user" (
    id SERIAL PRIMARY KEY NOT NULL,
    pseudo VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    "check" BOOLEAN DEFAULT false NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    token_version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    WHERE c.conname = 'user_role_check'
      AND t.relname = 'user'
  ) THEN
    ALTER TABLE "user"
      ADD CONSTRAINT user_role_check CHECK (role IN ('user', 'admin'));
  END IF;
END $$;

-- Table "boardgame"
CREATE TABLE IF NOT EXISTS "boardgame" (
    id SERIAL PRIMARY KEY NOT NULL,
    name VARCHAR(100) NOT NULL,
    player_min INT NOT NULL,
    player_max INT NOT NULL,
    time INT NOT NULL,
    age INT NOT NULL,
    type game_type NOT NULL,
    bgg_id INT UNIQUE,
    description TEXT,
    image TEXT,
    thumbnail TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Table "user_library"
CREATE TABLE IF NOT EXISTS "user_library" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    boardgame_id INT NOT NULL REFERENCES "boardgame"(id) ON DELETE CASCADE,
    status library_status NOT NULL DEFAULT 'possédé',
    borrower_name VARCHAR(100),
    borrowed_at TIMESTAMP WITH TIME ZONE,
    return_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = CURRENT_SCHEMA()
      AND tablename = 'user_library'
      AND indexname = 'user_library_user_boardgame_p0_unique'
  ) THEN
    CREATE UNIQUE INDEX "user_library_user_boardgame_p0_unique"
      ON "user_library" (user_id, boardgame_id);
  END IF;
END $$;

-- Table "note"
CREATE TABLE IF NOT EXISTS "note" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    boardgame_id INT NOT NULL REFERENCES "boardgame"(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 10),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = CURRENT_SCHEMA()
      AND tablename = 'note'
      AND indexname = 'note_user_boardgame_p0_unique'
  ) THEN
    CREATE UNIQUE INDEX "note_user_boardgame_p0_unique"
      ON "note" (user_id, boardgame_id);
  END IF;
END $$;

-- Table "passwordResetTokens"
CREATE TABLE IF NOT EXISTS "passwordResetTokens" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    token VARCHAR(64) NOT NULL UNIQUE,
    expiration TIMESTAMP WITH TIME ZONE NOT NULL
);

COMMENT ON TABLE "user" IS 'Utilisateurs de l’application.';
COMMENT ON TABLE "boardgame" IS 'Catalogue local des jeux de société.';
COMMENT ON TABLE "user_library" IS 'Bibliothèque personnelle et prêts.';
COMMENT ON TABLE "note" IS 'Notes et commentaires par jeu.';
COMMENT ON TABLE "passwordResetTokens" IS 'Tokens de réinitialisation de mot de passe.';
COMMENT ON TABLE schema_migrations IS 'Suivi des migrations de schéma appliquées.';
