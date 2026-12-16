INSERT INTO categories (name) VALUES ('Burgers'), ('Pizza'), ('BBQ & Grills'), ('Rice & Biryani'), ('Rolls & Wraps'), ('Pasta'), ('Sides'), ('Beverages'), ('Deals & Combos') ON CONFLICT (name) DO NOTHING;

INSERT INTO menu_items (name, description, price, image_url, category_id, is_featured)
SELECT 'Smoky Beef Burger', 'Char-grilled beef, cheddar, caramelized onion and house sauce.', 799, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80', id, TRUE FROM categories WHERE name = 'Burgers'
AND NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Smoky Beef Burger');
INSERT INTO menu_items (name, description, price, image_url, category_id, is_featured)
SELECT 'Pepperoni Fire Pizza', 'Stone-baked pizza with pepperoni, mozzarella and chili honey.', 1499, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=80', id, TRUE FROM categories WHERE name = 'Pizza'
AND NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Pepperoni Fire Pizza');
INSERT INTO menu_items (name, description, price, image_url, category_id)
SELECT 'Lahori Chicken Biryani', 'Fragrant basmati rice, tender chicken and saffron masala.', 699, 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80', id FROM categories WHERE name = 'Rice & Biryani'
AND NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Lahori Chicken Biryani');
INSERT INTO menu_items (name, description, price, image_url, category_id, is_featured)
SELECT 'Smoky BBQ Platter', 'Malai boti, seekh kebab, wings and fresh naan.', 1899, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80', id, TRUE FROM categories WHERE name = 'BBQ & Grills'
AND NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Smoky BBQ Platter');
INSERT INTO menu_items (name, description, price, image_url, category_id)
SELECT 'Creamy Alfredo Pasta', 'Silky parmesan cream, grilled chicken and herbs.', 899, 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=900&q=80', id FROM categories WHERE name = 'Pasta'
AND NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Creamy Alfredo Pasta');
