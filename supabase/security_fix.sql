-- =====================================================
-- SECURITY FIX
-- Run this ONLY if security_check.sql shows rls_enabled = false or policies = 0
-- This file is IDEMPOTENT and NON-DESTRUCTIVE
-- =====================================================

-- Tables with user_id column - enable RLS and create owner-only policies
DO $$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'animals', 'weights', 'feed_inventory', 'transactions',
    'medications', 'health_treatments', 'health_campaigns',
    'breedings', 'stock_movements', 'customers', 'sales',
    'payments', 'births', 'gestations', 'animal_groups', 'farm_settings'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', table_name);
  END LOOP;
END $$;

-- Create policies for each table (only if missing)
DO $$
DECLARE
  table_name text;
  policy_name text;
BEGIN
  -- SELECT policies
  FOREACH table_name IN ARRAY ARRAY[
    'animals', 'weights', 'feed_inventory', 'transactions',
    'medications', 'health_treatments', 'health_campaigns',
    'breedings', 'stock_movements', 'customers', 'sales',
    'payments', 'births', 'gestations', 'animal_groups', 'farm_settings'
  ]
  LOOP
    policy_name := table_name || '_select_policy';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = table_name 
      AND policyname = policy_name
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON %I 
        FOR SELECT 
        TO authenticated 
        USING (user_id = auth.uid())
      ', policy_name, table_name);
    END IF;
  END LOOP;

  -- INSERT policies
  FOREACH table_name IN ARRAY ARRAY[
    'animals', 'weights', 'feed_inventory', 'transactions',
    'medications', 'health_treatments', 'health_campaigns',
    'breedings', 'stock_movements', 'customers', 'sales',
    'payments', 'births', 'gestations', 'animal_groups', 'farm_settings'
  ]
  LOOP
    policy_name := table_name || '_insert_policy';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = table_name 
      AND policyname = policy_name
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON %I 
        FOR INSERT 
        TO authenticated 
        WITH CHECK (user_id = auth.uid())
      ', policy_name, table_name);
    END IF;
  END LOOP;

  -- UPDATE policies
  FOREACH table_name IN ARRAY ARRAY[
    'animals', 'weights', 'feed_inventory', 'transactions',
    'medications', 'health_treatments', 'health_campaigns',
    'breedings', 'stock_movements', 'customers', 'sales',
    'payments', 'births', 'gestations', 'animal_groups', 'farm_settings'
  ]
  LOOP
    policy_name := table_name || '_update_policy';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = table_name 
      AND policyname = policy_name
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON %I 
        FOR UPDATE 
        TO authenticated 
        USING (user_id = auth.uid()) 
        WITH CHECK (user_id = auth.uid())
      ', policy_name, table_name);
    END IF;
  END LOOP;

  -- DELETE policies
  FOREACH table_name IN ARRAY ARRAY[
    'animals', 'weights', 'feed_inventory', 'transactions',
    'medications', 'health_treatments', 'health_campaigns',
    'breedings', 'stock_movements', 'customers', 'sales',
    'payments', 'births', 'gestations', 'animal_groups', 'farm_settings'
  ]
  LOOP
    policy_name := table_name || '_delete_policy';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' 
      AND tablename = table_name 
      AND policyname = policy_name
    ) THEN
      EXECUTE format('
        CREATE POLICY %I ON %I 
        FOR DELETE 
        TO authenticated 
        USING (user_id = auth.uid())
      ', policy_name, table_name);
    END IF;
  END LOOP;
END $$;

-- Views with security_invoker
DO $$
DECLARE
  view_name text;
BEGIN
  FOREACH view_name IN ARRAY ARRAY[
    'customer_balances', 'financial_summary', 'animal_sale_margins', 'profit_loss_summary'
  ]
  LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.views 
      WHERE table_schema = 'public' 
      AND table_name = view_name
    ) THEN
      EXECUTE format('ALTER VIEW %I SET (security_invoker = true)', view_name);
    END IF;
  END LOOP;
END $$;

-- Tables WITHOUT user_id - listed for manual review
-- These tables may need different policies:
-- eid_settings (single row per user, may need different approach)
