-- Performance indexes for Wave 4
CREATE INDEX IF NOT EXISTS idx_user_words_review ON user_words(user_id, next_review_at);
CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistakes(user_id, category);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id, item_type);
CREATE INDEX IF NOT EXISTS idx_study_sessions_user ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_articles_level ON articles(level);
