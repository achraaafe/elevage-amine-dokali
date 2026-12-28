-- =====================================================
-- ADD MISSING birth_id COLUMN TO BIRTHS TABLE
-- This was missed from the automation migration
-- =====================================================

ALTER TABLE births
ADD COLUMN IF NOT EXISTS birth_id uuid;
