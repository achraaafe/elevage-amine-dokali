-- Migration: Add currency and WhatsApp columns to farm_settings
-- Timestamp: 2024-11-30
-- This migration adds the missing 'currency' column and WhatsApp notification fields

-- Add currency column
ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'MAD';

-- Add WhatsApp notification columns
ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;

ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS whatsapp_enabled BOOLEAN DEFAULT false;

ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS whatsapp_daily_summary_time TEXT DEFAULT '20:00';

-- Add column to track last summary sent (prevent duplicates)
ALTER TABLE public.farm_settings 
ADD COLUMN IF NOT EXISTS whatsapp_last_summary_date DATE;

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
