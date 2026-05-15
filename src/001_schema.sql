  -- TindaHub Supabase Schema v1.0
  -- Run this in Supabase SQL Editor (https://supabase.com/dashboard/project/qojnmnplzoybzwhxgryq/sql/new)

  -- 0. Extensions
  CREATE EXTENSION IF NOT EXISTS "pgcrypto";

  -- 1. Profiles (extends Supabase Auth users)
  CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('buyer', 'seller')) DEFAULT 'buyer',
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 2. Stalls (sellers only)
  CREATE TABLE public.stalls (
    id BIGSERIAL PRIMARY KEY,
    owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    area TEXT NOT NULL,
    image_url TEXT,
    category TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 3. Products
  CREATE TABLE public.products (
    id BIGSERIAL PRIMARY KEY,
    stall_id BIGINT NOT NULL REFERENCES public.stalls(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    unit TEXT NOT NULL DEFAULT 'kg',
    freshness_score INT NOT NULL DEFAULT 85 CHECK (freshness_score >= 0 AND freshness_score <= 100),
    stock_qty INT NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    image_url TEXT,
    rating_avg DECIMAL(2,1) NOT NULL DEFAULT 0,
    total_reviews INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 4. Reviews
  CREATE TABLE public.reviews (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 5. Cart items
  CREATE TABLE public.cart_items (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id, product_id)
  );

  -- 6. Orders
  CREATE TABLE public.orders (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    stall_id BIGINT REFERENCES public.stalls(id) ON DELETE SET NULL,
    status TEXT NOT NULL CHECK (status IN ('placed','confirmed','preparing','ready','delivered','cancelled')) DEFAULT 'placed',
    mode TEXT NOT NULL CHECK (mode IN ('pickup', 'delivery')) DEFAULT 'pickup',
    delivery_address TEXT,
    notes TEXT,
    total DECIMAL(10,2) NOT NULL,
    track_step INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 7. Order items
  CREATE TABLE public.order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    price DECIMAL(10,2) NOT NULL
  );

  -- 8. Conversations
  CREATE TABLE public.conversations (
    id BIGSERIAL PRIMARY KEY,
    buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    stall_id BIGINT REFERENCES public.stalls(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 9. Messages
  CREATE TABLE public.messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id BIGINT NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  -- 10. Markets (reference data)
  CREATE TABLE public.markets (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    area TEXT NOT NULL,
    lat DECIMAL(10,7),
    lng DECIMAL(10,7),
    type TEXT,
    stalls INT,
    distance TEXT,
    image_url TEXT,
    accent TEXT,
    description TEXT,
    badge TEXT
  );

  -- 11. Ticker messages
  CREATE TABLE public.ticker_messages (
    id BIGSERIAL PRIMARY KEY,
    message TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true
  );

  -- ============================================
  -- TRIGGER: auto-update updated_at on profiles
  -- ============================================
  CREATE OR REPLACE FUNCTION public.handle_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = now();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

  -- ============================================
  -- TRIGGER: recalc product rating_avg on review INSERT
  -- ============================================
  CREATE OR REPLACE FUNCTION public.recalc_product_rating()
  RETURNS TRIGGER AS $$
  BEGIN
    UPDATE public.products
    SET rating_avg = (
      SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0)
      FROM public.reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
    ),
    total_reviews = (
      SELECT COUNT(*) FROM public.reviews
      WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
    )
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);
    RETURN NULL;
  END;
  $$ LANGUAGE plpgsql;

  CREATE TRIGGER recalc_rating_after_review
    AFTER INSERT OR DELETE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION public.recalc_product_rating();

  -- ============================================
  -- ROW LEVEL SECURITY
  -- ============================================
  ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.stalls ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
  ALTER TABLE public.ticker_messages ENABLE ROW LEVEL SECURITY;

  -- Profiles: anyone can read, user can insert/update own
  CREATE POLICY "Profiles are publicly readable"
    ON public.profiles FOR SELECT USING (true);

  CREATE POLICY "Users can insert own profile"
    ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

  CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE USING (auth.uid() = id);

  -- Stalls: anyone can read, owner can manage
  CREATE POLICY "Stalls are publicly readable"
    ON public.stalls FOR SELECT USING (true);

  CREATE POLICY "Sellers can create stalls"
    ON public.stalls FOR INSERT WITH CHECK (auth.uid() = owner_id);

  CREATE POLICY "Sellers can update own stalls"
    ON public.stalls FOR UPDATE USING (auth.uid() = owner_id);

  CREATE POLICY "Sellers can delete own stalls"
    ON public.stalls FOR DELETE USING (auth.uid() = owner_id);

  -- Products: anyone can read, stall owner can manage
  CREATE POLICY "Products are publicly readable"
    ON public.products FOR SELECT USING (true);

  CREATE POLICY "Stall owners can insert products"
    ON public.products FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM public.stalls WHERE id = stall_id AND owner_id = auth.uid())
    );

  CREATE POLICY "Stall owners can update products"
    ON public.products FOR UPDATE USING (
      EXISTS (SELECT 1 FROM public.stalls WHERE id = stall_id AND owner_id = auth.uid())
    );

  CREATE POLICY "Stall owners can delete products"
    ON public.products FOR DELETE USING (
      EXISTS (SELECT 1 FROM public.stalls WHERE id = stall_id AND owner_id = auth.uid())
    );

  -- Reviews: anyone can read, logged-in users can insert own
  CREATE POLICY "Reviews are publicly readable"
    ON public.reviews FOR SELECT USING (true);

  CREATE POLICY "Users can insert own reviews"
    ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

  CREATE POLICY "Users can update own reviews"
    ON public.reviews FOR UPDATE USING (auth.uid() = user_id);

  -- Cart: user can only see/manage own cart
  CREATE POLICY "Users can view own cart"
    ON public.cart_items FOR SELECT USING (auth.uid() = user_id);

  CREATE POLICY "Users can add to own cart"
    ON public.cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);

  CREATE POLICY "Users can update own cart"
    ON public.cart_items FOR UPDATE USING (auth.uid() = user_id);

  CREATE POLICY "Users can delete from own cart"
    ON public.cart_items FOR DELETE USING (auth.uid() = user_id);

  -- Orders: buyer can manage own, seller can see orders for their stall
  CREATE POLICY "Buyers can view own orders"
    ON public.orders FOR SELECT USING (
      auth.uid() = user_id
      OR EXISTS (SELECT 1 FROM public.stalls WHERE id = stall_id AND owner_id = auth.uid())
    );

  CREATE POLICY "Buyers can create orders"
    ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

  CREATE POLICY "Sellers can update orders for their stall"
    ON public.orders FOR UPDATE USING (
      EXISTS (SELECT 1 FROM public.stalls WHERE id = stall_id AND owner_id = auth.uid())
    );

  -- Order items: visible to order owner or stall seller
  CREATE POLICY "Order items visible to buyer or seller"
    ON public.order_items FOR SELECT USING (
      EXISTS (SELECT 1 FROM public.orders o
        WHERE o.id = order_id AND (o.user_id = auth.uid()
          OR EXISTS (SELECT 1 FROM public.stalls WHERE id = o.stall_id AND owner_id = auth.uid())
        ))
    );

  CREATE POLICY "Buyers can create order items"
    ON public.order_items FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
    );

  -- Conversations: participants only
  CREATE POLICY "Participants can view conversations"
    ON public.conversations FOR SELECT USING (
      auth.uid() = buyer_id OR auth.uid() = seller_id
    );

  CREATE POLICY "Users can create conversations"
    ON public.conversations FOR INSERT WITH CHECK (
      auth.uid() = buyer_id OR auth.uid() = seller_id
    );

  -- Messages: visible to conversation participants, sendable by participants
  CREATE POLICY "Participants can view messages"
    ON public.messages FOR SELECT USING (
      EXISTS (SELECT 1 FROM public.conversations
        WHERE id = conversation_id AND (buyer_id = auth.uid() OR seller_id = auth.uid()))
    );

  CREATE POLICY "Participants can send messages"
    ON public.messages FOR INSERT WITH CHECK (
      auth.uid() = sender_id
      AND EXISTS (SELECT 1 FROM public.conversations
        WHERE id = conversation_id AND (buyer_id = auth.uid() OR seller_id = auth.uid()))
    );

  -- Markets: publicly readable
  CREATE POLICY "Markets are publicly readable"
    ON public.markets FOR SELECT USING (true);

  -- Ticker: publicly readable
  CREATE POLICY "Ticker is publicly readable"
    ON public.ticker_messages FOR SELECT USING (true);

  -- ============================================
  -- Enable realtime for chat
  -- ============================================
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;

  -- ============================================
  -- Helper: auto-create profile on signup
  -- ============================================
  CREATE OR REPLACE FUNCTION public.handle_new_user()
  RETURNS TRIGGER AS $$
  BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
      COALESCE(NEW.raw_user_meta_data ->> 'role', 'buyer')
    );
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ENABLE REALTIME FOR CHAT (idempotent)
-- ============================================
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE public.messages;
EXCEPTION WHEN OTHERS THEN END;
$$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE public.conversations;
EXCEPTION WHEN OTHERS THEN END;
$$;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
