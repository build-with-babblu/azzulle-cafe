-- Azzulle Café & Restaurant — Neon Postgres Schema
-- Run this once in Neon Console -> SQL Editor

CREATE TABLE IF NOT EXISTS cafe_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT 'Continental & Coffee',
  tagline TEXT NOT NULL DEFAULT 'Every cup we pour and every plate we serve is made with love, just for you.',
  location TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  hours TEXT NOT NULL,
  instagram TEXT NOT NULL DEFAULT '@azzulle.cafe',
  gst_percent NUMERIC(5,2) NOT NULL DEFAULT 5,
  currency TEXT NOT NULL DEFAULT '₹',
  table_count INTEGER NOT NULL DEFAULT 12,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS menu_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  menu_group TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  variants JSONB,
  add_ons JSONB,
  option_label TEXT,
  options JSONB,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  is_signature BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cafe_orders (
  id TEXT PRIMARY KEY,
  table_number TEXT NOT NULL,
  customer_name TEXT DEFAULT '',
  customer_phone TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  items JSONB NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  gst_percent NUMERIC(5,2) NOT NULL DEFAULT 5,
  gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Sent to WhatsApp',
  whatsapp_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS parking_records (
  id TEXT PRIMARY KEY,
  vehicle_number TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  owner_name TEXT DEFAULT 'Valued Guest',
  vehicle_type TEXT NOT NULL DEFAULT 'Car',
  slot_number TEXT DEFAULT '',
  table_number TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  photo_data_url TEXT,
  status TEXT NOT NULL DEFAULT 'Parked',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default Azzulle Café settings (safe to re-run)
INSERT INTO cafe_settings (id, name, subtitle, tagline, location, phone, whatsapp_number, hours, instagram, gst_percent, currency, table_count)
VALUES (
  1,
  'Azzulle Café & Restaurant',
  'Continental & Coffee',
  'Every cup we pour and every plate we serve is made with love, just for you.',
  'Surya Vihar Entrance, Near DAV College, Jalandhar, Punjab, India',
  '+91 78890 57979',
  '917889057979',
  'Open Daily · 10:00 AM – 9:30 PM',
  '@azzulle.cafe',
  5,
  '₹',
  12
)
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON menu_items(category);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON cafe_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_parking_vehicle ON parking_records(vehicle_number);
