-- ============================================
-- SHEIN ORDER MANAGER - Supabase SQL Setup
-- (Safe migration — drops old structure first)
-- ============================================

-- Drop old tables/policies that may conflict
DROP TABLE IF EXISTS order_customers CASCADE;
DROP TABLE IF EXISTS orders CASCADE;

-- Drop existing customers policies so we can recreate them
DO $$ BEGIN
  DROP POLICY IF EXISTS "Authenticated users can read customers" ON customers;
  DROP POLICY IF EXISTS "Authenticated users can insert customers" ON customers;
  DROP POLICY IF EXISTS "Authenticated users can update customers" ON customers;
  DROP POLICY IF EXISTS "Authenticated users can delete customers" ON customers;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

-- ============================================
-- 1. CUSTOMERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read customers"
  ON customers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert customers"
  ON customers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update customers"
  ON customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete customers"
  ON customers FOR DELETE TO authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_customers_name ON customers (name);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers (created_at DESC);

-- ============================================
-- 2. ORDERS TABLE (the Shein purchase)
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notes TEXT,
  cost_price_usd NUMERIC NOT NULL,
  sell_price_usd NUMERIC NOT NULL DEFAULT 0,
  shipping_fee_usd NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  tracking_number TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  delivered_at TIMESTAMPTZ,
  CONSTRAINT valid_status CHECK (status IN ('pending', 'paid', 'ordered', 'arrived', 'delivered'))
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read orders"
  ON orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert orders"
  ON orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE TO authenticated USING (true);

CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_created_at ON orders (created_at DESC);

-- ============================================
-- 3. ORDER_CUSTOMERS (junction — many customers per order)
-- ============================================
CREATE TABLE order_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  sell_price_usd NUMERIC NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE order_customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read order_customers"
  ON order_customers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert order_customers"
  ON order_customers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update order_customers"
  ON order_customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated users can delete order_customers"
  ON order_customers FOR DELETE TO authenticated USING (true);

CREATE INDEX idx_order_customers_order ON order_customers (order_id);
CREATE INDEX idx_order_customers_customer ON order_customers (customer_id);
CREATE UNIQUE INDEX idx_order_customer_unique ON order_customers (order_id, customer_id);
