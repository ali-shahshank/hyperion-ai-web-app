-- ==========================================
-- PROFILES
-- ==========================================
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  avatar_url text,
  email text unique not null,
  account_type text default 'free' check (account_type in ('free', 'pro', 'enterprise')),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ==========================================
-- CHATS
-- ==========================================
create table chats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  title text default 'New Chat',
  model text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ==========================================
-- MESSAGES
-- ==========================================
create table messages (
  id uuid default gen_random_uuid() primary key,
  chat_id uuid references chats(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  model text,
  tokens integer,
  created_at timestamptz default now() not null
);

-- ==========================================
-- UPLOADS
-- ==========================================
create table uploads (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  chat_id uuid references chats(id) on delete set null,
  file_name text not null,
  file_type text not null check (file_type in ('pdf', 'docx', 'png', 'jpg', 'jpeg', 'webp')),
  file_size integer not null,
  file_path text not null,
  extracted_text text,
  created_at timestamptz default now() not null
);

-- ==========================================
-- ACTION PLANS
-- ==========================================
create table action_plans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  chat_id uuid references chats(id) on delete cascade not null,
  title text not null,
  summary text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ==========================================
-- TASKS
-- ==========================================
create table tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  action_plan_id uuid references action_plans(id) on delete cascade not null,
  title text not null,
  description text,
  status text default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  due_date timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- ==========================================
-- INDEXES
-- ==========================================
create index on chats(user_id);
create index on messages(chat_id);
create index on messages(user_id);
create index on uploads(user_id);
create index on uploads(chat_id);
create index on action_plans(chat_id);
create index on action_plans(user_id);
create index on tasks(action_plan_id);
create index on tasks(user_id);

-- ==========================================
-- UPDATED_AT TRIGGER FUNCTION
-- ==========================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
before update on profiles
for each row execute function update_updated_at();

create trigger set_updated_at
before update on chats
for each row execute function update_updated_at();

create trigger set_updated_at
before update on action_plans
for each row execute function update_updated_at();

create trigger set_updated_at
before update on tasks
for each row execute function update_updated_at();

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================
alter table profiles enable row level security;
alter table chats enable row level security;
alter table messages enable row level security;
alter table uploads enable row level security;
alter table action_plans enable row level security;
alter table tasks enable row level security;

-- PROFILES
create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- CHATS
create policy "Users can view own chats"
  on chats for select
  using (auth.uid() = user_id);

create policy "Users can create own chats"
  on chats for insert
  with check (auth.uid() = user_id);

create policy "Users can update own chats"
  on chats for update
  using (auth.uid() = user_id);

create policy "Users can delete own chats"
  on chats for delete
  using (auth.uid() = user_id);

-- MESSAGES
create policy "Users can view own messages"
  on messages for select
  using (auth.uid() = user_id);

create policy "Users can create own messages"
  on messages for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own messages"
  on messages for delete
  using (auth.uid() = user_id);

-- UPLOADS
create policy "Users can view own uploads"
  on uploads for select
  using (auth.uid() = user_id);

create policy "Users can create own uploads"
  on uploads for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own uploads"
  on uploads for delete
  using (auth.uid() = user_id);

-- ACTION PLANS
create policy "Users can view own action plans"
  on action_plans for select
  using (auth.uid() = user_id);

create policy "Users can create own action plans"
  on action_plans for insert
  with check (auth.uid() = user_id);

create policy "Users can update own action plans"
  on action_plans for update
  using (auth.uid() = user_id);

create policy "Users can delete own action plans"
  on action_plans for delete
  using (auth.uid() = user_id);

-- TASKS
create policy "Users can view own tasks"
  on tasks for select
  using (auth.uid() = user_id);

create policy "Users can create own tasks"
  on tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update own tasks"
  on tasks for update
  using (auth.uid() = user_id);

create policy "Users can delete own tasks"
  on tasks for delete
  using (auth.uid() = user_id);

-- ==========================================
-- AUTO-CREATE PROFILE ON SIGN UP
-- ==========================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();