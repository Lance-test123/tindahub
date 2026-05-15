-- TindaHub Supabase Schema
-- Run this in Supabase SQL Editor

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null default '',
  email text,
  phone text default '',
  role text not null default 'buyer' check (role in ('buyer','seller','admin')),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;

-- 2. STALLS
create table if not exists public.stalls (
  id bigint generated always as identity primary key,
  name text not null,
  owner_id uuid references public.profiles(id) on delete set null,
  area text not null default 'Tagbilaran City',
  category text not null default 'Fish',
  created_at timestamptz default now()
);
alter table public.stalls enable row level security;

-- 3. PRODUCTS
create table if not exists public.products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  price numeric(10,2) not null default 0,
  unit text not null default 'kg',
  stall_id bigint references public.stalls(id) on delete cascade not null,
  freshness_score integer default 95,
  stock_qty integer default 50,
  is_featured boolean default false,
  rating_avg numeric(3,2) default 4.5,
  total_reviews integer default 0,
  created_at timestamptz default now()
);
alter table public.products enable row level security;

-- 4. CART ITEMS
create table if not exists public.cart_items (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade not null,
  product_id bigint references public.products(id) on delete cascade not null,
  quantity integer not null default 1,
  created_at timestamptz default now(),
  unique (user_id, product_id)
);
alter table public.cart_items enable row level security;

-- 5. ORDERS
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade not null,
  stall_id bigint references public.stalls(id) on delete set null,
  mode text not null default 'pickup' check (mode in ('pickup','delivery')),
  delivery_address text default null,
  notes text default null,
  total numeric(10,2) not null default 0,
  status text not null default 'placed' check (status in ('placed','confirmed','preparing','ready','delivered','cancelled')),
  track_step integer default 1,
  created_at timestamptz default now()
);
alter table public.orders enable row level security;

-- 6. ORDER ITEMS
create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint references public.orders(id) on delete cascade not null,
  product_id bigint references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null default 1,
  price numeric(10,2) not null default 0
);
alter table public.order_items enable row level security;

-- 7. REVIEWS
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  product_id bigint references public.products(id) on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  rating integer not null default 5 check (rating between 1 and 5),
  comment text default '',
  full_name text default 'Guest',
  created_at timestamptz default now()
);
alter table public.reviews enable row level security;

-- 8. CONVERSATIONS
create table if not exists public.conversations (
  id bigint generated always as identity primary key,
  buyer_id uuid references auth.users on delete cascade not null,
  seller_id uuid references profiles(id) on delete set null,
  stall_id bigint references public.stalls(id) on delete set null,
  created_at timestamptz default now()
);
alter table public.conversations enable row level security;

-- 9. MESSAGES
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id bigint references public.conversations(id) on delete cascade not null,
  sender_id uuid references auth.users on delete cascade not null,
  text text not null default '',
  created_at timestamptz default now()
);
alter table public.messages enable row level security;

-- 10. TICKER MESSAGES
create table if not exists public.ticker_messages (
  id bigint generated always as identity primary key,
  message text not null,
  is_active boolean default true,
  created_at timestamptz default now()
);
alter table public.ticker_messages enable row level security;

-- RLS POLICIES
-- Profiles: users read own, admin read all
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admin can read all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Products: public read
create policy "Anyone can read products" on public.products for select using (true);

-- Stalls: public read
create policy "Anyone can read stalls" on public.stalls for select using (true);

-- Cart: own only
create policy "Users manage own cart" on public.cart_items for all using (auth.uid() = user_id);

-- Orders: own or admin
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users insert own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Admin read all orders" on public.orders for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);
create policy "Admin update all orders" on public.orders for update using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Order items: own via order join
create policy "Users read own order items" on public.order_items for select using (
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "Users insert own order items" on public.order_items for insert with check (
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "Admin read all order items" on public.order_items for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Reviews: anyone read, auth insert
create policy "Anyone read reviews" on public.reviews for select using (true);
create policy "Auth insert reviews" on public.reviews for insert with check (auth.uid() = user_id);

-- Conversations: participants
create policy "Participants read conversations" on public.conversations for select using (
  auth.uid() = buyer_id
);
create policy "Participants insert" on public.conversations for insert with check (auth.uid() = buyer_id);

-- Messages: participant
create policy "Participants read messages" on public.messages for select using (
  exists (select 1 from public.conversations where conversations.id = messages.conversation_id and (conversations.buyer_id = auth.uid()))
);
create policy "Participants insert messages" on public.messages for insert with check (
  exists (select 1 from public.conversations where conversations.id = conversation_id and (conversations.buyer_id = auth.uid()))
);

-- Ticker: public read
create policy "Anyone read ticker" on public.ticker_messages for select using (true);

-- AUTO-CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'buyer')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ADMIN CHECK FUNCTION (safe for RLS)
create or replace function public.is_admin()
returns boolean language sql stable
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
