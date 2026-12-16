CREATE TABLE IF NOT EXISTS categories (id SERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS menu_items (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL, price NUMERIC(10,2) NOT NULL CHECK (price > 0),
  image_url TEXT NOT NULL, category_id INTEGER NOT NULL REFERENCES categories(id), is_available BOOLEAN NOT NULL DEFAULT TRUE, is_featured BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY, customer_name TEXT NOT NULL, phone TEXT NOT NULL, delivery_address TEXT NOT NULL,
  instructions TEXT, payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'card')), subtotal NUMERIC(10,2) NOT NULL,
  delivery_fee NUMERIC(10,2) NOT NULL, total NUMERIC(10,2) NOT NULL, order_status TEXT NOT NULL DEFAULT 'received', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY, order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, menu_item_id INTEGER NOT NULL REFERENCES menu_items(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0), unit_price NUMERIC(10,2) NOT NULL, item_total NUMERIC(10,2) NOT NULL
);
