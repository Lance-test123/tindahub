-- TindaHub Seed Data
-- Run AFTER schema.sql

-- TICKER MESSAGES
insert into public.ticker_messages (message, is_active) values
  ('🐟 Fresh bangus straight from Tagbilaran port!', true),
  ('🥬 Farm-fresh vegetables from Bohol every morning', true),
  ('🚚 Free delivery within Tagbilaran City for orders ₱500+', true),
  ('⭐ Top-rated stalls — check out our Fresh Picks!', true),
  ('🛒 Order pasalubong for your neighbor today!', true),
  ('🌅 Palengke opens at 5AM daily — come early for the best picks!', true);

-- STALLS
insert into public.stalls (name, area, category) values
  ('Manong Bert''s Fresh Fish', 'Tagbilaran City', 'Fish'),
  ('Aling Nena''s Garden', 'Tagbilaran City', 'Vegetables'),
  ('Kuya Jun''s Meat Shop', 'Tagbilaran City', 'Meat'),
  ('Inday''s Kakanin', 'Tagbilaran City', 'Kakanin'),
  ('Rice & Grains ni Tatay', 'Tagbilaran City', 'Rice'),
  ('Fresh Eggs ni Manang', 'Tagbilaran City', 'Eggs');

-- PRODUCTS
insert into public.products (name, category, price, unit, stall_id, freshness_score, stock_qty, is_featured, rating_avg, total_reviews) values
  ('Bangus (Milkfish)', 'Fish', 180, 'kg', 1, 98, 40, true, 4.8, 124),
  ('Tilapia', 'Fish', 140, 'kg', 1, 95, 50, true, 4.6, 89),
  ('Galunggong (Round Scad)', 'Fish', 120, 'kg', 1, 92, 35, false, 4.4, 56),
  ('Hipon (Shrimp)', 'Fish', 280, 'kg', 1, 90, 20, false, 4.5, 42),
  ('Fresh Squid', 'Fish', 220, 'kg', 1, 88, 15, false, 4.3, 31),
  ('Pechay Tagalog', 'Vegetables', 35, 'bunch', 2, 96, 80, true, 4.7, 67),
  ('Kamatis (Tomatoes)', 'Vegetables', 40, 'kg', 2, 94, 60, false, 4.5, 45),
  ('Talbos ng Kamote', 'Vegetables', 25, 'bunch', 2, 92, 45, false, 4.4, 29),
  ('Sitaw (String Beans)', 'Vegetables', 30, 'kg', 2, 90, 55, false, 4.3, 34),
  ('Sayote (Chayote)', 'Vegetables', 35, 'kg', 2, 88, 40, false, 4.2, 22),
  ('Pork Liempo (Belly)', 'Meat', 250, 'kg', 3, 95, 30, true, 4.6, 78),
  ('Chicken Wings', 'Meat', 180, 'kg', 3, 93, 35, false, 4.5, 55),
  ('Pork Tadyang (Ribs)', 'Meat', 280, 'kg', 3, 91, 20, false, 4.4, 41),
  ('Bibingka', 'Kakanin', 50, 'piece', 4, 95, 25, true, 4.8, 92),
  ('Puto', 'Kakanin', 30, 'piece', 4, 93, 40, false, 4.5, 63),
  ('Cassava Cake', 'Kakanin', 120, 'tray', 4, 91, 15, false, 4.7, 74),
  ('Sinandomeng Rice', 'Rice', 55, 'kg', 5, 94, 100, true, 4.6, 58),
  ('Dinorado Rice', 'Rice', 65, 'kg', 5, 92, 80, false, 4.5, 43),
  ('Native Eggs', 'Eggs', 10, 'piece', 6, 96, 200, true, 4.7, 86),
  ('Native Banana (Señorita)', 'Fruits', 30, 'bunch', 2, 90, 50, false, 4.4, 33);

-- CREATE ADMIN USER (run after user signs up via UI, then set role)
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'admin@tindahub.com';
-- Or create user first, then run:
-- UPDATE public.profiles SET role = 'admin' WHERE id = '<user-uuid-from-auth>';
