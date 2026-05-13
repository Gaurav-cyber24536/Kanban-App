do $$
begin
  create type public.app_role as enum ('user', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.task_status as enum ('todo', 'in_progress', 'done');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now()
);

create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.boards enable row level security;
alter table public.tasks enable row level security;

create or replace function public.is_admin(user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = user_id and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into public.profiles (id, email, full_name)
select
  users.id,
  users.email,
  coalesce(users.raw_user_meta_data->>'full_name', '')
from auth.users
on conflict (id) do nothing;

drop policy if exists "Users can view their profile" on public.profiles;
create policy "Users can view their profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "Admins can update roles" on public.profiles;
create policy "Admins can update roles"
  on public.profiles for update
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

drop policy if exists "Users can view owned boards" on public.boards;
create policy "Users can view owned boards"
  on public.boards for select
  using (owner_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "Users can create boards" on public.boards;
create policy "Users can create boards"
  on public.boards for insert
  with check (owner_id = auth.uid());

drop policy if exists "Users can update owned boards" on public.boards;
create policy "Users can update owned boards"
  on public.boards for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "Users can delete owned boards" on public.boards;
create policy "Users can delete owned boards"
  on public.boards for delete
  using (owner_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "Users can view board tasks" on public.tasks;
create policy "Users can view board tasks"
  on public.tasks for select
  using (
    exists (
      select 1 from public.boards
      where boards.id = tasks.board_id
      and (boards.owner_id = auth.uid() or public.is_admin(auth.uid()))
    )
  );

drop policy if exists "Users can create board tasks" on public.tasks;
create policy "Users can create board tasks"
  on public.tasks for insert
  with check (
    exists (
      select 1 from public.boards
      where boards.id = tasks.board_id
      and boards.owner_id = auth.uid()
    )
  );

drop policy if exists "Users can update board tasks" on public.tasks;
create policy "Users can update board tasks"
  on public.tasks for update
  using (
    exists (
      select 1 from public.boards
      where boards.id = tasks.board_id
      and boards.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.boards
      where boards.id = tasks.board_id
      and boards.owner_id = auth.uid()
    )
  );

drop policy if exists "Users can delete board tasks" on public.tasks;
create policy "Users can delete board tasks"
  on public.tasks for delete
  using (
    exists (
      select 1 from public.boards
      where boards.id = tasks.board_id
      and (boards.owner_id = auth.uid() or public.is_admin(auth.uid()))
    )
  );

create index if not exists boards_owner_id_idx on public.boards(owner_id);
create index if not exists tasks_board_id_status_idx on public.tasks(board_id, status);

-- After your first signup, make yourself admin by replacing the email:
-- update public.profiles set role = 'admin' where email = 'you@example.com';
