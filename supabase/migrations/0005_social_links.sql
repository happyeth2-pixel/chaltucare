-- Social media links shown in the site footer. Admins set them; everyone can read them.
create table public.social_links (
  platform   text primary key check (platform in ('facebook','instagram','tiktok','telegram','youtube','x','whatsapp')),
  url        text not null check (url ~* '^https://[^\s]+$' and length(url) <= 300),
  sort_order int  not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.social_links enable row level security;
create policy social_select on public.social_links for select using (true);
create policy social_admin on public.social_links for all
  using (public.is_admin()) with check (public.is_admin());

grant select on public.social_links to anon, authenticated;
grant insert, update, delete on public.social_links to authenticated;  -- admins only, by RLS
