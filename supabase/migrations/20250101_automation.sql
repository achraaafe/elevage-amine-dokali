-- =====================================================
-- SARDI AUTOMATION MIGRATION
-- Idempotent migration for automation features
-- =====================================================

-- =====================================================
-- 1. WEIGHTS AUTOMATION
-- =====================================================

-- Add previous_weight to weights table
ALTER TABLE weights 
ADD COLUMN IF NOT EXISTS previous_weight numeric;

-- Ensure animals.current_weight exists (it already does based on schema)
-- No action needed

-- Function: set_animal_weight
CREATE OR REPLACE FUNCTION set_animal_weight(
  p_animal_id uuid,
  p_weight numeric,
  p_date date DEFAULT CURRENT_DATE,
  p_note text DEFAULT NULL
) RETURNS weights
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_current_weight numeric;
  v_weight_row weights;
BEGIN
  -- Get current weight from animals table
  SELECT current_weight INTO v_current_weight
  FROM animals
  WHERE id = p_animal_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Animal not found';
  END IF;
  
  -- Insert weights row with previous_weight
  INSERT INTO weights (user_id, animal_id, weight, previous_weight, date, notes)
  VALUES (auth.uid(), p_animal_id, p_weight, v_current_weight, p_date, p_note)
  RETURNING * INTO v_weight_row;
  
  -- Update animals.current_weight
  UPDATE animals
  SET current_weight = p_weight
  WHERE id = p_animal_id AND user_id = auth.uid();
  
  RETURN v_weight_row;
END;
$$;

-- Function: update_weight_entry
CREATE OR REPLACE FUNCTION update_weight_entry(
  p_weight_id uuid,
  p_weight numeric,
  p_date date,
  p_note text
) RETURNS weights
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_animal_id uuid;
BEGIN
  -- Get animal_id and verify ownership
  SELECT animal_id INTO v_animal_id
  FROM weights
  WHERE id = p_weight_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Weight entry not found';
  END IF;
  
  -- Update the weight entry
  UPDATE weights
  SET weight = p_weight, date = p_date, notes = p_note
  WHERE id = p_weight_id AND user_id = auth.uid()
  RETURNING *;
  
  -- Recompute animals.current_weight from latest entry
  UPDATE animals
  SET current_weight = (
    SELECT weight
    FROM weights
    WHERE animal_id = v_animal_id AND user_id = auth.uid()
    ORDER BY date DESC, created_at DESC
    LIMIT 1
  )
  WHERE id = v_animal_id;
  
  -- Return updated row
  RETURN (
    SELECT * FROM weights WHERE id = p_weight_id
  );
END;
$$;

-- Function: delete_weight_entry
CREATE OR REPLACE FUNCTION delete_weight_entry(p_weight_id uuid) RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_animal_id uuid;
BEGIN
  -- Get animal_id and verify ownership
  SELECT animal_id INTO v_animal_id
  FROM weights
  WHERE id = p_weight_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Weight entry not found';
  END IF;
  
  -- Delete the weight entry
  DELETE FROM weights
  WHERE id = p_weight_id AND user_id = auth.uid();
  
  -- Recompute animals.current_weight from latest entry
  UPDATE animals
  SET current_weight = (
    SELECT weight
    FROM weights
    WHERE animal_id = v_animal_id AND user_id = auth.uid()
    ORDER BY date DESC, created_at DESC
    LIMIT 1
  )
  WHERE id = v_animal_id;
END;
$$;

-- Function: Create initial weight entry when animal is created with initial_weight
CREATE OR REPLACE FUNCTION handle_animal_initial_weight() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  -- Insert first weights row for the animal
  INSERT INTO weights (user_id, animal_id, weight, previous_weight, date, notes)
  VALUES (NEW.user_id, NEW.id, NEW.initial_weight, NULL, COALESCE(NEW.birth_date, CURRENT_DATE), 'Initial weight');
  
  -- Ensure current_weight is set
  UPDATE animals
  SET current_weight = NEW.initial_weight
  WHERE id = NEW.id;
  
  RETURN NEW;
END;
$$;

-- Trigger: Create initial weight entry when animal is created with initial_weight
DROP TRIGGER IF EXISTS on_animal_create_initial_weight ON animals;
CREATE TRIGGER on_animal_create_initial_weight
AFTER INSERT ON animals
FOR EACH ROW
WHEN (NEW.initial_weight IS NOT NULL)
EXECUTE FUNCTION handle_animal_initial_weight();

-- Backfill: Animals without any weights row get one from current/initial weight
INSERT INTO weights (user_id, animal_id, weight, previous_weight, date, notes)
SELECT 
  a.user_id,
  a.id,
  COALESCE(a.current_weight, a.initial_weight, 0),
  NULL,
  COALESCE(a.birth_date, a.created_at::date),
  'Backfilled initial weight'
FROM animals a
WHERE a.user_id = auth.uid()
  AND NOT EXISTS (
    SELECT 1 FROM weights w WHERE w.animal_id = a.id
  )
ON CONFLICT DO NOTHING;

-- =====================================================
-- 2. AUTO TRANSACTIONS
-- =====================================================

-- Add columns to transactions
ALTER TABLE transactions
ADD COLUMN IF NOT EXISTS source_table text,
ADD COLUMN IF NOT EXISTS source_id uuid,
ADD COLUMN IF NOT EXISTS is_auto boolean DEFAULT false;

-- Add unique index to prevent duplicate auto transactions
CREATE UNIQUE INDEX IF NOT EXISTS transactions_source_unique 
ON transactions (source_table, source_id) 
WHERE source_id IS NOT NULL;

-- Add total_cost to stock_movements for purchase tracking
ALTER TABLE stock_movements
ADD COLUMN IF NOT EXISTS total_cost numeric;

-- Function: Create or update auto transaction
CREATE OR REPLACE FUNCTION upsert_auto_transaction(
  p_source_table text,
  p_source_id uuid,
  p_type text,
  p_category text,
  p_amount numeric,
  p_date date,
  p_animal_id uuid DEFAULT NULL,
  p_counterparty text DEFAULT NULL,
  p_description text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  INSERT INTO transactions (
    user_id, type, category, amount, transaction_date, 
    animal_id, counterparty, description, source_table, source_id, is_auto
  )
  VALUES (
    auth.uid(), p_type, p_category, p_amount, p_date,
    p_animal_id, p_counterparty, p_description, p_source_table, p_source_id, true
  )
  ON CONFLICT (source_table, source_id)
  WHERE source_id IS NOT NULL
  DO UPDATE SET
    type = EXCLUDED.type,
    category = EXCLUDED.category,
    amount = EXCLUDED.amount,
    transaction_date = EXCLUDED.transaction_date,
    animal_id = EXCLUDED.animal_id,
    counterparty = EXCLUDED.counterparty,
    description = EXCLUDED.description;
END;
$$;

-- Function: Delete auto transaction
CREATE OR REPLACE FUNCTION delete_auto_transaction(p_source_table text, p_source_id uuid) RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  DELETE FROM transactions
  WHERE source_table = p_source_table 
    AND source_id = p_source_id 
    AND is_auto = true 
    AND user_id = auth.uid();
END;
$$;

-- Function: Auto transaction for animal purchases
CREATE OR REPLACE FUNCTION handle_animal_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM upsert_auto_transaction(
    'animals',
    NEW.id,
    'expense',
    'animal purchase',
    NEW.purchase_price,
    COALESCE(NEW.purchase_date, NEW.created_at::date),
    NEW.id,
    NEW.seller_name,
    'شراء حيوان: ' || COALESCE(NEW.tag_number, NEW.name)
  );
  RETURN NEW;
END;
$$;

-- Trigger: Auto transaction for animal purchases
DROP TRIGGER IF EXISTS on_animal_auto_transaction ON animals;
CREATE TRIGGER on_animal_auto_transaction
AFTER INSERT OR UPDATE ON animals
FOR EACH ROW
WHEN (NEW.source = 'purchased' AND NEW.purchase_price > 0)
EXECUTE FUNCTION handle_animal_auto_transaction();

-- Function: Delete auto transaction when animal is deleted (wrapper for trigger)
CREATE OR REPLACE FUNCTION delete_animal_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM delete_auto_transaction('animals', OLD.id);
  RETURN OLD;
END;
$$;

-- Trigger: Delete auto transaction when animal is deleted
DROP TRIGGER IF EXISTS on_animal_delete_auto_transaction ON animals;
CREATE TRIGGER on_animal_delete_auto_transaction
AFTER DELETE ON animals
FOR EACH ROW
EXECUTE FUNCTION delete_animal_auto_transaction();

-- Function: Delete auto transaction when stock movement is deleted
CREATE OR REPLACE FUNCTION delete_stock_movement_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM delete_auto_transaction('stock_movements', OLD.id);
  RETURN OLD;
END;
$$;

-- Function: Auto transaction for stock movements (purchases)
CREATE OR REPLACE FUNCTION handle_stock_movement_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM upsert_auto_transaction(
    'stock_movements',
    NEW.id,
    'expense',
    'feed purchase',
    NEW.total_cost,
    NEW.date,
    NULL,
    NEW.user_id::text,
    'شراء علف'
  );
  RETURN NEW;
END;
$$;

-- Trigger: Auto transaction for stock movements (purchases)
DROP TRIGGER IF EXISTS on_stock_movement_auto_transaction ON stock_movements;
CREATE TRIGGER on_stock_movement_auto_transaction
AFTER INSERT OR UPDATE ON stock_movements
FOR EACH ROW
WHEN (NEW.type = 'in' AND NEW.total_cost > 0)
EXECUTE FUNCTION handle_stock_movement_auto_transaction();

-- Function: Delete auto transaction when medication is deleted
CREATE OR REPLACE FUNCTION delete_medication_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM delete_auto_transaction('medications', OLD.id);
  RETURN OLD;
END;
$$;

-- Function: Auto transaction for medication purchases
CREATE OR REPLACE FUNCTION handle_medication_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_total_cost numeric;
BEGIN
  v_total_cost := NEW.quantity * NEW.cost_per_unit;
  
  PERFORM upsert_auto_transaction(
    'medications',
    NEW.id,
    'expense',
    'medication purchase',
    v_total_cost,
    NEW.created_at::date,
    NULL,
    NULL,
    'شراء دواء: ' || NEW.name
  );
  RETURN NEW;
END;
$$;

-- Trigger: Auto transaction for medication purchases
DROP TRIGGER IF EXISTS on_medication_auto_transaction ON medications;
CREATE TRIGGER on_medication_auto_transaction
AFTER INSERT OR UPDATE ON medications
FOR EACH ROW
WHEN (NEW.quantity > 0 AND NEW.cost_per_unit > 0)
EXECUTE FUNCTION handle_medication_auto_transaction();

-- Function: Delete auto transaction when health treatment is deleted
CREATE OR REPLACE FUNCTION delete_health_treatment_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM delete_auto_transaction('health_treatments', OLD.id);
  RETURN OLD;
END;
$$;

-- Function: Auto transaction for health treatments (service cost)
CREATE OR REPLACE FUNCTION handle_health_treatment_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM upsert_auto_transaction(
    'health_treatments',
    NEW.id,
    'expense',
    'treatment / vet service',
    NEW.cost,
    NEW.administered_date,
    NEW.animal_id,
    NEW.vet_name,
    'خدمة علاج: ' || COALESCE(NEW.treatment_type, NEW.medication_name)
  );
  RETURN NEW;
END;
$$;

-- Trigger: Auto transaction for health treatments (service cost)
DROP TRIGGER IF EXISTS on_health_treatment_auto_transaction ON health_treatments;
CREATE TRIGGER on_health_treatment_auto_transaction
AFTER INSERT OR UPDATE ON health_treatments
FOR EACH ROW
WHEN (NEW.cost > 0)
EXECUTE FUNCTION handle_health_treatment_auto_transaction();

-- Function: Delete auto transaction when payment is deleted
CREATE OR REPLACE FUNCTION delete_payment_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  PERFORM delete_auto_transaction('payments', OLD.id);
  RETURN OLD;
END;
$$;

-- Function: Auto transaction for payments (including advances)
CREATE OR REPLACE FUNCTION handle_payment_auto_transaction() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_category text;
  v_customer_name text;
BEGIN
  -- Determine category based on sale_id
  IF NEW.sale_id IS NOT NULL THEN
    v_category := 'Eid sales';
  ELSE
    v_category := 'customer advance';
  END IF;
  
  -- Get customer name if available
  SELECT c.name INTO v_customer_name
  FROM sales s
  JOIN customers c ON c.id = s.customer_id
  WHERE s.id = NEW.sale_id;
  
  PERFORM upsert_auto_transaction(
    'payments',
    NEW.id,
    'income',
    v_category,
    NEW.amount,
    NEW.payment_date,
    NULL,
    v_customer_name,
    'دفعة: ' || COALESCE(v_category, '')
  );
  RETURN NEW;
END;
$$;

-- Trigger: Auto transaction for payments (including advances)
DROP TRIGGER IF EXISTS on_payment_auto_transaction ON payments;
CREATE TRIGGER on_payment_auto_transaction
AFTER INSERT OR UPDATE ON payments
FOR EACH ROW
WHEN (NEW.amount > 0)
EXECUTE FUNCTION handle_payment_auto_transaction();

-- Trigger: Delete auto transaction when payment is deleted
DROP TRIGGER IF EXISTS on_payment_delete_auto_transaction ON payments;
CREATE TRIGGER on_payment_delete_auto_transaction
AFTER DELETE ON payments
FOR EACH ROW
EXECUTE FUNCTION delete_payment_auto_transaction();

-- =====================================================
-- 3. FEED STOCK AUTOMATION
-- =====================================================

-- Add quantity_kg to feed_inventory (rename from quantity for clarity)
ALTER TABLE feed_inventory
ADD COLUMN IF NOT EXISTS quantity_kg numeric;

-- Backfill quantity_kg from quantity
UPDATE feed_inventory
SET quantity_kg = quantity
WHERE quantity_kg IS NULL;

-- Function: Keep feed_inventory.quantity_kg in sync with stock_movements
CREATE OR REPLACE FUNCTION handle_stock_movement_sync_inventory() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_current_stock numeric;
  v_quantity_change numeric;
BEGIN
  -- Get current stock
  SELECT COALESCE(quantity_kg, 0) INTO v_current_stock
  FROM feed_inventory
  WHERE id = NEW.feed_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Feed item not found';
  END IF;
  
  -- Calculate quantity change
  v_quantity_change := CASE WHEN NEW.type = 'in' THEN NEW.quantity ELSE -NEW.quantity END;
  
  -- Check if stock is sufficient for 'out' movement
  IF NEW.type = 'out' AND v_current_stock + v_quantity_change < 0 THEN
    RAISE EXCEPTION 'Insufficient stock. Current: %, Required: %', v_current_stock, NEW.quantity;
  END IF;
  
  -- Update inventory
  UPDATE feed_inventory
  SET quantity_kg = v_current_stock + v_quantity_change
  WHERE id = NEW.feed_id AND user_id = auth.uid();
  
  RETURN NEW;
END;
$$;

-- Trigger: Keep feed_inventory.quantity_kg in sync with stock_movements
DROP TRIGGER IF EXISTS on_stock_movement_sync_inventory ON stock_movements;
CREATE TRIGGER on_stock_movement_sync_inventory
AFTER INSERT OR UPDATE ON stock_movements
FOR EACH ROW
EXECUTE FUNCTION handle_stock_movement_sync_inventory();

-- Function: Reverse stock effect on delete
CREATE OR REPLACE FUNCTION handle_stock_movement_delete_sync_inventory() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_current_stock numeric;
  v_quantity_change numeric;
BEGIN
  -- Get current stock
  SELECT COALESCE(quantity_kg, 0) INTO v_current_stock
  FROM feed_inventory
  WHERE id = OLD.feed_id AND user_id = auth.uid();
  
  IF NOT FOUND THEN
    RETURN OLD;
  END IF;
  
  -- Reverse the old effect
  v_quantity_change := CASE WHEN OLD.type = 'in' THEN -OLD.quantity ELSE OLD.quantity END;
  
  -- Update inventory
  UPDATE feed_inventory
  SET quantity_kg = v_current_stock + v_quantity_change
  WHERE id = OLD.feed_id AND user_id = auth.uid();
  
  RETURN OLD;
END;
$$;

-- Trigger: Reverse stock effect on delete
DROP TRIGGER IF EXISTS on_stock_movement_delete_sync_inventory ON stock_movements;
CREATE TRIGGER on_stock_movement_delete_sync_inventory
AFTER DELETE ON stock_movements
FOR EACH ROW
EXECUTE FUNCTION handle_stock_movement_delete_sync_inventory();

-- Function: Auto-create 'in' movement when feed item is created with initial quantity
CREATE OR REPLACE FUNCTION handle_feed_inventory_create_movement() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  -- Auto-create initial 'in' movement
  INSERT INTO stock_movements (
    user_id, feed_id, type, quantity, date, notes, total_cost
  )
  VALUES (
    NEW.user_id, NEW.id, 'in', NEW.quantity_kg, 
    COALESCE(NEW.purchase_date, CURRENT_DATE), 
    'Initial stock', 
    CASE WHEN NEW.cost_per_unit IS NOT NULL THEN NEW.quantity_kg * NEW.cost_per_unit ELSE NULL END
  );
  
  RETURN NEW;
END;
$$;

-- Trigger: Auto-create 'in' movement when feed item is created with initial quantity
DROP TRIGGER IF EXISTS on_feed_inventory_create_movement ON feed_inventory;
CREATE TRIGGER on_feed_inventory_create_movement
AFTER INSERT ON feed_inventory
FOR EACH ROW
WHEN (NEW.quantity_kg > 0)
EXECUTE FUNCTION handle_feed_inventory_create_movement();

-- =====================================================
-- 4. BREEDING -> GESTATION AUTOMATION
-- =====================================================

-- Add gestation_days to farm_settings
ALTER TABLE farm_settings
ADD COLUMN IF NOT EXISTS gestation_days integer DEFAULT 150;

-- Update gestation status enum values
-- Note: PostgreSQL doesn't support ALTER TYPE directly, so we'll use text and check constraints
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'check_gestation_status' 
    AND conrelid = 'gestations'::regclass
  ) THEN
    ALTER TABLE gestations
    ADD CONSTRAINT check_gestation_status 
    CHECK (status IN ('active', 'completed', 'lost', 'pregnant', 'confirmed', 'aborted', 'born'));
  END IF;
END $$;

-- Add birth_id to gestations
ALTER TABLE gestations
ADD COLUMN IF NOT EXISTS birth_id uuid;

-- Function: Create gestation from breeding
CREATE OR REPLACE FUNCTION handle_breeding_create_gestation() RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_gestation_days integer;
  v_expected_due_date date;
  v_ewe_sex text;
  v_ram_sex text;
  v_active_gestation_count integer;
BEGIN
  -- Get gestation_days from farm_settings
  SELECT COALESCE(gestation_days, 150) INTO v_gestation_days
  FROM farm_settings
  WHERE user_id = auth.uid();
  
  -- Calculate expected due date
  v_expected_due_date := NEW.breeding_date + (v_gestation_days || ' days')::interval;
  
  -- Check ram is male
  SELECT sex INTO v_ram_sex
  FROM animals
  WHERE id = NEW.ram_id AND user_id = auth.uid();
  
  IF v_ram_sex != 'M' THEN
    RAISE EXCEPTION 'Ram must be male';
  END IF;
  
  -- Check ewe is female
  SELECT sex INTO v_ewe_sex
  FROM animals
  WHERE id = NEW.ewe_id AND user_id = auth.uid();
  
  IF v_ewe_sex != 'F' THEN
    RAISE EXCEPTION 'Ewe must be female';
  END IF;
  
  -- Check ewe doesn't already have an active gestation
  SELECT COUNT(*) INTO v_active_gestation_count
  FROM gestations
  WHERE ewe_id = NEW.ewe_id 
    AND user_id = auth.uid()
    AND status IN ('active', 'pregnant', 'confirmed');
  
  IF v_active_gestation_count > 0 THEN
    RAISE EXCEPTION 'Ewe already has an active pregnancy';
  END IF;
  
  -- Create gestation
  INSERT INTO gestations (
    user_id, ewe_id, breeding_id, expected_due_date, status
  )
  VALUES (
    auth.uid(), NEW.ewe_id, NEW.id, v_expected_due_date, 'active'
  );
  
  RETURN NEW;
END;
$$;

-- Trigger: Create gestation from breeding
DROP TRIGGER IF EXISTS on_breeding_create_gestation ON breedings;
CREATE TRIGGER on_breeding_create_gestation
AFTER INSERT ON breedings
FOR EACH ROW
EXECUTE FUNCTION handle_breeding_create_gestation();

-- =====================================================
-- 5. BIRTHS AUTOMATION
-- =====================================================

-- Function: register_birth
CREATE OR REPLACE FUNCTION register_birth(
  p_ewe_id uuid,
  p_birth_date date,
  p_ram_id uuid DEFAULT NULL,
  p_gestation_id uuid DEFAULT NULL,
  p_male_lambs integer DEFAULT 0,
  p_female_lambs integer DEFAULT 0,
  p_stillborn_lambs integer DEFAULT 0,
  p_delivery_type text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_register_lambs_as_animals boolean DEFAULT false,
  p_lambs_data json DEFAULT '[]' -- Array of {tag_number, sex, weight}
) RETURNS births
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  v_birth births;
  v_total_lambs integer;
  v_lamb json;
  v_lamb_tag text;
  v_lamb_sex text;
  v_lamb_weight numeric;
  v_new_animal_id uuid;
BEGIN
  -- Calculate total lambs
  v_total_lambs := p_male_lambs + p_female_lambs + p_stillborn_lambs;
  
  -- Insert birth
  INSERT INTO births (
    user_id, ewe_id, ram_id, gestation_id, birth_date,
    male_lambs, female_lambs, stillborn_lambs, total_lambs,
    number_of_lambs, live_lambs, delivery_type, notes
  )
  VALUES (
    auth.uid(), p_ewe_id, p_ram_id, p_gestation_id, p_birth_date,
    p_male_lambs, p_female_lambs, p_stillborn_lambs, v_total_lambs,
    p_male_lambs + p_female_lambs, p_male_lambs + p_female_lambs,
    p_delivery_type, p_notes
  )
  RETURNING * INTO v_birth;
  
  -- Update gestation to completed with birth_id
  IF p_gestation_id IS NOT NULL THEN
    UPDATE gestations
    SET status = 'completed', birth_id = v_birth.id
    WHERE id = p_gestation_id AND user_id = auth.uid();
  END IF;
  
  -- Register lambs as animals if requested
  IF p_register_lambs_as_animals THEN
    FOREACH v_lamb IN ARRAY p_lambs_data
    LOOP
      v_lamb_tag := v_lamb->>'tag_number';
      v_lamb_sex := v_lamb->>'sex';
      v_lamb_weight := (v_lamb->>'weight')::numeric;
      
      -- Create animal
      INSERT INTO animals (
        user_id, tag_number, sex, birth_date, source,
        mother_id, father_id, initial_weight, current_weight
      )
      VALUES (
        auth.uid(), v_lamb_tag, v_lamb_sex, p_birth_date, 'born_on_farm',
        p_ewe_id, p_ram_id, v_lamb_weight, v_lamb_weight
      )
      RETURNING id INTO v_new_animal_id;
      
      -- Create initial weight entry
      INSERT INTO weights (user_id, animal_id, weight, previous_weight, date, notes)
      VALUES (auth.uid(), v_new_animal_id, v_lamb_weight, NULL, p_birth_date, 'Birth weight');
    END LOOP;
  END IF;
  
  RETURN v_birth;
END;
$$;

-- =====================================================
-- 6. CUSTOMER ADVANCES
-- =====================================================

-- Add customer_id and kind to payments
ALTER TABLE payments
ADD COLUMN IF NOT EXISTS customer_id uuid,
ADD COLUMN IF NOT EXISTS kind text CHECK (kind IN ('advance', 'payment'));

-- Make sale_id nullable
ALTER TABLE payments
ALTER COLUMN sale_id DROP NOT NULL;

-- Backfill kind for existing payments
UPDATE payments
SET kind = 'payment'
WHERE kind IS NULL;

-- View: customer_balances
CREATE OR REPLACE VIEW customer_balances AS
SELECT 
  c.id as customer_id,
  c.name as customer_name,
  COALESCE(
    (SELECT COALESCE(SUM(amount), 0) 
     FROM payments p 
     WHERE p.customer_id = c.id AND p.kind = 'advance' AND p.sale_id IS NULL),
    0
  ) as total_advances,
  COALESCE(
    (SELECT COALESCE(SUM(price), 0) 
     FROM sales s 
     WHERE s.customer_id = c.id),
    0
  ) as total_sales,
  COALESCE(
    (SELECT COALESCE(SUM(amount), 0) 
     FROM payments p 
     WHERE p.customer_id = c.id),
    0
  ) as total_paid,
  COALESCE(
    (SELECT COALESCE(SUM(price), 0) 
     FROM sales s 
     WHERE s.customer_id = c.id),
    0
  ) - COALESCE(
    (SELECT COALESCE(SUM(amount), 0) 
     FROM payments p 
     WHERE p.customer_id = c.id),
    0
  ) as remaining
FROM customers c
WHERE c.user_id = auth.uid();

ALTER VIEW customer_balances SET (security_invoker = true);

-- =====================================================
-- 7. FINANCIAL VIEWS
-- =====================================================

-- View: financial_summary
CREATE OR REPLACE VIEW financial_summary AS
SELECT 
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) - 
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as balance
FROM transactions
WHERE user_id = auth.uid();

ALTER VIEW financial_summary SET (security_invoker = true);

-- View: animal_sale_margins
-- Formula: margin = sale_price - (purchase_price + treatment_costs)
-- Born on farm animals have purchase_price = 0
CREATE OR REPLACE VIEW animal_sale_margins AS
SELECT 
  s.id as sale_id,
  s.animal_id,
  a.tag_number,
  a.name,
  s.price as sale_price,
  COALESCE(a.purchase_price, 0) as purchase_cost,
  COALESCE(
    (SELECT COALESCE(SUM(cost), 0)
     FROM health_treatments ht
     WHERE ht.animal_id = a.id AND ht.user_id = auth.uid()),
    0
  ) as treatment_cost,
  s.price - COALESCE(a.purchase_price, 0) - COALESCE(
    (SELECT COALESCE(SUM(cost), 0)
     FROM health_treatments ht
     WHERE ht.animal_id = a.id AND ht.user_id = auth.uid()),
    0
  ) as margin
FROM sales s
JOIN animals a ON a.id = s.animal_id
WHERE s.user_id = auth.uid()
  AND s.status = 'sold'
  AND a.user_id = auth.uid();

ALTER VIEW animal_sale_margins SET (security_invoker = true);

-- View: profit_loss_summary
CREATE OR REPLACE VIEW profit_loss_summary AS
SELECT 
  COALESCE(SUM(CASE WHEN margin > 0 THEN margin ELSE 0 END), 0) as profit_total,
  ABS(COALESCE(SUM(CASE WHEN margin < 0 THEN margin ELSE 0 END), 0)) as loss_total
FROM animal_sale_margins;

ALTER VIEW profit_loss_summary SET (security_invoker = true);

-- =====================================================
-- 8. INDEXES AND UPDATED_AT TRIGGERS
-- =====================================================

-- Index for weights.animal_id
CREATE INDEX IF NOT EXISTS idx_weights_animal_id ON weights(animal_id);

-- Index for weights.date
CREATE INDEX IF NOT EXISTS idx_weights_date ON weights(date);

-- Index for stock_movements.feed_id
CREATE INDEX IF NOT EXISTS idx_stock_movements_feed_id ON stock_movements(feed_id);

-- Index for stock_movements.date
CREATE INDEX IF NOT EXISTS idx_stock_movements_date ON stock_movements(date);

-- Index for gestations.ewe_id
CREATE INDEX IF NOT EXISTS idx_gestations_ewe_id ON gestations(ewe_id);

-- Index for gestations.breeding_id
CREATE INDEX IF NOT EXISTS idx_gestations_breeding_id ON gestations(breeding_id);

-- Index for gestations.birth_id
CREATE INDEX IF NOT EXISTS idx_gestations_birth_id ON gestations(birth_id);

-- Index for births.ewe_id
CREATE INDEX IF NOT EXISTS idx_births_ewe_id ON births(ewe_id);

-- Index for births.gestation_id
CREATE INDEX IF NOT EXISTS idx_births_gestation_id ON births(gestation_id);

-- Index for payments.customer_id
CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON payments(customer_id);

-- Index for payments.sale_id
CREATE INDEX IF NOT EXISTS idx_payments_sale_id ON payments(sale_id);

-- Index for transactions.source_table
CREATE INDEX IF NOT EXISTS idx_transactions_source_table ON transactions(source_table);

-- Index for transactions.source_id
CREATE INDEX IF NOT EXISTS idx_transactions_source_id ON transactions(source_id);

-- Updated_at trigger for weights (if not exists)
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_weights ON weights;
CREATE TRIGGER set_updated_at_weights
BEFORE UPDATE ON weights
FOR EACH ROW
EXECUTE FUNCTION trigger_set_updated_at();

-- =====================================================
-- 9. RLS POLICIES FOR NEW FUNCTIONS
-- =====================================================

-- Grant execute on new functions to authenticated users
GRANT EXECUTE ON FUNCTION set_animal_weight TO authenticated;
GRANT EXECUTE ON FUNCTION update_weight_entry TO authenticated;
GRANT EXECUTE ON FUNCTION delete_weight_entry TO authenticated;
GRANT EXECUTE ON FUNCTION register_birth TO authenticated;
GRANT EXECUTE ON FUNCTION upsert_auto_transaction TO authenticated;
GRANT EXECUTE ON FUNCTION delete_auto_transaction TO authenticated;

-- Grant select on new views
GRANT SELECT ON customer_balances TO authenticated;
GRANT SELECT ON financial_summary TO authenticated;
GRANT SELECT ON animal_sale_margins TO authenticated;
GRANT SELECT ON profit_loss_summary TO authenticated;

-- =====================================================
-- END OF MIGRATION
-- =====================================================
