SET client_encoding = 'UTF8';

BEGIN;

DROP TABLE IF EXISTS "note";
DROP TABLE IF EXISTS "user_library";
DROP TABLE IF EXISTS "user_boardgame";
DROP TABLE IF EXISTS "passwordResetTokens";
DROP TABLE IF EXISTS "user";
DROP TABLE IF EXISTS "boardgame";
DROP TYPE IF EXISTS "game_type";
DROP TYPE IF EXISTS "library_status";

CREATE TABLE "user" (
    id SERIAL PRIMARY KEY NOT NULL,
    pseudo VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    "check" BOOLEAN DEFAULT false,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    token_version INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE TYPE game_type AS ENUM ('Dés', 'Cartes', 'Plateau');

CREATE TABLE "boardgame" (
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

CREATE TYPE library_status AS ENUM ('possédé', 'souhaité', 'emprunté', 'joué');

CREATE TABLE "user_library" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    boardgame_id INT NOT NULL REFERENCES "boardgame"(id) ON DELETE CASCADE,
    status library_status NOT NULL DEFAULT 'possédé',
    borrower_name VARCHAR(100),
    borrowed_at TIMESTAMP WITH TIME ZONE,
    return_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, boardgame_id)
);

CREATE TABLE "note" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    boardgame_id INT NOT NULL REFERENCES "boardgame"(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 10),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, boardgame_id)
);

CREATE TABLE "passwordResetTokens" (
    id SERIAL PRIMARY KEY NOT NULL,
    user_id INT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES "user"(id) ON DELETE CASCADE,
    token VARCHAR(64) NOT NULL UNIQUE,
    expiration TIMESTAMP WITH TIME ZONE NOT NULL
);

COMMIT;
