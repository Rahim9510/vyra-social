-- VYRA social interactions: likes, comments, stories and notifications.
BEGIN;
CREATE TABLE IF NOT EXISTS post_likes (post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY (post_id, user_id));
CREATE INDEX IF NOT EXISTS post_likes_user_idx ON post_likes(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS post_comments (id UUID PRIMARY KEY, post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE, user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, body VARCHAR(1000) NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1000), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), deleted_at TIMESTAMPTZ);
CREATE INDEX IF NOT EXISTS post_comments_feed_idx ON post_comments(post_id, created_at ASC) WHERE deleted_at IS NULL;
CREATE TABLE IF NOT EXISTS stories (id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, media_id UUID NOT NULL REFERENCES media(id) ON DELETE RESTRICT, caption VARCHAR(280) NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), expires_at TIMESTAMPTZ NOT NULL, CHECK (expires_at > created_at));
CREATE INDEX IF NOT EXISTS stories_active_idx ON stories(expires_at DESC);
CREATE INDEX IF NOT EXISTS stories_user_idx ON stories(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS story_views (story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE, viewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, viewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY (story_id, viewer_id));
CREATE INDEX IF NOT EXISTS story_views_viewer_idx ON story_views(viewer_id, viewed_at DESC);
CREATE TABLE IF NOT EXISTS notifications (id UUID PRIMARY KEY, recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, actor_id UUID REFERENCES users(id) ON DELETE SET NULL, kind TEXT NOT NULL CHECK (kind IN ('follow','like','comment','message','story_view')), post_id UUID REFERENCES posts(id) ON DELETE CASCADE, story_id UUID REFERENCES stories(id) ON DELETE CASCADE, message_id UUID REFERENCES direct_messages(id) ON DELETE CASCADE, read_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), CHECK (actor_id IS NULL OR actor_id <> recipient_id));
CREATE INDEX IF NOT EXISTS notifications_inbox_idx ON notifications(recipient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_unread_idx ON notifications(recipient_id, created_at DESC) WHERE read_at IS NULL;
COMMIT;