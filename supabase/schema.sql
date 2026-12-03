-- Khuwa Bakery Supabase PostgreSQL Schema & Row-Level Security
-- Run this script in your Supabase Project SQL Editor (https://supabase.com/dashboard/project/eurzbwfuqmirijfkzyzx/sql)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_credentials (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT 'Khuwa Bakery Admin',
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  base_price NUMERIC(12, 2),
  image_url TEXT NOT NULL,
  availability TEXT NOT NULL DEFAULT 'inquiry',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  customization_available BOOLEAN NOT NULL DEFAULT TRUE,
  eggless_available BOOLEAN NOT NULL DEFAULT FALSE,
  sugar_free_available BOOLEAN NOT NULL DEFAULT FALSE,
  customization_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size TEXT NOT NULL,
  price NUMERIC(12, 2),
  availability TEXT NOT NULL DEFAULT 'inquiry'
);

CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  total_amount NUMERIC(12, 2),
  order_status TEXT NOT NULL DEFAULT 'Pending',
  payment_status TEXT NOT NULL DEFAULT 'Pending',
  fulfillment_method TEXT NOT NULL DEFAULT 'Pickup',
  preferred_date TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  selected_size TEXT NOT NULL,
  unit_price NUMERIC(12, 2),
  customization TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  review_text TEXT NOT NULL,
  review_date TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery (
  id SERIAL PRIMARY KEY,
  image_url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS business_settings (
  id SERIAL PRIMARY KEY,
  business_name TEXT NOT NULL DEFAULT 'Khuwa Bakery',
  tagline TEXT NOT NULL DEFAULT 'A Taste of Tradition, Made for Every Celebration.',
  hero_heading TEXT NOT NULL DEFAULT 'A Taste of Tradition, Made for Every Celebration.',
  hero_subheading TEXT NOT NULL DEFAULT 'Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added sugar, offering a different dessert experience for modern celebrations and everyday moments.',
  address TEXT NOT NULL DEFAULT 'Prayag Marg, Kathmandu, Nepal',
  latitude TEXT NOT NULL DEFAULT '27.687795',
  longitude TEXT NOT NULL DEFAULT '85.3416098',
  phone TEXT NOT NULL DEFAULT '9767671700',
  email TEXT NOT NULL DEFAULT 'thezapkrish@gmail.com',
  whatsapp TEXT NOT NULL DEFAULT '9779767671700',
  opening_hours TEXT NOT NULL DEFAULT 'Sunday – Friday, 9:00 AM – 8:00 PM',
  instagram_url TEXT NOT NULL DEFAULT '',
  facebook_url TEXT NOT NULL DEFAULT '',
  google_maps_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098',
  google_rating TEXT NOT NULL DEFAULT '4.2',
  google_review_count INTEGER NOT NULL DEFAULT 30,
  logo_url TEXT NOT NULL DEFAULT '/assets/khuwa/logo-khuwa.png',
  eggless_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  sugar_free_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  custom_cakes_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  occasion_orders_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS categories_slug_idx ON categories (slug);
CREATE INDEX IF NOT EXISTS products_slug_idx ON products (slug);
CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_id);
CREATE INDEX IF NOT EXISTS products_featured_idx ON products (featured);
CREATE INDEX IF NOT EXISTS product_images_product_idx ON product_images (product_id);
CREATE INDEX IF NOT EXISTS product_variants_product_idx ON product_variants (product_id);
CREATE INDEX IF NOT EXISTS customers_phone_idx ON customers (phone);
CREATE INDEX IF NOT EXISTS orders_customer_idx ON orders (customer_id);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (order_status);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at);
CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);
CREATE INDEX IF NOT EXISTS gallery_category_idx ON gallery (category);

-- Enable Row-Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;

-- Public storefront read policies
DROP POLICY IF EXISTS "Public read categories" ON categories;
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read products" ON products;
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read product_images" ON product_images;
CREATE POLICY "Public read product_images" ON product_images FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read product_variants" ON product_variants;
CREATE POLICY "Public read product_variants" ON product_variants FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published reviews" ON reviews;
CREATE POLICY "Public read published reviews" ON reviews FOR SELECT USING (published = true);

DROP POLICY IF EXISTS "Public read gallery" ON gallery;
CREATE POLICY "Public read gallery" ON gallery FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read business_settings" ON business_settings;
CREATE POLICY "Public read business_settings" ON business_settings FOR SELECT USING (true);

-- Authenticated admin policies for thezapkrish@gmail.com
DROP POLICY IF EXISTS "Admin manage categories" ON categories;
CREATE POLICY "Admin manage categories" ON categories FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage products" ON products;
CREATE POLICY "Admin manage products" ON products FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage product_images" ON product_images;
CREATE POLICY "Admin manage product_images" ON product_images FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage product_variants" ON product_variants;
CREATE POLICY "Admin manage product_variants" ON product_variants FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage customers" ON customers;
CREATE POLICY "Admin manage customers" ON customers FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage orders" ON orders;
CREATE POLICY "Admin manage orders" ON orders FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage order_items" ON order_items;
CREATE POLICY "Admin manage order_items" ON order_items FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage reviews" ON reviews;
CREATE POLICY "Admin manage reviews" ON reviews FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage gallery" ON gallery;
CREATE POLICY "Admin manage gallery" ON gallery FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

DROP POLICY IF EXISTS "Admin manage business_settings" ON business_settings;
CREATE POLICY "Admin manage business_settings" ON business_settings FOR ALL TO authenticated USING (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com') WITH CHECK (auth.jwt() ->> 'email' = 'thezapkrish@gmail.com');

