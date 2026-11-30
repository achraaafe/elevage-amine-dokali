-- Migration: Add Telegram notification columns to farm_settings
-- Timestamp: 2024-12-01
-- Replaces WhatsApp with Telegram Bot API

-- Add Telegram columns
ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS telegram_chat_id TEXT,
ADD COLUMN IF NOT EXISTS telegram_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS telegram_daily_summary_time TEXT DEFAULT '20:00',
ADD COLUMN IF NOT EXISTS telegram_last_summary_date DATE;

-- Optionally drop WhatsApp columns (commented out - keeping for now)
-- ALTER TABLE public.farm_settings 
-- DROP COLUMN IF EXISTS whatsapp_number,
-- DROP COLUMN IF EXISTS whatsapp_enabled,
-- DROP COLUMN IF EXISTS whatsapp_daily_summary_time,
-- DROP COLUMN IF EXISTS whatsapp_last_summary_date;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
