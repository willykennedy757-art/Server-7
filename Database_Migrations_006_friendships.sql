-- MiraFriends 5.0: migration aditiva de amizades bilaterais. Faça backup antes de aplicar.


-- MiraFriends 5.0: amizade bilateral independente do recurso legado de seguir.
CREATE TABLE IF NOT EXISTS mf_friend_requests (
  id BIGSERIAL PRIMARY KEY,
  requester_id BIGINT NOT NULL REFERENCES mf_users(id) ON DELETE CASCADE,
  target_id BIGINT NOT NULL REFERENCES mf_users(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  UNIQUE(requester_id,target_id),
  CHECK(requester_id <> target_id)
);
CREATE INDEX IF NOT EXISTS mf_friend_requests_target_idx ON mf_friend_requests(target_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS mf_friend_requests_requester_idx ON mf_friend_requests(requester_id,status,created_at DESC);
CREATE TABLE IF NOT EXISTS mf_friendships (
  user_low_id BIGINT NOT NULL REFERENCES mf_users(id) ON DELETE CASCADE,
  user_high_id BIGINT NOT NULL REFERENCES mf_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(user_low_id,user_high_id),
  CHECK(user_low_id < user_high_id)
);
CREATE INDEX IF NOT EXISTS mf_friendships_high_idx ON mf_friendships(user_high_id,user_low_id);
-- Relações com histórico de conversa e follows mútuos passam a ser amizades iniciais.
INSERT INTO mf_friendships(user_low_id,user_high_id)
SELECT DISTINCT LEAST(user_low_id,user_high_id),GREATEST(user_low_id,user_high_id)
FROM mf_conversations WHERE user_low_id IS NOT NULL AND user_high_id IS NOT NULL AND user_low_id<>user_high_id
ON CONFLICT DO NOTHING;
INSERT INTO mf_friendships(user_low_id,user_high_id)
SELECT DISTINCT LEAST(a.follower_id,a.followed_id),GREATEST(a.follower_id,a.followed_id)
FROM mf_follows a JOIN mf_follows b ON b.follower_id=a.followed_id AND b.followed_id=a.follower_id
WHERE a.follower_id<>a.followed_id
ON CONFLICT DO NOTHING;
