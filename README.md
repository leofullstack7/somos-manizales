# Somos Manizales

Plataforma digital de solidaridad, respuesta y reconstrucción de Manizales.

**Antes de tocar código, lee `docs/GUIA_CURSOR.md`.** El brief funcional completo está en `docs/Creacion somos manizales.txt`.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Supabase (Auth, Postgres, Storage) · Vercel.

## Primeros pasos

```bash
npm install
cp .env.example .env.local
npm run dev
```

Variables en `.env.local` (panel de Supabase → Settings → API):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
```

Abrir [http://localhost:3000](http://localhost:3000).

## Base de datos y Storage

```bash
npx supabase link --project-ref <ref>
npx supabase db push
```

Las migraciones en `supabase/migrations` crean el esquema, RLS, la RPC de consulta (`consultar_solicitud`), buckets privados `aid-photos` y `donation-photos`, y la semilla CMS.

## Primer administrador

1. Entra a `/admin/login`.
2. Si aún no hay roles, usa **Crear el primer administrador**.
3. Esa cuenta queda como `superadmin`. Después, asigna roles en `user_roles` desde el SQL editor.

## Despliegue

- **GitHub:** el código vive en este repositorio.
- **Vercel:** importar el repo, framework Next.js, y pegar las mismas variables de `.env.example` en Production y Preview.
- **Supabase:** un proyecto por entorno; no subir claves al repo.
