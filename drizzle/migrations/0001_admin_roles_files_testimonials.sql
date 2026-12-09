create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);
insert into public.user_roles (user_id, role) select id, 'admin' from auth.users where email = 'mrhacker202601@gmail.com' on conflict do nothing;

create policy "Admins read all orders" on public.orders for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.app_files (
  id uuid primary key default gen_random_uuid(),
  product_id text not null unique,
  storage_path text,
  external_url text,
  version text,
  file_name text,
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.app_files to authenticated;
grant all on public.app_files to service_role;
alter table public.app_files enable row level security;
create policy "Signed-in read app files" on public.app_files for select to authenticated using (true);
create policy "Admins manage app files" on public.app_files for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  quote text not null,
  rating integer not null default 5,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.testimonials to anon;
grant select, insert, update, delete on public.testimonials to authenticated;
grant all on public.testimonials to service_role;
alter table public.testimonials enable row level security;
create policy "Anyone reads published testimonials" on public.testimonials for select to anon, authenticated using (published);
create policy "Admins manage testimonials" on public.testimonials for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create policy "Owners and admins download app files" on storage.objects for select to authenticated using (
  bucket_id = 'app-files' and (
    public.has_role(auth.uid(), 'admin') or exists (
      select 1 from public.orders o where o.user_id = auth.uid() and o.status = 'paid' and o.product_id = split_part(name, '/', 1)
    )
  )
);
create policy "Admins upload app files" on storage.objects for insert to authenticated with check (bucket_id = 'app-files' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update app files" on storage.objects for update to authenticated using (bucket_id = 'app-files' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete app files" on storage.objects for delete to authenticated using (bucket_id = 'app-files' and public.has_role(auth.uid(), 'admin'));