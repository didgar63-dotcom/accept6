create extension if not exists vector;
create extension if not exists "uuid-ossp";

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  name text,
  email text unique,
  phone text,
  locale text default 'fa',
  password_hash text,
  is_verified boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists user_roles (
  user_id uuid primary key references users(id) on delete cascade,
  role text not null default 'user',
  assigned_at timestamptz default now()
);

create table if not exists profiles (
  user_id uuid primary key references users(id) on delete cascade,
  degree_level text,
  major_interest text,
  gpa text,
  transcripts_link text,
  language_scores jsonb,
  budget text,
  preferred_countries jsonb,
  created_at timestamptz default now()
);

create table if not exists documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  type text,
  storage_path text,
  status text,
  ocr_text text,
  created_at timestamptz default now()
);

create table if not exists universities (
  id uuid primary key default uuid_generate_v4(),
  name text,
  country text,
  website text,
  intl_office_contact text,
  created_at timestamptz default now()
);

create table if not exists programs (
  id uuid primary key default uuid_generate_v4(),
  university_id uuid references universities(id),
  name text,
  level text,
  language text,
  country text,
  tuition_estimate text,
  application_deadline text,
  apply_url text,
  conditional_flag boolean default false,
  conditional_details text,
  min_language_requirements jsonb,
  min_gpa text,
  evidence_url text,
  confidence_score numeric,
  last_checked_at timestamptz,
  embedding vector(1536)
);

create table if not exists program_sources (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid references programs(id) on delete cascade,
  url text,
  content text,
  embedding vector(1536),
  created_at timestamptz default now()
);

create table if not exists scholarships (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid references programs(id) on delete cascade,
  title text,
  amount text,
  eligibility_criteria text,
  apply_url text
);

create table if not exists matches (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  program_id uuid references programs(id) on delete cascade,
  score numeric,
  reason_blob jsonb,
  created_at timestamptz default now()
);

create table if not exists applications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  program_id uuid references programs(id) on delete cascade,
  status text,
  submission_data jsonb,
  sent_via text,
  transcript_link text,
  offer_link text
);

create table if not exists email_outbox (
  id uuid primary key default uuid_generate_v4(),
  application_id uuid references applications(id),
  "from" text,
  "to" text,
  subject text,
  body text,
  status text,
  provider_message_id text,
  created_at timestamptz default now()
);

create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid,
  action text,
  resource_type text,
  resource_id uuid,
  payload jsonb,
  timestamp timestamptz default now()
);
