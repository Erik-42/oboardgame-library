-- Migration P0 : rôles, révocation de session et tokens de reset hashés.
-- Sauvegarder la base et vérifier les doublons avant de l'appliquer.
BEGIN;

ALTER TABLE "user"
    ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'user';
ALTER TABLE "user"
    ADD COLUMN IF NOT EXISTS token_version INT NOT NULL DEFAULT 0;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        JOIN pg_namespace n ON n.oid = t.relnamespace
        WHERE c.conname = 'user_role_check'
            AND t.relname = 'user'
            AND n.nspname = CURRENT_SCHEMA()
    ) THEN
        ALTER TABLE "user"
            ADD CONSTRAINT user_role_check CHECK (role IN ('user', 'admin'));
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = CURRENT_SCHEMA()
            AND table_name = 'passwordResetTokens'
            AND column_name = 'token'
            AND (
                data_type <> 'character varying'
                OR character_maximum_length IS DISTINCT FROM 64
            )
    ) THEN
        -- Les anciens tokens en clair sont révoqués avant de raccourcir la colonne.
        DELETE FROM "passwordResetTokens";
        ALTER TABLE "passwordResetTokens"
            ALTER COLUMN token TYPE VARCHAR(64);
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = CURRENT_SCHEMA()
            AND table_name = 'passwordResetTokens'
            AND column_name = 'expiration'
            AND data_type <> 'timestamp with time zone'
    ) THEN
        ALTER TABLE "passwordResetTokens"
            ALTER COLUMN expiration TYPE TIMESTAMP WITH TIME ZONE
            USING expiration AT TIME ZONE 'UTC';
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes
        WHERE schemaname = CURRENT_SCHEMA()
            AND tablename = 'passwordResetTokens'
            AND indexname IN (
                'passwordResetTokens_token_key',
                'passwordResetTokens_token_unique',
                'passwordResetTokens_token_p0_unique'
            )
    ) THEN
        CREATE UNIQUE INDEX "passwordResetTokens_token_p0_unique"
            ON "passwordResetTokens" (token);
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes
        WHERE schemaname = CURRENT_SCHEMA()
            AND tablename = 'user_library'
            AND indexname IN (
                'user_library_user_id_boardgame_id_key',
                'user_library_user_id_boardgame_id_unique',
                'user_library_user_boardgame_p0_unique'
            )
    ) THEN
        CREATE UNIQUE INDEX "user_library_user_boardgame_p0_unique"
            ON "user_library" (user_id, boardgame_id);
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes
        WHERE schemaname = CURRENT_SCHEMA()
            AND tablename = 'note'
            AND indexname IN (
                'note_user_id_boardgame_id_key',
                'note_user_id_boardgame_id_unique',
                'note_user_boardgame_p0_unique'
            )
    ) THEN
        CREATE UNIQUE INDEX "note_user_boardgame_p0_unique"
            ON "note" (user_id, boardgame_id);
    END IF;
END $$;

COMMIT;
