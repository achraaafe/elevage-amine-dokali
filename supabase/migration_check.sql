-- =====================================================
-- MIGRATION CHECK
-- Run this to verify automation migration objects exist
-- =====================================================

-- Check functions
SELECT 
  p.proname as object_name,
  'function' as object_type,
  EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = p.proname 
    AND pronamespace = 'public'::regnamespace
  ) as exists
FROM (VALUES 
  ('set_animal_weight'),
  ('update_weight_entry'),
  ('delete_weight_entry'),
  ('handle_animal_initial_weight'),
  ('upsert_auto_transaction'),
  ('delete_auto_transaction'),
  ('handle_animal_auto_transaction'),
  ('delete_animal_auto_transaction'),
  ('delete_stock_movement_auto_transaction'),
  ('handle_stock_movement_auto_transaction'),
  ('delete_medication_auto_transaction'),
  ('handle_medication_auto_transaction'),
  ('delete_health_treatment_auto_transaction'),
  ('handle_health_treatment_auto_transaction'),
  ('delete_payment_auto_transaction'),
  ('handle_payment_auto_transaction'),
  ('handle_stock_movement_sync_inventory'),
  ('handle_stock_movement_delete_sync_inventory'),
  ('handle_feed_inventory_create_movement'),
  ('handle_breeding_create_gestation'),
  ('register_birth'),
  ('trigger_set_updated_at')
) p(proname)

UNION ALL

-- Check added columns
SELECT 
  c.table_name || '.' || c.column_name as object_name,
  'column' as object_type,
  EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = c.table_name 
    AND column_name = c.column_name
  ) as exists
FROM (VALUES 
  ('weights', 'previous_weight'),
  ('transactions', 'source_table'),
  ('transactions', 'source_id'),
  ('transactions', 'is_auto'),
  ('stock_movements', 'total_cost'),
  ('births', 'birth_id')
) c(table_name, column_name)

UNION ALL

-- Check triggers
SELECT 
  t.trigger_name as object_name,
  'trigger' as object_type,
  EXISTS (
    SELECT 1 FROM pg_trigger 
    JOIN pg_class ON pg_trigger.tgrelid = pg_class.oid
    JOIN pg_namespace ON pg_class.relnamespace = pg_namespace.oid
    WHERE pg_namespace.nspname = 'public'
    AND pg_trigger.tgname = t.trigger_name
    AND NOT pg_trigger.tgisinternal
  ) as exists
FROM (VALUES 
  ('on_animal_create_initial_weight'),
  ('on_animal_auto_transaction'),
  ('on_animal_delete_auto_transaction'),
  ('on_stock_movement_auto_transaction'),
  ('on_medication_auto_transaction'),
  ('on_health_treatment_auto_transaction'),
  ('on_payment_auto_transaction'),
  ('on_payment_delete_auto_transaction'),
  ('on_stock_movement_sync_inventory'),
  ('on_stock_movement_delete_sync_inventory'),
  ('on_feed_inventory_create_movement'),
  ('on_breeding_create_gestation'),
  ('set_updated_at_weights')
) t(trigger_name)

UNION ALL

-- Check views
SELECT 
  v.view_name as object_name,
  'view' as object_type,
  EXISTS (
    SELECT 1 FROM information_schema.views 
    WHERE table_schema = 'public' 
    AND table_name = v.view_name
  ) as exists
FROM (VALUES 
  ('customer_balances'),
  ('financial_summary'),
  ('animal_sale_margins'),
  ('profit_loss_summary')
) v(view_name)

UNION ALL

-- Check indexes
SELECT 
  i.index_name as object_name,
  'index' as object_type,
  EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE schemaname = 'public' 
    AND indexname = i.index_name
  ) as exists
FROM (VALUES 
  ('transactions_source_unique'),
  ('idx_transactions_source_id')
) i(index_name)

ORDER BY object_type, object_name;
