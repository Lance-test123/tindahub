          -- TindaHub Seed Data
          -- Run after 001_schema.sql in Supabase SQL Editor

          -- ============================================
          -- MARKETS
          -- ============================================
          INSERT INTO public.markets (name, address, area, lat, lng, type, stalls, distance, image_url, accent, description, badge) VALUES
          (
            'Tagbilaran City Central Public Market',
            'Rajah Sikatuna Ave Cor H Zamora St, Cor Alfonso L. Uy St, Dampas Dist, Tagbilaran City, 6300 Bohol',
            'Dampas Dist',
            9.6572, 123.8545,
            'Main Market', 120, '0.2 km',
            'https://lh3.googleusercontent.com/gps-cs-s/APNQkAFIP6mCizKtI01FAx1BPdepBrdLOIXAHcGw1HH4vUjOI_Cmrr_26V5YJoYs3ukntj9gkTEY3pDcYfuBHafR6lFp5eIse4acfVgZ0rzMLFh5-hna0jIWcO7e2e59fvXie4uvg0gVLmL_YDdW=s680-w680-h510-rw',
            '#1a5c2a',
            'Tagbilaran''s largest market — fish, meat, vegetables, rice & dry goods all under one roof.',
            'Main Market'
          ),
          (
            'Causeway Seafood Market',
            'Causeway Rd, Tagbilaran City',
            'Bool',
            9.6505, 123.8605,
            'Fish & Seafood', 45, '0.8 km',
            'https://media.philstar.com/photos/2024/07/02/8-2_2024-07-02_21-34-33.jpg',
            '#0e5a8c',
            'Fresh bangus, tilapia, hipon, and squid straight from Bohol Strait — restocked every morning.',
            'Seafood Hub'
          ),
          (
            'Cogon Market',
            'Cogon, Tagbilaran City',
            'Cogon',
            9.6620, 123.8480,
            'Vegetables', 60, '1.2 km',
            'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9WMtWBSbJo-L-phSRvMmxljfSOYNtYYrOUQ&s',
            '#226622',
            'The go-to spot for farm-fresh pechay, sitaw, kamatis, and seasonal Bohol vegetables.',
            'Vegetables'
          ),
          (
            'Manga Public Market',
            'Manga, Tagbilaran City',
            'Manga',
            9.6710, 123.8580,
            'Night Market', 55, '2.1 km',
            'https://lh3.googleusercontent.com/gps-cs-s/APNQkAGGfo2r1BFF5Shy_Dq6YMNnzi6nApfWuwpi25GW1vYGZDiD7ZEAiGRwHZiLzWeNvjffGOOfia0GaW-39DXKEl4r0lEaKHP7vicM1xW08x2vJlUQ0x-tQeaal-q5wpSsi3B1yKXn=s680-w680-h510-rw',
            '#2a1a5c',
            'Tagbilaran''s most popular evening market — street food, kakanin, snacks & local delicacies.',
            'Night Market'
          );

-- ============================================
-- STALLS (owner_id NULL until sellers register via Supabase Auth)
-- After registration, update: UPDATE stalls SET owner_id = 'real-uuid' WHERE id = N;
-- ============================================
INSERT INTO public.stalls (id, owner_id, name, description, area, category, is_active) VALUES
(1, NULL, 'Manong Bert''s Fish Stall', 'Fresh seafood from Bohol Strait', 'Causeway Seafood Market', 'Fish', true),
(2, NULL, 'Aling Nena''s Veggies', 'Farm-fresh vegetables daily', 'Cogon', 'Vegetables', true),
(3, NULL, 'Kuya Jun''s Meat Shop', 'Freshly butchered pork and chicken', 'Dampas', 'Meat', true),
(4, NULL, 'NFA Rice Station Tagbilaran', 'Affordable rice for everyone', 'Poblacion', 'Rice', true),
(5, NULL, 'Inday''s Kakanin', 'Traditional Bohol rice cakes and sweets', 'Tagbilaran City Central Public Market', 'Kakanin', true)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.stalls_id_seq', 5, true);

INSERT INTO public.products (id, stall_id, name, category, price, unit, freshness_score, stock_qty, is_featured, rating_avg, total_reviews) VALUES
(1,  1, 'Bangus',           'Fish',       160, 'kg',     95, 50,  true,  4.8, 220),
(2,  1, 'Tilapia',          'Fish',       120, 'kg',     90, 30,  true,  4.8, 220),
(3,  1, 'Galunggong',       'Fish',       200, 'kg',     88, 20,  false, 4.8, 220),
(4,  1, 'Hipon',            'Fish',       320, 'kg',     93, 12,  true,  4.8, 220),
(5,  2, 'Pechay Tagalog',   'Vegetables',  35, 'bundle', 92, 250, true,  4.6, 180),
(6,  2, 'Kamatis',          'Vegetables',  60, 'kg',     85, 160, false, 4.6, 180),
(7,  2, 'Talbos ng Kamote', 'Vegetables',  20, 'bundle', 91, 220, true,  4.6, 180),
(8,  2, 'Sitaw',            'Vegetables',  40, 'bundle', 89, 120, false, 4.6, 180),
(9,  3, 'Pork Liempo',      'Meat',       280, 'kg',     80, 45,  true,  4.7, 155),
(10, 3, 'Chicken Wings',    'Meat',       180, 'kg',     85, 60,  false, 4.7, 155),
(11, 4, 'Sinandomeng Rice', 'Rice',        52, 'kg',     75, 340, true,  4.5, 200),
(12, 4, 'Dinorado Rice',    'Rice',        58, 'kg',     75, 200, false, 4.5, 200),
(13, 5, 'Native Eggs',      'Eggs',        8,  'pc',     82, 200, false, 4.9,  95),
(14, 5, 'Native Banana',    'Fruits',      30, 'kop',    88, 315, false, 4.9,  95),
(15, 5, 'Bibingka',         'Kakanin',     35, 'pc',     90, 80,  true,  4.9,  95),
(16, 5, 'Puto',             'Kakanin',     25, 'pc',     92, 120, false, 4.9,  95),
(17, 1, 'Squid',            'Fish',       240, 'kg',     87, 25,  false, 4.8, 220),
(18, 3, 'Pork Tadyang',     'Meat',       310, 'kg',     82, 30,  false, 4.7, 155),
(19, 2, 'Sayote',           'Vegetables',  25, 'kg',     90, 180, false, 4.6, 180),
(20, 5, 'Cassava Cake',     'Kakanin',     40, 'pc',     88, 60,  true,  4.9,  95)
ON CONFLICT (id) DO NOTHING;
SELECT setval('public.products_id_seq', 20, true);

          -- ============================================
          -- TICKER MESSAGES
          -- ============================================
          INSERT INTO public.ticker_messages (message, is_active) VALUES
          ('Fresh Bangus at P160/kg · Manong Bert''s Stall, Causeway Seafood Market', true),
          ('Pechay Tagalog at P35/bundle · Aling Nena''s Veggies, Cogon', true),
          ('Fast delivery within Tagbilaran City · Order now!', true),
          ('Sinandomeng Rice at P52/kg · NFA Rice Station', true),
          ('Pork Liempo at P280/kg · Kuya Jun''s Meat Shop, Dampas', true),
          ('New products added daily · Check Fresh Picks!', true),
          ('Booy Night Market now open · New stalls available!', true),
          ('Cassava Cake at P40/pc · Inday''s Kakanin, Tagbilaran City Central Public Market', true),
          ('Free pickup for all orders at Tagbilaran Public Market', true);
