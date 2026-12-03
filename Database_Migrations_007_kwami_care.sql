-- MiraServer 5.0.2 · nascimento e alimentação dos Kwamis
CREATE TABLE IF NOT EXISTS mf_kwami_companions (
  user_id BIGINT NOT NULL REFERENCES mf_users(id) ON DELETE CASCADE,
  miraculous_slug VARCHAR(40) NOT NULL,
  attendance_streak INTEGER NOT NULL DEFAULT 0 CHECK (attendance_streak >= 0),
  attendance_total INTEGER NOT NULL DEFAULT 0 CHECK (attendance_total >= 0),
  last_attendance_date DATE,
  hatched_at TIMESTAMPTZ,
  last_fed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_id,miraculous_slug)
);
CREATE INDEX IF NOT EXISTS mf_kwami_companions_user_idx ON mf_kwami_companions(user_id,updated_at DESC);
