-- Manual Patch for Environments Table
-- Add missing columns that Hibernate failed to create automatically

-- Use IF NOT EXISTS to prevent errors if already present
ALTER TABLE environments ADD COLUMN IF NOT EXISTS is_global BOOLEAN DEFAULT FALSE;
ALTER TABLE environments ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- Update existing records if necessary
-- For this specific tool, is_global should definitely be false for existing user-created environments
UPDATE environments SET is_global = FALSE WHERE is_global IS NULL;
UPDATE environments SET is_active = TRUE WHERE is_active IS NULL;
