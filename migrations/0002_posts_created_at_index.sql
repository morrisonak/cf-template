-- Index backing the posts list query (ORDER BY created_at DESC)
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
