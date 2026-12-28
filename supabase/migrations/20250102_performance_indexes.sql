-- =====================================================
-- PERFORMANCE INDEXES
-- =====================================================

-- Animals table indexes
CREATE INDEX IF NOT EXISTS idx_animals_user_id ON animals(user_id);
CREATE INDEX IF NOT EXISTS idx_animals_sex ON animals(sex);
CREATE INDEX IF NOT EXISTS idx_animals_tag_number ON animals(tag_number);
CREATE INDEX IF NOT EXISTS idx_animals_source ON animals(source);
CREATE INDEX IF NOT EXISTS idx_animals_mother_id ON animals(mother_id);
CREATE INDEX IF NOT EXISTS idx_animals_father_id ON animals(father_id);

-- Weights table indexes
CREATE INDEX IF NOT EXISTS idx_weights_animal_id ON weights(animal_id);
CREATE INDEX IF NOT EXISTS idx_weights_user_id ON weights(user_id);
CREATE INDEX IF NOT EXISTS idx_weights_date ON weights(date DESC);

-- Health treatments table indexes
CREATE INDEX IF NOT EXISTS idx_health_treatments_animal_id ON health_treatments(animal_id);
CREATE INDEX IF NOT EXISTS idx_health_treatments_user_id ON health_treatments(user_id);
CREATE INDEX IF NOT EXISTS idx_health_treatments_date ON health_treatments(administered_date DESC);

-- Health campaigns table indexes
CREATE INDEX IF NOT EXISTS idx_health_campaigns_user_id ON health_campaigns(user_id);

-- Feed inventory table indexes
CREATE INDEX IF NOT EXISTS idx_feed_inventory_user_id ON feed_inventory(user_id);
CREATE INDEX IF NOT EXISTS idx_feed_inventory_name ON feed_inventory(name);

-- Stock movements table indexes
CREATE INDEX IF NOT EXISTS idx_stock_movements_feed_id ON stock_movements(feed_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_user_id ON stock_movements(user_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON stock_movements(type);
CREATE INDEX IF NOT EXISTS idx_stock_movements_date ON stock_movements(date DESC);

-- Transactions table indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_source ON transactions(source_table, source_id);
CREATE INDEX IF NOT EXISTS idx_transactions_is_auto ON transactions(is_auto);

-- Sales table indexes
CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_animal_id ON sales(animal_id);
CREATE INDEX IF NOT EXISTS idx_sales_customer_id ON sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(sale_date DESC);

-- Customers table indexes
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);

-- Payments table indexes
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_sale_id ON payments(sale_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date DESC);

-- Breedings table indexes
CREATE INDEX IF NOT EXISTS idx_breedings_user_id ON breedings(user_id);
CREATE INDEX IF NOT EXISTS idx_breedings_ram_id ON breedings(ram_id);
CREATE INDEX IF NOT EXISTS idx_breedings_ewe_id ON breedings(ewe_id);
CREATE INDEX IF NOT EXISTS idx_breedings_date ON breedings(breeding_date DESC);

-- Gestations table indexes
CREATE INDEX IF NOT EXISTS idx_gestations_user_id ON gestations(user_id);
CREATE INDEX IF NOT EXISTS idx_gestations_ewe_id ON gestations(ewe_id);
CREATE INDEX IF NOT EXISTS idx_gestations_breeding_id ON gestations(breeding_id);
CREATE INDEX IF NOT EXISTS idx_gestations_due_date ON gestations(expected_due_date);

-- Births table indexes
CREATE INDEX IF NOT EXISTS idx_births_user_id ON births(user_id);
CREATE INDEX IF NOT EXISTS idx_births_ewe_id ON births(ewe_id);
CREATE INDEX IF NOT EXISTS idx_births_date ON births(birth_date DESC);

-- Animal groups table indexes
CREATE INDEX IF NOT EXISTS idx_animal_groups_user_id ON animal_groups(user_id);
CREATE INDEX IF NOT EXISTS idx_animal_groups_type ON animal_groups(type);

-- Medications table indexes
CREATE INDEX IF NOT EXISTS idx_medications_user_id ON medications(user_id);

-- Farm settings table indexes
CREATE INDEX IF NOT EXISTS idx_farm_settings_user_id ON farm_settings(user_id);
