begin;

create schema splitter_private;
revoke all on schema splitter_private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(btrim(display_name)) between 1 and 80),
  created_at timestamptz not null default now()
);

create function splitter_private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function splitter_private.create_profile() from public, anon, authenticated;

create trigger create_user_profile after insert on auth.users
for each row execute function splitter_private.create_profile();

insert into public.profiles (id) select id from auth.users on conflict do nothing;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);
create index groups_owner on public.groups(owner_id);

create table public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create unique index one_owner on public.group_members(group_id) where role = 'owner';
create index memberships_by_user on public.group_members(user_id, group_id);

-- Any failure rolls back the originating group insert.
create function splitter_private.add_group_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  return new;
end;
$$;
revoke all on function splitter_private.add_group_owner() from public, anon, authenticated;
create trigger add_group_owner after insert on public.groups
for each row execute function splitter_private.add_group_owner();

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;

revoke all on public.profiles, public.groups, public.group_members from public, anon, authenticated;
grant select, update(display_name) on public.profiles to authenticated;
grant select, insert(name), update(name), delete on public.groups to authenticated;
grant select, insert(group_id, user_id), delete on public.group_members to authenticated;

-- Run as the migration/table owner to avoid re-entering membership policies.
-- Callers can only check their own membership. Keep splitter_private outside exposed schemas.
create function splitter_private.is_member(target_group uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members
    where group_id = target_group and user_id = (select auth.uid())
  );
$$;
revoke all on function splitter_private.is_member(uuid) from public, anon, authenticated;
grant usage on schema splitter_private to authenticated;
grant execute on function splitter_private.is_member(uuid) to authenticated;

create policy read_self on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy edit_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- The owner can also read INSERT ... RETURNING before the AFTER trigger runs.
create policy read_group on public.groups for select to authenticated
  using (owner_id = (select auth.uid()) or splitter_private.is_member(id));
create policy create_group on public.groups for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy rename_group on public.groups for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy delete_group on public.groups for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy read_roster on public.group_members for select to authenticated
  using (splitter_private.is_member(group_id));
create policy add_member on public.group_members for insert to authenticated
  with check (role = 'member' and exists (
    select 1 from public.groups g where g.id = group_id and g.owner_id = (select auth.uid())
  ));
create policy remove_member on public.group_members for delete to authenticated
  using (role = 'member' and exists (
    select 1 from public.groups g where g.id = group_id and g.owner_id = (select auth.uid())
  ));
commit;
