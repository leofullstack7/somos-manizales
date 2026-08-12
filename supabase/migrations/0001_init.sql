-- ═══════════════════════════════════════════════════════════════════════
-- Somos Manizales — migración inicial (Fase A)
-- Cubre el núcleo del esquema descrito en el brief (§36). No incluye aún
-- las tablas de Fase D/E (inventory_movements detallado, logistics_partners,
-- local_suppliers, aid_kits, orders) — agregarlas en migraciones separadas
-- cuando esas fases se activen, siguiendo el mismo patrón.
-- ═══════════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";

-- ── Tipos ──────────────────────────────────────────────────────────────

create type prioridad as enum ('critica', 'alta', 'media', 'normal');

create type estado_solicitud as enum (
  'recibida', 'pendiente_revision', 'verificada', 'priorizada',
  'en_busqueda_de_ayuda', 'ayuda_asignada', 'en_preparacion', 'en_ruta',
  'parcialmente_atendida', 'atendida', 'cerrada', 'rechazada', 'duplicada'
);

create type rol_admin as enum (
  'superadmin', 'coordinador', 'verificador', 'logistica',
  'inventario', 'comunicaciones', 'consulta'
);

create type fase_emergencia as enum ('respuesta', 'recuperacion', 'reconstruccion');

-- ── Identidad y roles ──────────────────────────────────────────────────

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text,
  correo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table user_roles (
  user_id uuid not null references profiles (id) on delete cascade,
  rol rol_admin not null,
  created_at timestamptz not null default now(),
  primary key (user_id, rol)
);

-- ── Contenido administrable (CMS) ────────────────────────────────────

create table site_settings (
  clave text primary key,
  valor jsonb not null,
  updated_at timestamptz not null default now()
);

create table homepage_content (
  id uuid primary key default gen_random_uuid(),
  titulo text,
  subtitulo text,
  texto text,
  cta_principal text,
  cta_secundario text,
  fase fase_emergencia not null default 'respuesta',
  updated_at timestamptz not null default now()
);

create table aid_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nombre text not null,
  icono text,
  descripcion text,
  prioridad prioridad not null default 'normal',
  tenemos integer not null default 0,
  necesitamos integer,
  organizacion_responsable text,
  activo boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table emergency_alerts (
  id uuid primary key default gen_random_uuid(),
  nivel text not null check (nivel in ('urgente', 'importante', 'info')),
  titulo text not null,
  descripcion text not null,
  cta text,
  url text,
  fecha_inicio timestamptz,
  fecha_fin timestamptz,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table faqs (
  id uuid primary key default gen_random_uuid(),
  pregunta text not null,
  respuesta text not null,
  orden integer not null default 0,
  activo boolean not null default true
);

create table external_resources (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text,
  icono text,
  imagen_url text,
  url text not null,
  cta text,
  tipo text,
  orden integer not null default 0,
  destacado boolean not null default false,
  activo boolean not null default true
);

create table financial_donation_methods (
  id uuid primary key default gen_random_uuid(),
  nombre_canal text not null,
  banco text,
  tipo_cuenta text,
  numero text,
  qr_url text,
  enlace_oficial text,
  instrucciones text,
  activo boolean not null default true
);

-- ── Solicitudes de ayuda ─────────────────────────────────────────────

create table households (
  id uuid primary key default gen_random_uuid(),
  adultos integer default 0,
  ninos integer default 0,
  bebes integer default 0,
  adultos_mayores integer default 0,
  tiene_discapacidad boolean default false,
  observaciones text,
  created_at timestamptz not null default now()
);

create table aid_requests (
  id uuid primary key default gen_random_uuid(),
  tracking_code text unique not null,
  household_id uuid references households (id),
  detalle text,
  barrio text,
  sector text,
  direccion_exacta text, -- PRIVADO: nunca exponer en vistas públicas/anónimas
  referencia text,
  gps_lat double precision,
  gps_lng double precision,
  nombre_contacto text not null,
  celular text not null,
  whatsapp text,
  correo text,
  consentimiento_datos boolean not null default false,
  estado estado_solicitud not null default 'recibida',
  prioridad prioridad not null default 'normal',
  verificada boolean not null default false,
  sospechosa boolean not null default false,
  operador_asignado uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_aid_requests_estado on aid_requests (estado);
create index idx_aid_requests_barrio on aid_requests (barrio);
create index idx_aid_requests_celular on aid_requests (celular);

create table aid_request_items (
  id uuid primary key default gen_random_uuid(),
  aid_request_id uuid not null references aid_requests (id) on delete cascade,
  aid_category_id uuid references aid_categories (id),
  cantidad_solicitada text,
  estado estado_solicitud not null default 'recibida',
  created_at timestamptz not null default now()
);

create table request_status_history (
  id uuid primary key default gen_random_uuid(),
  aid_request_id uuid not null references aid_requests (id) on delete cascade,
  estado_anterior estado_solicitud,
  estado_nuevo estado_solicitud not null,
  comentario text,
  usuario_id uuid references profiles (id),
  created_at timestamptz not null default now()
);

-- ── Donaciones ───────────────────────────────────────────────────────

create table donation_offers (
  id uuid primary key default gen_random_uuid(),
  tracking_code text unique not null,
  nombre_donante text not null,
  celular text not null,
  direccion text,
  entrega text not null check (entrega in ('llevar', 'recoger')),
  estado text not null default 'ofrecida',
  created_at timestamptz not null default now()
);

create table donation_items (
  id uuid primary key default gen_random_uuid(),
  donation_offer_id uuid not null references donation_offers (id) on delete cascade,
  aid_category_id uuid references aid_categories (id),
  cantidad text,
  descripcion text,
  created_at timestamptz not null default now()
);

create table matches (
  id uuid primary key default gen_random_uuid(),
  aid_request_item_id uuid references aid_request_items (id),
  donation_item_id uuid references donation_items (id),
  cantidad_asignada text,
  creado_por uuid references profiles (id),
  created_at timestamptz not null default now()
);

create table pickup_requests (
  id uuid primary key default gen_random_uuid(),
  donation_offer_id uuid not null references donation_offers (id) on delete cascade,
  estado text not null default 'solicitada',
  conductor text,
  vehiculo text,
  organizacion text,
  hora_estimada timestamptz,
  observaciones text,
  telefono_conductor text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table deliveries (
  id uuid primary key default gen_random_uuid(),
  aid_request_id uuid references aid_requests (id),
  match_id uuid references matches (id),
  estado text not null default 'pendiente',
  entregado_en timestamptz,
  created_at timestamptz not null default now()
);

-- ── Puntos, aliados, inventario ──────────────────────────────────────

create table distribution_centers (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  organizacion text,
  direccion text,
  telefono text,
  horario text,
  foto_url text,
  categorias_recibe text[] default '{}',
  categorias_no_recibe text[] default '{}',
  abierto boolean not null default true,
  vigente_desde date,
  vigente_hasta date
);

create table partners (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  descripcion text,
  logo_url text,
  url text,
  categorias text[] default '{}',
  activo boolean not null default true
);

create table inventory_items (
  id uuid primary key default gen_random_uuid(),
  categoria_id uuid references aid_categories (id),
  producto text not null,
  cantidad numeric not null default 0,
  unidad text,
  lote text,
  fecha_vencimiento date,
  centro_id uuid references distribution_centers (id),
  estado text default 'disponible'
);

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  inventory_item_id uuid not null references inventory_items (id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'salida', 'reserva', 'traslado', 'ajuste', 'entrega')),
  cantidad numeric not null,
  usuario_id uuid references profiles (id),
  observaciones text,
  created_at timestamptz not null default now()
);

-- ── Voluntariado y empresas ──────────────────────────────────────────

create table volunteers (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  celular text not null,
  disponibilidad text,
  habilidades text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table company_offers (
  id uuid primary key default gen_random_uuid(),
  nombre_empresa text not null,
  contacto text not null,
  celular text not null,
  recursos_ofrecidos text,
  estado text not null default 'nueva',
  created_at timestamptz not null default now()
);

-- ── Auditoría y adjuntos ─────────────────────────────────────────────

create table attachments (
  id uuid primary key default gen_random_uuid(),
  entidad text not null,
  entidad_id uuid not null,
  storage_path text not null,
  es_publico boolean not null default false,
  subido_por uuid references profiles (id),
  created_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references profiles (id),
  accion text not null,
  entidad text not null,
  entidad_id uuid,
  estado_anterior jsonb,
  estado_nuevo jsonb,
  created_at timestamptz not null default now()
);

-- ── Row Level Security ───────────────────────────────────────────────
-- Punto de partida deliberadamente conservador: bloquear todo por defecto
-- y abrir explícitamente lo que debe ser público. Refinar por rol
-- (superadmin/coordinador/verificador/...) antes de producción — ver
-- GUIA_CURSOR.md §6 y brief §34/37.

alter table aid_requests enable row level security;
alter table households enable row level security;
alter table aid_request_items enable row level security;
alter table donation_offers enable row level security;
alter table donation_items enable row level security;
alter table audit_logs enable row level security;
alter table attachments enable row level security;
alter table profiles enable row level security;
alter table user_roles enable row level security;

alter table aid_categories enable row level security;
alter table emergency_alerts enable row level security;
alter table distribution_centers enable row level security;
alter table partners enable row level security;
alter table external_resources enable row level security;
alter table faqs enable row level security;

-- Lectura pública SOLO de contenido no sensible / administrable:
create policy "lectura publica de categorias activas"
  on aid_categories for select using (activo = true);

create policy "lectura publica de alertas activas"
  on emergency_alerts for select using (activo = true);

create policy "lectura publica de puntos de acopio"
  on distribution_centers for select using (true);

create policy "lectura publica de aliados activos"
  on partners for select using (activo = true);

create policy "lectura publica de enlaces externos activos"
  on external_resources for select using (activo = true);

create policy "lectura publica de faqs activas"
  on faqs for select using (activo = true);

-- Cualquiera puede crear una solicitud (formulario público), pero NO leerlas
-- directamente: la consulta de estado debe pasar por una función RPC que
-- valide tracking_code + últimos dígitos del celular.
create policy "insercion publica de solicitudes"
  on aid_requests for insert with check (true);

create policy "insercion publica de hogares"
  on households for insert with check (true);

create policy "insercion publica de items de solicitud"
  on aid_request_items for insert with check (true);

create policy "insercion publica de ofertas de donacion"
  on donation_offers for insert with check (true);

create policy "insercion publica de items de donacion"
  on donation_items for insert with check (true);

-- Lectura/gestión administrativa: solo usuarios autenticados con rol.
-- (Se deja como plantilla; refinar por rol específico según la acción.)
create policy "lectura admin de solicitudes"
  on aid_requests for select using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );

create policy "gestion admin de solicitudes"
  on aid_requests for update using (
    exists (select 1 from user_roles ur where ur.user_id = auth.uid())
  );
