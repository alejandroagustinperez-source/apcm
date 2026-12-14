-- Mando a distancia de la pantalla del auto: encender/apagar y desbloquear. Una sola fila.
create table if not exists public.rs_pantalla_mando (
  id int primary key default 1 check (id = 1),
  encendida boolean not null default true,
  liberar boolean not null default false
);
alter table public.rs_pantalla_mando enable row level security;
create policy rs_pantalla_mando_ver on public.rs_pantalla_mando for select to anon, authenticated using (true);
create policy rs_pantalla_mando_admin on public.rs_pantalla_mando for update to authenticated using (public.rs_es_admin()) with check (public.rs_es_admin());
insert into public.rs_pantalla_mando (id) values (1) on conflict (id) do nothing;
select * from public.rs_pantalla_mando;
