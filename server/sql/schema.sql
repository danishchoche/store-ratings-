BEGIN;

CREATE TABLE IF NOT EXISTS users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL CHECK (char_length(trim(name)) >= 20),
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    address VARCHAR(400) NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'user', 'owner'))
);

-- Treat differently capitalized versions of the same login email as duplicates.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (lower(email));

CREATE TABLE IF NOT EXISTS stores (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(60) NOT NULL CHECK (char_length(trim(name)) >= 20),
    email TEXT NOT NULL,
    address VARCHAR(400) NOT NULL,
    owner_id INTEGER UNIQUE REFERENCES users (id)
);

CREATE TABLE IF NOT EXISTS ratings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id),
    store_id INTEGER NOT NULL REFERENCES stores (id),
    score SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 5),
    UNIQUE (user_id, store_id)
);

CREATE INDEX IF NOT EXISTS ratings_store_id_idx ON ratings (store_id);

-- A JWT is valid only while its session exists.
CREATE TABLE IF NOT EXISTS auth_sessions (
    id UUID PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS auth_sessions_user_id_idx ON auth_sessions (user_id);
CREATE INDEX IF NOT EXISTS auth_sessions_expires_at_idx ON auth_sessions (expires_at);

COMMIT;
