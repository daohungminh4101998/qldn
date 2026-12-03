-- ============================================================================
-- CMS QUẢN LÝ BÁN HÀNG & CHỨNG TỪ KẾ TOÁN – CÔNG TY TUẤN THÀNH
-- PostgreSQL & Supabase Schema Migration (with Row Level Security & Storage)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Cài đặt thông tin doanh nghiệp & biểu mẫu (key-value / JSONB store chuẩn hóa)
create table if not exists public.cms_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- 2. Danh mục sản phẩm / Hàng hóa
create table if not exists public.products (
  id text primary key,
  code text not null unique,
  name text not null,
  brand text not null default '',
  category text not null,
  model text not null default '',
  serial_number text,
  unit text not null default 'Chiếc',
  import_price numeric(18, 2) not null default 0,
  sell_price numeric(18, 2) not null default 0,
  vat_rate numeric(5, 2) not null default 10,
  initial_stock integer not null default 0,
  stock_quantity integer not null default 0,
  min_stock integer not null default 3,
  warranty_months integer not null default 12,
  image_url text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Đối tác: Khách hàng & Nhà cung cấp
create table if not exists public.partners (
  id text primary key,
  code text not null unique,
  type text not null check (type in ('customer', 'supplier', 'both')),
  name text not null,
  tax_code text not null default '',
  address text not null default '',
  phone text not null default '',
  email text,
  contact_person text,
  bank_account text,
  bank_name text,
  initial_receivable numeric(18, 2) not null default 0,
  initial_payable numeric(18, 2) not null default 0,
  notes text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Giao dịch Mua / Bán hàng hóa
create table if not exists public.transactions (
  id text primary key,
  code text not null unique,
  type text not null check (type in ('sale', 'purchase')),
  date date not null,
  delivery_date date,
  partner_id text not null references public.partners(id) on restrict,
  partner_name text not null,
  partner_tax_code text not null default '',
  partner_address text not null default '',
  partner_phone text,
  partner_contact text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(18, 2) not null default 0,
  total_discount numeric(18, 2) not null default 0,
  amount_before_tax numeric(18, 2) not null default 0,
  total_vat numeric(18, 2) not null default 0,
  total_amount numeric(18, 2) not null default 0,
  amount_in_words text not null default '',
  payment_method text not null default 'bank_transfer',
  initial_paid_amount numeric(18, 2) not null default 0,
  paid_amount numeric(18, 2) not null default 0,
  return_deduction_amount numeric(18, 2) not null default 0,
  remaining_debt numeric(18, 2) not null default 0,
  total_cost numeric(18, 2) not null default 0,
  gross_profit numeric(18, 2) not null default 0,
  status text not null check (status in ('draft', 'confirmed', 'completed', 'cancelled')),
  not_applicable_doc_types jsonb not null default '[]'::jsonb,
  notes text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Chứng từ kế toán liên kết
create table if not exists public.accounting_documents (
  id text primary key,
  code text not null unique,
  type text not null,
  status text not null check (status in ('draft', 'confirmed', 'attached')),
  date date not null,
  transaction_id text references public.transactions(id) on set null,
  transaction_code text,
  linked_invoice_id text,
  linked_invoice_number text,
  partner_id text references public.partners(id) on set null,
  partner_name text not null default '',
  partner_tax_code text,
  partner_address text,
  partner_phone text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(18, 2) not null default 0,
  total_discount numeric(18, 2) not null default 0,
  amount_before_tax numeric(18, 2) not null default 0,
  total_vat numeric(18, 2) not null default 0,
  total_amount numeric(18, 2) not null default 0,
  amount_in_words text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  attachments jsonb not null default '[]'::jsonb,
  ledger_posted boolean not null default false,
  notes text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Sổ cái biến động tồn kho (Idempotent theo document_id, không bao giờ cộng/trừ trùng)
create table if not exists public.inventory_movements (
  id text primary key,
  document_id text not null references public.accounting_documents(id) on cascade,
  document_code text not null,
  document_type text not null,
  product_id text not null references public.products(id) on restrict,
  direction text not null check (direction in ('in', 'out')),
  quantity integer not null check (quantity > 0),
  unit_cost numeric(18, 2) not null default 0,
  movement_date date not null,
  created_at timestamptz not null default now(),
  unique (document_id, product_id)
);

-- 7. Sổ theo dõi công nợ (Idempotent theo source_type + source_id, không ghi trùng)
create table if not exists public.debt_ledgers (
  id text primary key,
  source_type text not null check (source_type in ('transaction', 'document')),
  source_id text not null,
  source_code text not null,
  partner_id text not null references public.partners(id) on restrict,
  ledger_type text not null check (ledger_type in ('receivable', 'payable')),
  change_amount numeric(18, 2) not null,
  entry_date date not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  unique (source_type, source_id)
);

-- Indexes tối ưu truy vấn
create index if not exists idx_transactions_partner on public.transactions(partner_id);
create index if not exists idx_transactions_date on public.transactions(date desc);
create index if not exists idx_documents_transaction on public.accounting_documents(transaction_id);
create index if not exists idx_documents_type_date on public.accounting_documents(type, date desc);
create index if not exists idx_inventory_movements_product on public.inventory_movements(product_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.cms_settings enable row level security;
alter table public.products enable row level security;
alter table public.partners enable row level security;
alter table public.transactions enable row level security;
alter table public.accounting_documents enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.debt_ledgers enable row level security;

-- Chính sách cho người dùng đã đăng nhập (Supabase Auth)
create policy "Authenticated users full access cms_settings"
  on public.cms_settings for all to authenticated using (true) with check (true);

create policy "Authenticated users full access products"
  on public.products for all to authenticated using (true) with check (true);

create policy "Authenticated users full access partners"
  on public.partners for all to authenticated using (true) with check (true);

create policy "Authenticated users full access transactions"
  on public.transactions for all to authenticated using (true) with check (true);

create policy "Authenticated users full access accounting_documents"
  on public.accounting_documents for all to authenticated using (true) with check (true);

create policy "Authenticated users full access inventory_movements"
  on public.inventory_movements for all to authenticated using (true) with check (true);

create policy "Authenticated users full access debt_ledgers"
  on public.debt_ledgers for all to authenticated using (true) with check (true);

-- ============================================================================
-- SUPABASE STORAGE BUCKET CHO CHỨNG TỪ PDF, XML & HÌNH ẢNH
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('accounting-files', 'accounting-files', true)
on conflict (id) do nothing;

create policy "Authenticated users upload accounting files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'accounting-files');

create policy "Authenticated users update accounting files"
  on storage.objects for update to authenticated
  using (bucket_id = 'accounting-files');

create policy "Public read accounting files"
  on storage.objects for select to public
  using (bucket_id = 'accounting-files');
