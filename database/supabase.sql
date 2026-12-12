create extension if not exists "pgcrypto";

create type "UserRole" as enum ('USER','ADMIN');
create type "TransactionType" as enum ('INCOME','EXPENSE');

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) not null,
  email varchar(255) not null unique,
  password_hash text not null,
  role "UserRole" not null default 'USER',
  is_vip boolean not null default false,
  vip_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  type "TransactionType" not null,
  title varchar(120) not null,
  amount numeric(14,2) not null check (amount > 0),
  category varchar(80) not null,
  transaction_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name varchar(120) not null,
  price numeric(14,2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  total numeric(14,2) not null,
  sold_at timestamptz not null default now()
);

create table if not exists sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  product_id uuid not null references products(id),
  product_name varchar(120) not null,
  unit_price numeric(14,2) not null,
  quantity integer not null check (quantity > 0),
  subtotal numeric(14,2) not null
);

create table if not exists store_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  store_name varchar(120) not null default 'Toko Saya',
  closing_time varchar(5) not null default '21:00',
  timezone varchar(80) not null default 'Asia/Jakarta',
  updated_at timestamptz not null default now()
);

create table if not exists daily_recaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  recap_date date not null,
  total_revenue numeric(14,2) not null default 0,
  items_sold integer not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, recap_date)
);

create index if not exists idx_transactions_user_date on transactions(user_id, transaction_date desc);
create index if not exists idx_products_user on products(user_id);
create index if not exists idx_sales_user_date on sales(user_id, sold_at desc);

-- RLS is intentionally not enabled here because this MVP accesses Supabase through
-- the backend using a restricted database connection. Never expose DB credentials to frontend.

-- Budget and savings goal tables
CREATE TABLE "budgets" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "category" VARCHAR(80) NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "period" VARCHAR(10) NOT NULL DEFAULT 'MONTHLY',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "budgets_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "budgets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "budgets_user_id_idx" ON "budgets"("user_id");
CREATE TABLE "savings_goals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "target_amount" DECIMAL(14,2) NOT NULL,
  "saved_amount" DECIMAL(14,2) NOT NULL DEFAULT 0,
  "target_date" DATE,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "savings_goals_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "savings_goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "savings_goals_user_id_idx" ON "savings_goals"("user_id");


-- Activity history for transaction and application changes
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(40) NOT NULL,
  entity VARCHAR(60) NOT NULL,
  entity_id VARCHAR(100),
  description VARCHAR(255) NOT NULL,
  before_data JSONB,
  after_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_created ON activity_logs(user_id, created_at DESC);


-- Idempotency receipt: prevents duplicate Guest migration on retry
CREATE TABLE IF NOT EXISTS migration_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
