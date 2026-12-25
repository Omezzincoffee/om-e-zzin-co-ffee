-- Einmal in Supabase ausführen: Dashboard > SQL Editor
create table if not exists public.shop_settings (
  id int primary key check (id = 1),
  price_millimes int not null check (price_millimes between 1000 and 1000000)
);
insert into public.shop_settings (id, price_millimes) values (1, 34500)
  on conflict (id) do nothing;

alter table public.shop_settings enable row level security;
grant select on public.shop_settings to anon, authenticated;
grant update on public.shop_settings to authenticated;

create policy "Preis lesen" on public.shop_settings
  for select to anon, authenticated using (true);
create policy "Preis nur Admin" on public.shop_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
