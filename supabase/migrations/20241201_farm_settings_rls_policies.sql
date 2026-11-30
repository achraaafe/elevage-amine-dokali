-- Migration: Ensure RLS policies exist for farm_settings
-- Timestamp: 2024-12-01
-- This ensures policies for authenticated users to manage their own farm settings

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own settings" ON public.farm_settings;
DROP POLICY IF EXISTS "Users can insert own settings" ON public.farm_settings;
DROP POLICY IF EXISTS "Users can update own settings" ON public.farm_settings;

-- Create policies for authenticated users
CREATE POLICY "Users can view own settings" ON public.farm_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings" ON public.farm_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings" ON public.farm_settings
    FOR UPDATE USING (auth.uid() = user_id);

-- Notify PostgREST to reload schema
NOTIFY pgrst, 'reload schema';
