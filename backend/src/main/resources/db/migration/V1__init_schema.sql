-- ============================================================================
-- V1: Esquema inicial de PL/pgSQL Academy (PostgreSQL App DB)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(180) NOT NULL UNIQUE,
    full_name VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'TEACHER')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE modules (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    order_index INTEGER NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    level VARCHAR(30) NOT NULL CHECK (level IN ('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO')),
    description TEXT NOT NULL,
    icon VARCHAR(40) NOT NULL DEFAULT 'database',
    published BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE lessons (
    id BIGSERIAL PRIMARY KEY,
    module_id BIGINT NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(180) NOT NULL,
    objective TEXT NOT NULL,
    estimated_minutes INTEGER NOT NULL DEFAULT 15,
    UNIQUE (module_id, order_index)
);

CREATE TABLE lesson_steps (
    id BIGSERIAL PRIMARY KEY,
    lesson_id BIGINT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    stage_number INTEGER NOT NULL CHECK (stage_number BETWEEN 1 AND 5),
    stage_type VARCHAR(20) NOT NULL CHECK (stage_type IN ('LEARN', 'OBSERVE', 'COMPLETE', 'CODE', 'CHALLENGE')),
    title VARCHAR(180) NOT NULL,
    content_json TEXT NOT NULL,
    UNIQUE (lesson_id, stage_number)
);

CREATE TABLE challenges (
    id BIGSERIAL PRIMARY KEY,
    lesson_id BIGINT NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
    challenge_type VARCHAR(30) NOT NULL CHECK (challenge_type IN ('ANONYMOUS_BLOCK', 'FUNCTION', 'PROCEDURE', 'TRIGGER')),
    title VARCHAR(180) NOT NULL,
    prompt TEXT NOT NULL,
    starter_code TEXT NOT NULL,
    setup_sql TEXT NOT NULL DEFAULT '',
    solution_reference TEXT NOT NULL,
    max_score INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE test_cases (
    id BIGSERIAL PRIMARY KEY,
    challenge_id BIGINT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    order_index INTEGER NOT NULL,
    description VARCHAR(255) NOT NULL,
    check_type VARCHAR(40) NOT NULL CHECK (check_type IN (
        'NOTICE_CONTAINS',
        'NOTICE_REGEX',
        'SQL_EQUALS',
        'SQL_ROWS_COUNT',
        'SQL_THROWS_STATE',
        'CATALOG_EXISTS'
    )),
    verification_sql TEXT NOT NULL DEFAULT '',
    expected_value TEXT NOT NULL DEFAULT '',
    weight INTEGER NOT NULL DEFAULT 1,
    is_hidden BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id BIGINT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    highest_stage INTEGER NOT NULL DEFAULT 1 CHECK (highest_stage BETWEEN 1 AND 5),
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    best_score INTEGER NOT NULL DEFAULT 0,
    attempts_count INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (user_id, lesson_id)
);

CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    challenge_id BIGINT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    submitted_code TEXT NOT NULL,
    passed BOOLEAN NOT NULL DEFAULT FALSE,
    score INTEGER NOT NULL DEFAULT 0,
    execution_ms BIGINT NOT NULL DEFAULT 0,
    sql_state VARCHAR(10),
    error_category VARCHAR(60),
    error_message TEXT,
    notices_json TEXT NOT NULL DEFAULT '[]',
    test_results_json TEXT NOT NULL DEFAULT '[]',
    adaptive_tip_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_submissions_user_challenge ON submissions(user_id, challenge_id, created_at DESC);
CREATE INDEX idx_submissions_error_category ON submissions(user_id, error_category, created_at DESC);
CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_lessons_module ON lessons(module_id, order_index);
