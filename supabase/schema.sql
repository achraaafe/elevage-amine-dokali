-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- PROFILES (Extension de auth.users)
-- ============================================
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    farm_name TEXT DEFAULT 'Élevage Ovin Sardi',
    location TEXT DEFAULT 'Settat / Chaouia, Maroc',
    phone TEXT,
    registration_number TEXT,
    language TEXT DEFAULT 'fr',
    theme TEXT DEFAULT 'light',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- GROUPES ET PARCS
-- ============================================
CREATE TABLE public.animal_groups (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'barn',
    capacity INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER animal_groups_updated_at
    BEFORE UPDATE ON public.animal_groups
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- CHEPTEL (ANIMAUX)
-- ============================================
CREATE TABLE public.animals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    tag_number TEXT NOT NULL,
    visual_id TEXT,
    name TEXT,
    breed TEXT NOT NULL DEFAULT 'Sardi',
    sex TEXT NOT NULL,
    birth_date DATE,
    acquisition_type TEXT NOT NULL DEFAULT 'born_on_farm',
    purchase_price DECIMAL(10,2) DEFAULT 0,
    purchase_date DATE,
    souk_name TEXT,
    seller_name TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    mother_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    father_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    group_id UUID REFERENCES public.animal_groups(id) ON DELETE SET NULL,
    current_weight DECIMAL(10,2) DEFAULT 0,
    photo_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER animals_updated_at
    BEFORE UPDATE ON public.animals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_animals_user_id ON public.animals(user_id);
CREATE INDEX idx_animals_tag_number ON public.animals(tag_number);
CREATE INDEX idx_animals_status ON public.animals(status);
CREATE INDEX idx_animals_sex ON public.animals(sex);

-- ============================================
-- SUIVI DU POIDS
-- ============================================
CREATE TABLE public.weights (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    animal_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    weight DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_weights_user_id ON public.weights(user_id);
CREATE INDEX idx_weights_animal_id ON public.weights(animal_id);
CREATE INDEX idx_weights_date ON public.weights(date);

-- ============================================
-- REPRODUCTION & SAILLIES
-- ============================================
CREATE TABLE public.breedings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    ram_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    ewe_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    breeding_date DATE NOT NULL,
    type TEXT NOT NULL DEFAULT 'natural',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER breedings_updated_at
    BEFORE UPDATE ON public.breedings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_breedings_user_id ON public.breedings(user_id);

-- ============================================
-- GESTATIONS
-- ============================================
CREATE TABLE public.gestations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    ewe_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    breeding_id UUID REFERENCES public.breedings(id) ON DELETE SET NULL,
    confirmation_date DATE NOT NULL,
    expected_due_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'confirmed',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER gestations_updated_at
    BEFORE UPDATE ON public.gestations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_gestations_user_id ON public.gestations(user_id);
CREATE INDEX idx_gestations_ewe_id ON public.gestations(ewe_id);
CREATE INDEX idx_gestations_expected_due_date ON public.gestations(expected_due_date);

-- ============================================
-- MISES BAS & NAISSANCES
-- ============================================
CREATE TABLE public.births (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    gestation_id UUID REFERENCES public.gestations(id) ON DELETE SET NULL,
    ewe_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    ram_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    birth_date DATE NOT NULL,
    total_lambs INTEGER NOT NULL DEFAULT 1,
    live_lambs INTEGER NOT NULL DEFAULT 1,
    stillborn_lambs INTEGER NOT NULL DEFAULT 0,
    delivery_type TEXT NOT NULL DEFAULT 'normal',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_births_user_id ON public.births(user_id);
CREATE INDEX idx_births_ewe_id ON public.births(ewe_id);
CREATE INDEX idx_births_birth_date ON public.births(birth_date);

-- ============================================
-- SANTÉ & TRAITEMENTS
-- ============================================
CREATE TABLE public.health_treatments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    animal_id UUID REFERENCES public.animals(id) ON DELETE CASCADE NOT NULL,
    treatment_type TEXT NOT NULL,
    medication_name TEXT NOT NULL,
    dosage TEXT,
    administered_date DATE NOT NULL,
    withdrawal_days INTEGER DEFAULT 0,
    vet_name TEXT,
    cost DECIMAL(10,2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_health_treatments_user_id ON public.health_treatments(user_id);
CREATE INDEX idx_health_treatments_animal_id ON public.health_treatments(animal_id);
CREATE INDEX idx_health_treatments_administered_date ON public.health_treatments(administered_date);

-- ============================================
-- CAMPAGNES DE SANTÉ COLLECTIVES
-- ============================================
CREATE TABLE public.health_campaigns (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    date_administered DATE NOT NULL,
    rappel_date DATE,
    withdrawal_days INTEGER DEFAULT 21,
    notes TEXT,
    treated_animal_ids JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER health_campaigns_updated_at
    BEFORE UPDATE ON public.health_campaigns
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_health_campaigns_user_id ON public.health_campaigns(user_id);

-- ============================================
-- INVENTAIRE DES MÉDICAMENTS
-- ============================================
CREATE TABLE public.medications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    batch_number TEXT,
    expiry_date DATE,
    quantity DECIMAL(10,2) NOT NULL DEFAULT 0,
    unit TEXT NOT NULL DEFAULT 'flacon',
    reorder_level DECIMAL(10,2) DEFAULT 1,
    cost_per_unit DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER medications_updated_at
    BEFORE UPDATE ON public.medications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_medications_user_id ON public.medications(user_id);

-- ============================================
-- INVENTAIRE DES ALIMENTS
-- ============================================
CREATE TABLE public.feed_inventory (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'grain',
    quantity_kg DECIMAL(10,2) NOT NULL DEFAULT 0,
    unit_cost_per_kg DECIMAL(10,2) DEFAULT 0,
    min_threshold_kg DECIMAL(10,2) DEFAULT 100,
    last_restocked DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER feed_inventory_updated_at
    BEFORE UPDATE ON public.feed_inventory
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_feed_inventory_user_id ON public.feed_inventory(user_id);

-- ============================================
-- TRANSACTIONS FINANCIÈRES
-- ============================================
CREATE TABLE public.transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL,
    category TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    animal_id UUID,
    counterparty_name TEXT,
    payment_method TEXT DEFAULT 'cash',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ajout de la clé étrangère après création de la table
ALTER TABLE public.transactions
    ADD CONSTRAINT fk_transactions_animal_id
    FOREIGN KEY (animal_id) REFERENCES public.animals(id) ON DELETE SET NULL;

CREATE TRIGGER transactions_updated_at
    BEFORE UPDATE ON public.transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX idx_transactions_date ON public.transactions(date);
CREATE INDEX idx_transactions_type ON public.transactions(type);

-- ============================================
-- CLIENTS (NOUVEAU)
-- ============================================
CREATE TABLE public.customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    city TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER customers_updated_at
    BEFORE UPDATE ON public.customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_customers_user_id ON public.customers(user_id);

-- ============================================
-- VENTES (NOUVEAU)
-- ============================================
CREATE TABLE public.sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    sale_date DATE NOT NULL,
    sale_price DECIMAL(10,2) NOT NULL,
    weight DECIMAL(10,2),
    price_per_kg DECIMAL(10,2),
    payment_method TEXT DEFAULT 'cash',
    payment_status TEXT DEFAULT 'paid',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER sales_updated_at
    BEFORE UPDATE ON public.sales
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_sales_user_id ON public.sales(user_id);
CREATE INDEX idx_sales_animal_id ON public.sales(animal_id);
CREATE INDEX idx_sales_customer_id ON public.sales(customer_id);
CREATE INDEX idx_sales_sale_date ON public.sales(sale_date);

-- ============================================
-- EMPLOYÉS (NOUVEAU)
-- ============================================
CREATE TABLE public.employees (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    role TEXT,
    phone TEXT,
    salary DECIMAL(10,2),
    hire_date DATE,
    status TEXT DEFAULT 'active',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER employees_updated_at
    BEFORE UPDATE ON public.employees
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_employees_user_id ON public.employees(user_id);

-- ============================================
-- TÂCHES (NOUVEAU)
-- ============================================
CREATE TABLE public.tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    assigned_to UUID REFERENCES public.employees(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'pending',
    due_date DATE,
    completed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_tasks_due_date ON public.tasks(due_date);

-- ============================================
-- PARAMÈTRES DE LA FERME
-- ============================================
CREATE TABLE public.farm_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    farm_name TEXT NOT NULL DEFAULT 'Élevage Ovin Sardi',
    owner_name TEXT NOT NULL DEFAULT 'Éleveur',
    location TEXT DEFAULT 'Settat / Chaouia, Maroc',
    phone TEXT DEFAULT '',
    registration_number TEXT DEFAULT '',
    language TEXT DEFAULT 'fr',
    theme TEXT DEFAULT 'light',
    currency TEXT DEFAULT 'MAD',
    telegram_bot_token TEXT,
    telegram_chat_id TEXT,
    telegram_notifications_enabled BOOLEAN DEFAULT false,
    telegram_daily_summary_time TEXT DEFAULT '07:00',
    telegram_enabled BOOLEAN DEFAULT false,
    telegram_last_summary_date DATE,
    whatsapp_number TEXT,
    whatsapp_enabled BOOLEAN DEFAULT false,
    whatsapp_daily_summary_time TEXT DEFAULT '20:00',
    whatsapp_last_summary_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER farm_settings_updated_at
    BEFORE UPDATE ON public.farm_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animal_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breedings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.births ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own data

CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Generic policy for all user-owned tables
CREATE POLICY "Users can view own data" ON public.animal_groups
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.animal_groups
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.animal_groups
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.animal_groups
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.animals
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.animals
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.animals
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.animals
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.weights
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.weights
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.weights
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.weights
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.breedings
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.breedings
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.breedings
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.breedings
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.gestations
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.gestations
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.gestations
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.gestations
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.births
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.births
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.births
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.births
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.health_treatments
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.health_treatments
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.health_treatments
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.health_treatments
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.health_campaigns
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.health_campaigns
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.health_campaigns
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.health_campaigns
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.medications
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.medications
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.medications
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.medications
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.feed_inventory
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.feed_inventory
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.feed_inventory
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.feed_inventory
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.transactions
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.transactions
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.transactions
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.transactions
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.sales
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.sales
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.sales
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.sales
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.customers
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.customers
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.customers
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.customers
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.employees
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.employees
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.employees
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.employees
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own data" ON public.tasks
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own data" ON public.tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own data" ON public.tasks
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own data" ON public.tasks
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own settings" ON public.farm_settings
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own settings" ON public.farm_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own settings" ON public.farm_settings
    FOR UPDATE USING (auth.uid() = user_id);

-- ============================================
-- TRIGGER: Auto-create profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
