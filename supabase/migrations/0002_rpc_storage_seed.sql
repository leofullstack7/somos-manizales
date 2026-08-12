-- ═══════════════════════════════════════════════════════════════════════
-- Somos Manizales — RPC de consulta, Storage, tablas de captura extra,
-- RLS restante, bootstrap de superadmin y semilla CMS (Fase A/B).
-- ═══════════════════════════════════════════════════════════════════════

-- ── Tablas extra para formularios públicos ─────────────────────────────

create table if not exists contact_offers (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,
  nombre text not null,
  celular text not null,
  mensaje text,
  origen_ciudad text,
  origen_pais text,
  metadata jsonb not null default '{}'::jsonb,
  estado text not null default 'nueva',
  created_at timestamptz not null default now()
);

create table if not exists campaign_proposals (
  id uuid primary key default gen_random_uuid(),
  responsable text not null,
  organizacion text,
  ciudad text not null,
  telefono text not null,
  capacidad text,
  direccion text not null,
  dias_disponibles text,
  categorias text[] not null default '{}',
  tiene_transporte boolean not null default false,
  estado text not null default 'pendiente_aprobacion',
  created_at timestamptz not null default now()
);

create table if not exists shipment_intents (
  id uuid primary key default gen_random_uuid(),
  nombre text,
  celular text,
  ciudad_origen text not null,
  articulos text not null,
  peso text,
  dimensiones text,
  estado text not null default 'registrada',
  created_at timestamptz not null default now()
);

-- ── RLS en tablas que 0001 dejó sin política ───────────────────────────

alter table contact_offers enable row level security;
alter table campaign_proposals enable row level security;
alter table shipment_intents enable row level security;
alter table volunteers enable row level security;
alter table company_offers enable row level security;
alter table pickup_requests enable row level security;
alter table donation_items enable row level security;
alter table matches enable row level security;
alter table deliveries enable row level security;
alter table inventory_items enable row level security;
alter table inventory_movements enable row level security;
alter table request_status_history enable row level security;
alter table homepage_content enable row level security;
alter table site_settings enable row level security;
alter table financial_donation_methods enable row level security;
alter table faqs enable row level security;

-- Inserción pública (formularios ciudadanos, sin lectura cruzada)
create policy "insercion publica de contactos"
  on contact_offers for insert with check (true);

create policy "insercion publica de campanas"
  on campaign_proposals for insert with check (true);

create policy "insercion publica de envios"
  on shipment_intents for insert with check (true);

create policy "insercion publica de voluntarios"
  on volunteers for insert with check (true);

create policy "insercion publica de empresas"
  on company_offers for insert with check (true);

create policy "insercion publica de recogidas"
  on pickup_requests for insert with check (true);

create policy "insercion publica de adjuntos"
  on attachments for insert with check (true);

-- Lectura pública de CMS no sensible
create policy "lectura publica de homepage"
  on homepage_content for select using (true);

create policy "lectura publica de settings"
  on site_settings for select using (true);

create policy "lectura publica de canales activos"
  on financial_donation_methods for select using (activo = true);

-- Perfil y roles propios
create policy "lectura de perfil propio"
  on profiles for select using (id = auth.uid());

create policy "actualizacion de perfil propio"
  on profiles for update using (id = auth.uid());

create policy "lectura de roles propios"
  on user_roles for select using (user_id = auth.uid());

-- Gestión administrativa (cualquier rol asignado)
create policy "admin lee hogares"
  on households for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee items de solicitud"
  on aid_request_items for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee donaciones"
  on donation_offers for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee items de donacion"
  on donation_items for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee contactos"
  on contact_offers for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee campanas"
  on campaign_proposals for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee envios"
  on shipment_intents for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee voluntarios"
  on volunteers for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee empresas"
  on company_offers for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee recogidas"
  on pickup_requests for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee adjuntos"
  on attachments for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin lee auditoria"
  on audit_logs for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin gestiona categorias"
  on aid_categories for all using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  ) with check (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin gestiona alertas"
  on emergency_alerts for all using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  ) with check (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "admin gestiona puntos"
  on distribution_centers for all using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  ) with check (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

-- ── Perfil automático al registrarse ───────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, correo, nombre)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nombre', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Primer superadmin (solo si aún no hay ningún rol) ──────────────────

create or replace function public.bootstrap_superadmin()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;
  if exists (select 1 from public.user_roles) then
    raise exception 'Ya existe un administrador';
  end if;
  insert into public.profiles (id, correo)
  values (auth.uid(), coalesce(auth.jwt()->>'email', ''))
  on conflict (id) do nothing;
  insert into public.user_roles (user_id, rol)
  values (auth.uid(), 'superadmin');
end;
$$;

-- ── Consulta segura de solicitud (sin PII) ─────────────────────────────

create or replace function public.consultar_solicitud(p_codigo text, p_ultimos4 text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.aid_requests;
begin
  if p_codigo is null or length(trim(p_codigo)) < 4 then
    return json_build_object('encontrada', false);
  end if;
  if p_ultimos4 is null or p_ultimos4 !~ '^[0-9]{4}$' then
    return json_build_object('encontrada', false);
  end if;

  select * into r
  from public.aid_requests
  where upper(tracking_code) = upper(trim(p_codigo))
    and right(regexp_replace(celular, '[^0-9]', '', 'g'), 4) = p_ultimos4
  limit 1;

  if not found then
    return json_build_object('encontrada', false);
  end if;

  return json_build_object(
    'encontrada', true,
    'tracking_code', r.tracking_code,
    'estado', r.estado,
    'prioridad', r.prioridad,
    'barrio', r.barrio,
    'created_at', r.created_at
  );
end;
$$;

-- ── Indicadores públicos (solo conteos, sin datos personales) ──────────

create or replace function public.public_stats()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'familias_registradas', (select count(*)::int from aid_requests),
    'necesidades_atendidas', (
      select count(*)::int from aid_requests
      where estado in ('atendida', 'cerrada', 'parcialmente_atendida')
    ),
    'donaciones_coordinadas', (select count(*)::int from donation_offers),
    'voluntarios_activos', (select count(*)::int from volunteers where activo)
  );
$$;

grant execute on function public.consultar_solicitud(text, text) to anon, authenticated;
grant execute on function public.public_stats() to anon, authenticated;
grant execute on function public.bootstrap_superadmin() to authenticated;

-- ── Storage: fotos privadas con signed URLs ────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'aid-photos',
    'aid-photos',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/jpg']
  ),
  (
    'donation-photos',
    'donation-photos',
    false,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/jpg']
  )
on conflict (id) do nothing;

create policy "subida publica de fotos de ayuda"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'aid-photos');

create policy "subida publica de fotos de donacion"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'donation-photos');

create policy "admin lee fotos de storage"
  on storage.objects for select
  to authenticated
  using (
    bucket_id in ('aid-photos', 'donation-photos')
    and exists (select 1 from public.user_roles ur where ur.user_id = auth.uid())
  );

-- ── Semilla CMS (contenido inicial administrable) ──────────────────────
-- Las cifras de "tenemos" arrancan en 0. Los cupos de "necesitamos" son
-- metas operativas editables desde /admin, no estadísticas históricas.

insert into aid_categories (slug, nombre, icono, descripcion, prioridad, tenemos, necesitamos, organizacion_responsable, activo, orden)
values
  ('alimentos', 'Alimentos', 'Soup', 'Alimentos no perecederos y kits de cocina.', 'alta', 0, 400, 'Banco Arquidiocesano de Alimentos', true, 1),
  ('agua', 'Agua', 'Droplets', 'Agua potable y recipientes.', 'alta', 0, 200, null, true, 2),
  ('panales', 'Pañales', 'Baby', 'Pañales de distintas tallas.', 'critica', 0, 350, 'Banco Arquidiocesano de Alimentos', true, 3),
  ('toallas_higienicas', 'Toallas higiénicas', 'Sparkles', 'Elementos de higiene menstrual.', 'alta', 0, 200, null, true, 4),
  ('aseo', 'Elementos de aseo', 'Droplets', 'Jabón, pasta dental, toallas y aseo general.', 'alta', 0, 250, 'Banco Arquidiocesano de Alimentos', true, 5),
  ('ropa', 'Ropa', 'Shirt', 'Ropa en buen estado, canalizada a aliados autorizados.', 'media', 0, 200, 'Aliado autorizado (por confirmar)', true, 6),
  ('cobijas', 'Cobijas', 'BedDouble', 'Cobijas y abrigo.', 'media', 0, 150, null, true, 7),
  ('colchones', 'Colchones', 'BedDouble', 'Colchones y elementos para dormir.', 'media', 0, 80, null, true, 8),
  ('alojamiento', 'Alojamiento temporal', 'Home', 'Espacio temporal para familias afectadas.', 'alta', 0, 40, null, true, 9),
  ('vivienda', 'Ayuda para vivienda', 'Building', 'Apoyo para vivienda afectada.', 'media', 0, 30, null, true, 10),
  ('salud', 'Salud', 'HeartPulse', 'Necesidades de salud canalizadas a entidades autorizadas.', 'critica', 0, 80, 'Entidad sanitaria autorizada', true, 11),
  ('otro', 'Otro', 'Sparkles', 'Otras necesidades que el equipo revisará.', 'normal', 0, null, null, true, 12)
on conflict (slug) do nothing;

insert into emergency_alerts (nivel, titulo, descripcion, activo)
select 'urgente', 'Urgente', 'En este momento necesitamos principalmente pañales talla M y L.', true
where not exists (select 1 from emergency_alerts);

insert into emergency_alerts (nivel, titulo, descripcion, activo)
select 'importante', 'Importante',
  'El Banco Arquidiocesano no está recibiendo ropa ni medicamentos actualmente. Estas necesidades se canalizan hacia aliados autorizados.',
  true
where (select count(*) from emergency_alerts) < 2;

insert into distribution_centers (nombre, organizacion, direccion, horario, categorias_recibe, categorias_no_recibe, abierto)
select
  'Banco Arquidiocesano de Alimentos',
  'Arquidiócesis de Manizales',
  'Dirección por confirmar — DEMO',
  'Lun a sáb, 8:00 a.m. – 5:00 p.m.',
  array['Alimentos', 'Pañales', 'Higiene'],
  array['Ropa', 'Medicamentos'],
  true
where not exists (select 1 from distribution_centers);

insert into external_resources (titulo, descripcion, icono, url, cta, destacado, activo, orden)
select 'Busco a una persona',
  'Consulta las plataformas habilitadas para búsqueda y reunificación de personas.',
  'Search', '#', 'Buscar personas', true, true, 1
where not exists (select 1 from external_resources);

insert into external_resources (titulo, descripcion, icono, url, cta, destacado, activo, orden)
select 'Mascotas',
  'Consulta animales encontrados, perdidos, rescatados o que necesitan ayuda.',
  'PawPrint', '#', 'Ver red de mascotas', false, true, 2
where (select count(*) from external_resources) < 2;

insert into faqs (pregunta, respuesta, orden, activo)
select '¿Somos Manizales reemplaza al Banco Arquidiocesano?',
  'No. Somos Manizales es una red que conecta necesidades con quienes pueden ayudar. El Banco Arquidiocesano es uno de los nodos centrales, pero no el único.',
  1, true
where not exists (select 1 from faqs);

insert into faqs (pregunta, respuesta, orden, activo)
select '¿Mis datos personales son públicos?',
  'No. La dirección exacta, el documento de identidad y el teléfono personal nunca se muestran públicamente. Solo se comparte información anonimizada y agregada.',
  2, true
where (select count(*) from faqs) < 2;

insert into homepage_content (titulo, subtitulo, texto, cta_principal, cta_secundario, fase)
select
  'Cuando Manizales nos necesita, respondemos juntos.',
  'Una red para conectar a quienes necesitan ayuda con quienes pueden brindarla.',
  'Cuando uno nos necesita, somos todos.',
  'Necesito ayuda',
  'Quiero aportar',
  'respuesta'
where not exists (select 1 from homepage_content);

insert into site_settings (clave, valor)
values
  ('feature_flags', '{"mapas": false, "whatsapp": false, "pagos": false, "comercios_aliados": false}'::jsonb)
on conflict (clave) do nothing;
