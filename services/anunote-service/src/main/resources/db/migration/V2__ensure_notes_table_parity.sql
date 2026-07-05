-- Ensure notes table exists with correct parity fields
CREATE TABLE IF NOT EXISTS notes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       VARCHAR(255) NOT NULL,
  title         VARCHAR(500) NOT NULL DEFAULT 'Untitled',
  type          VARCHAR(50) DEFAULT 'notes',
  content       TEXT DEFAULT '',
  content_size  BIGINT DEFAULT 0,
  is_starred    BOOLEAN DEFAULT false,
  is_shared     BOOLEAN DEFAULT false,
  is_saved      BOOLEAN DEFAULT false,
  shared_by_name VARCHAR(255),
  shared_by_avatar TEXT,
  access_level  VARCHAR(50) DEFAULT 'owner',
  is_deleted    BOOLEAN DEFAULT false,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_opened_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure indexes exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_notes_user_id') THEN
    CREATE INDEX idx_notes_user_id ON notes(user_id);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_notes_user_updated') THEN
    CREATE INDEX idx_notes_user_updated ON notes(user_id, updated_at DESC);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_notes_user_starred') THEN
    CREATE INDEX idx_notes_user_starred ON notes(user_id, is_starred DESC, updated_at DESC);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_notes_search') THEN
    CREATE INDEX idx_notes_search ON notes 
      USING gin(to_tsvector('english', title || ' ' || content));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = 'idx_notes_deleted_cleanup') THEN
    CREATE INDEX idx_notes_deleted_cleanup ON notes(is_deleted, updated_at)
      WHERE is_deleted = true;
  END IF;
END $$;

-- Ensure trigger/function for auto-updating updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN 
  NEW.updated_at = NOW(); 
  RETURN NEW; 
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS notes_updated_at ON notes;
CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
