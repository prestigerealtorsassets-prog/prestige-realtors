-- Run this entire file in your Supabase SQL Editor

-- USERS
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text unique not null,
  password text not null,
  role text not null default 'user',
  balance numeric not null default 0,
  crypto_balance numeric not null default 0,
  total_deposit numeric not null default 0,
  total_withdrawal numeric not null default 0,
  total_profit numeric not null default 0,
  bonus numeric not null default 0,
  referral_bonus numeric not null default 0,
  referred_by uuid references users(id),
  referral_count int not null default 0,
  username text default '',
  phone text default '',
  country text default '',
  account_type text not null default 'personal',
  nationality text default '',
  last_deposit numeric not null default 0,
  daily_return numeric not null default 0,
  pending_deposit numeric not null default 0,
  last_withdrawal numeric not null default 0,
  pending_withdrawal numeric not null default 0,
  created_at timestamptz not null default now()
);

-- DEPOSITS
create table if not exists deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  amount numeric not null,
  method text not null,
  wallet text default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- WITHDRAWALS
create table if not exists withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  amount numeric not null,
  method text not null,
  balance_type text not null default 'fiat',
  wallet_address text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- PLANS (user purchased plans)
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  plan_name text not null,
  amount numeric not null,
  payment_method text not null,
  duration text not null,
  profit text not null,
  status text not null default 'active',
  total_profit_credited numeric not null default 0,
  created_at timestamptz not null default now()
);

-- PROFIT HISTORY
create table if not exists profit_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  plan_id uuid references plans(id) on delete cascade,
  plan_name text not null,
  amount numeric not null,
  note text default '',
  created_at timestamptz not null default now()
);

-- TRANSFERS
create table if not exists transfers (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references users(id) on delete cascade,
  sender_name text not null,
  recipient_id uuid references users(id) on delete cascade,
  recipient_name text not null,
  amount numeric not null,
  from_type text not null default 'balance',
  note text default '',
  created_at timestamptz not null default now()
);

-- CHAT MESSAGES
create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id text not null,
  user_id text not null,
  sender text not null,
  sender_name text not null,
  text text default '',
  attachment_name text default '',
  attachment_data text default '',
  attachment_type text default '',
  created_at timestamptz not null default now()
);

-- NOTIFICATIONS / EMAILS
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  type text not null default 'email',
  subject text default '',
  heading text default '',
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- LOANS
create table if not exists loans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  amount numeric not null,
  purpose text not null,
  period text not null,
  reason text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- JOINT ACCOUNTS
create table if not exists joint_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  partner_identifier text not null,
  account_name text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- SPOT TRADES
create table if not exists spot_trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  symbol text not null,
  side text not null,
  amount numeric not null,
  price numeric not null,
  total numeric not null,
  created_at timestamptz not null default now()
);

-- SETTINGS
create table if not exists settings (
  id int primary key default 1,
  wallets jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- Insert default settings row
insert into settings (id, wallets) values (1, '{"bitcoin":"bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh","ethereum":"0x71C7656EC7ab88b098defB751B7401B5f6d8976F","usdt":"TJYRzPxQrKFLBN5y7c8vVDqpN3fHgTr8xN"}')
on conflict (id) do nothing;

-- Create an admin by registering via /register, then promoting in SQL Editor:
-- update users set role = 'admin' where email = 'your-admin@example.com';

-- PLAN PRODUCTS (admin-managed plan templates)
create table if not exists plan_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  features text[] not null default '{}',
  translations jsonb not null default '{}',
  roi numeric not null default 5,
  roi_period text not null default 'monthly',
  duration int not null default 30,
  duration_unit text not null default 'days',
  min_deposit numeric not null default 100,
  max_deposit numeric not null default 10000,
  total_slots int not null default 50,
  used_slots int not null default 0,
  ends_at text default '',
  badge text not null default 'none',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed the current landing-page plans only for a new/empty plan catalog.
insert into plan_products (name, description, features, translations, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, total_slots, badge, active)
select seed.name, seed.description, seed.features, '{}', seed.roi, seed.roi_period, seed.duration, seed.duration_unit,
       seed.min_deposit, seed.max_deposit, seed.total_slots, seed.badge, true
from (values
  ('Starter', '', array['Weekly ROI payouts', 'Email support', 'Basic dashboard', 'Withdraw anytime']::text[], 5, 'weekly', 30, 'days', 500, 4999, 50, 'none'),
  ('Growth', '', array['Weekly ROI payouts', 'Priority 24/7 support', 'Advanced analytics', 'Withdraw anytime', 'Dedicated portfolio manager']::text[], 12, 'weekly', 30, 'days', 5000, 49999, 50, 'featured'),
  ('Elite', '', array['Weekly ROI payouts', 'VIP advisor access', 'Full analytics suite', 'Withdraw anytime', 'Custom strategies', 'Exclusive market insights']::text[], 22, 'weekly', 30, 'days', 50000, 0, 50, 'none')
) as seed(name, description, features, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, total_slots, badge)
where not exists (select 1 from plan_products);

-- RPC: increment referral count safely
create or replace function increment_referral_count(referrer_id uuid)
returns void as $$
begin
  update users
  set referral_count = referral_count + 1
  where id = referrer_id;
end;
$$ language plpgsql;

-- Disable RLS for custom table-based auth and grant Supabase client permissions
alter table users disable row level security;
alter table deposits disable row level security;
alter table withdrawals disable row level security;
alter table plans disable row level security;
alter table profit_history disable row level security;
alter table transfers disable row level security;
alter table chat_messages disable row level security;
alter table notifications disable row level security;
alter table loans disable row level security;
alter table joint_accounts disable row level security;
alter table spot_trades disable row level security;
alter table settings disable row level security;
alter table plan_products disable row level security;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;

-- RECOMMENDED FOR PRODUCTION:
-- Once SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) is set on your server
-- (without NEXT_PUBLIC_), enable RLS and revoke anon/authenticated access so
-- the public browser key cannot read or modify tables directly via PostgREST:
--
-- revoke all on all tables in schema public from anon, authenticated;
-- revoke all on all sequences in schema public from anon, authenticated;
-- revoke execute on all functions in schema public from anon, authenticated;
-- alter table users enable row level security;
-- alter table deposits enable row level security;
-- alter table withdrawals enable row level security;
-- alter table plans enable row level security;
-- alter table profit_history enable row level security;
-- alter table transfers enable row level security;
-- alter table chat_messages enable row level security;
-- alter table notifications enable row level security;
-- alter table loans enable row level security;
-- alter table joint_accounts enable row level security;
-- alter table spot_trades enable row level security;
-- alter table settings enable row level security;
-- alter table plan_products enable row level security;
