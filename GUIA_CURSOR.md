# Guía para Cursor — Somos Manizales

Este documento es el brief operativo para construir y desplegar **Somos Manizales**. Está pensado para dárselo a Cursor como contexto inicial (pégalo como primer mensaje, o guárdalo como `.cursorrules` / `docs/GUIA_CURSOR.md` dentro del repo y referéncialo en cada sesión).

El documento fuente completo (`Creacion somos manizales.txt`) tiene el brief funcional completo (73 secciones: flujos, base de datos, roles, seguridad). **Esta guía no lo reemplaza** — lo complementa con lo que faltaba: sistema de diseño concreto, orden de trabajo accionable y pasos de despliegue.

---

## Estado actual del proyecto (léelo primero)

Ya existe un scaffold funcional en la carpeta `somos-manizales/` con el sistema de diseño de la sección 1 aplicado (logo, colores, tipografías, animaciones, layout no lineal). Se construyó a mano — el entorno donde se generó **no tenía acceso a internet**, así que ningún paquete de npm está instalado ni se pudo correr `next build` para verificar. Es la primera tarea de Cursor.

**Construido (Fase A + B del brief, con datos mock):**

- Sistema de diseño real en `tailwind.config.ts` / `app/globals.css` / `components/logo.tsx`.
- Home (`app/page.tsx`): hero split con 3 CTA, indicadores, "Lo que Manizales necesita hoy" (carrusel mobile + bento desktop), banner de alertas, sección de aliados externos, header/footer/bottom-nav.
- Flujo completo "Necesito ayuda" (`app/necesito-ayuda`): wizard de 5 pasos + confirmación con código de seguimiento.
- Flujo "Quiero aportar" (`app/quiero-aportar`): grid de 8 opciones, formulario completo de donación de productos, formularios genéricos para el resto.
- Módulo "Fuera de Manizales" (`app/fuera-de-manizales`): captura de ciudad/país + 5 opciones (dinero, comprar en Manizales, envío físico, crear campaña, empresa).
- Puntos de acopio (`app/puntos-de-acopio`), consulta de solicitud (`app/consulta`) y un shell de `/admin` con dashboard de KPIs (sidebar + tarjetas).
- `supabase/migrations/0001_init.sql`: esquema inicial (categorías, solicitudes, donaciones, matching, inventario, centros, aliados, auditoría, RLS de partida).
- `lib/supabase/client.ts` y `lib/supabase/server.ts`: clientes listos para conectar en cuanto existan credenciales reales.

**Explícitamente NO construido — es lo próximo que debe hacer Cursor:**

1. `npm install` y verificar que `npm run build` / `npm run dev` corren sin errores (no se pudo comprobar por falta de red en el entorno donde se generó). Corregir cualquier error de sintaxis o de tipos que aparezca.
2. Conectar todo a Supabase real: reemplazar `lib/mock-data.ts` por queries reales, aplicar la migración, activar Storage con signed URLs para fotos, y **cablear los formularios** (wizard, donación de productos, envío físico, campaña) a inserts reales en vez del `setState` local que simulan el envío hoy.
3. Autenticación y RLS por rol en `/admin` (ahora mismo el layout de admin NO tiene ningún gate de autenticación — es solo el shell visual).
4. CMS real (banners, home, categorías, puntos de acopio, aliados editables desde `/admin` sin tocar código).
5. `npx shadcn@latest init` si se quiere reforzar los componentes base con Radix (opcional, la interfaz actual usa componentes propios en Tailwind puro).
6. Todo lo de Fase D/E del brief (matching real, logística, inventario operativo, mapas, WhatsApp, pagos).

Cada archivo relevante tiene comentarios `TODO(Supabase):` marcando exactamente qué reemplazar y por qué.

---

## 0. Lo esencial en 30 segundos

**Qué es:** una app web (Next.js + Supabase) que conecta necesidades reales tras el terremoto de Manizales con quienes pueden ayudar, sin exponer datos sensibles y sin convertirse en un marketplace directo.

**Flujo de datos:** `Donante → Somos Manizales → Operador/Organización → Beneficiario`. Nunca el donante contacta directo al damnificado.

**Para el ciudadano:** 2-3 decisiones claras, en el celular, en segundos.
**Para el administrador:** control total del contenido y la operación, sin tocar código.

**Regla de oro de contenido:** si es una palabra, número o categoría que puede cambiar durante la emergencia ("necesitamos pañales talla M"), **vive en Supabase, no en el código**.

---

## 1. Sistema de diseño

Esta sección es la que faltaba especificar con precisión. Cursor debe tratarla como fuente de verdad para todo lo visual.

### 1.1 Personalidad de marca

Humana, cálida, contemporánea, confiable — nunca institucional/gris, nunca "ONG genérica", nunca SaaS corporativo. Referencia mental: una comunidad organizándose con herramientas de primer nivel, no un formulario de trámite.

### 1.2 El logotipo "Somos Manizales"

**Tipografía recomendada:** [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif), en su variante *itálica*. Es una serif editorial con trazo ligeramente cursivo, elegante y muy legible — exactamente el punto medio entre "bonita" y "profesional" que pide el brief (nunca uses una script/manuscrita tipo Dancing Script: se ve informal y le resta seriedad institucional al Banco Arquidiocesano y aliados).

Alternativa si se necesita más peso/variantes: [Fraunces](https://fonts.google.com/specimen/Fraunces) (variable, eje `ital` + `opsz` + `SOFT`), usar `italic` a `opsz` bajo para un trazo más suave y cálido.

```css
/* next/font o <link> de Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

.logo-somos-manizales {
  font-family: 'Instrument Serif', 'Fraunces', serif;
  font-style: italic;
  font-weight: 400;
  letter-spacing: 0.01em;
  font-size: clamp(1.75rem, 5vw, 3rem);
  background: linear-gradient(90deg, #7A1E2E 0%, #D9694A 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
```

**Composición del wordmark:** "Somos" en itálica regular + "Manizales" en itálica semi-bold (mismo tipo, dos pesos), o todo el conjunto en itálica con el degradado rojo profundo → terracota como firma de marca. Usarlo también como favicon simplificado (una "M" en Instrument Serif itálica sobre fondo crema) y en el splash/PWA icon.

No sobre-animar el logo: un fade+slide sutil (`opacity 0→1`, `y: 8px→0`, 400ms) al cargar el Home es suficiente.

### 1.3 Tipografía de interfaz (texto general)

[Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) para todo lo demás (títulos de sección, cuerpo, botones, formularios, admin). Es geométrica-humanista, moderna, con muy buena legibilidad en pantallas móviles pequeñas. Pesos a usar: 400 (cuerpo), 500 (labels), 600-700 (títulos/CTA), 800 (números grandes de indicadores).

Jerarquía sugerida (mobile-first, escalar con `clamp()`):

| Uso | Tamaño | Peso |
|---|---|---|
| Logo / H1 hero | 28–48px | Instrument Serif italic |
| H2 sección | 22–30px | Jakarta 700 |
| H3 tarjeta | 16–18px | Jakarta 600 |
| Cuerpo | 15–16px | Jakarta 400 |
| Label/caption | 12–13px | Jakarta 500, uppercase, tracking 0.04em |
| Número de indicador | 32–44px | Jakarta 800 |

### 1.4 Paleta de color

Valores de partida (todos deben quedar como variables Tailwind/CSS, administrables a futuro desde el CMS de apariencia si se activa esa fase):

```css
:root {
  /* Neutros cálidos */
  --sm-white:      #FDFBF7;  /* blanco cálido, fondo base */
  --sm-cream:       #F5EFE5;  /* crema claro, fondo alterno de secciones */
  --sm-cream-2:     #EFE6D8;  /* crema medio, bordes/dividers */
  --sm-ink:         #3A332E;  /* texto principal, gris cálido oscuro */
  --sm-ink-soft:    #857D73;  /* texto secundario */
  --sm-border:      #E8E1D3;

  /* Marca */
  --sm-red-deep:    #7A1E2E;  /* rojo profundo — identidad, headers, CTA primario */
  --sm-red-hover:   #611825;
  --sm-terracota:   #D9694A;  /* coral/terracota — acentos, urgencia media */
  --sm-terracota-soft: #F3D9CC;

  /* Estados */
  --sm-green:       #6E9C7D;  /* satisfactorio / cubierto */
  --sm-green-soft:  #E1EDE3;
  --sm-amber:       #E0A445;  /* prioridad media */
  --sm-red-critical:#C23B2E;  /* crítico/urgente, distinto del rojo de marca */
}
```

Regla del brief: **el rojo es acento, no fondo.** Úsalo en botones primarios, badges de urgencia, líneas de acento y el logo. Las superficies grandes son blanco cálido / crema.

### 1.5 Animación y microinteracciones

Librería: **Framer Motion** (`npm install framer-motion`). Reglas concretas para que Cursor no improvise:

- **Duración micro** (hover, tap, toggle): 150–250ms, easing `spring` `{ stiffness: 300, damping: 24 }`.
- **Duración de entrada** (aparición de tarjetas, modales): 300–450ms, easing `[0.16, 1, 0.3, 1]` (easeOutExpo).
- **Scroll reveal**: `whileInView` + `viewport={{ once: true, margin: "-80px" }}`, con `staggerChildren` de 0.08–0.12s entre tarjetas de una misma grilla.
- **Botones CTA**: `whileTap={{ scale: 0.97 }}`, sombra que crece levemente en hover (desktop).
- **Barra de progreso de necesidad** (ej. "35% cubierto"): animar `width` con spring al entrar en viewport, no de golpe.
- **Confirmación de envío** ("Recibimos tu solicitud"): ícono de corazón con una animación de "pop" única (scale 0.8→1.1→1), nunca confetti agresivo — el tono es esperanza, no celebración de fiesta.
- **Skeleton loaders**: shimmer con gradiente animado en `background-position`, nunca spinners genéricos para listas.
- Respetar siempre `prefers-reduced-motion: reduce` (desactivar transforms grandes, dejar solo opacity).
- Nada de animación decorativa que compita con el CTA principal — la jerarquía de acción siempre gana.

### 1.6 Layout: "no lineal, no simple"

El brief pide explícitamente que no se sienta como una fila de formularios grises. Traducción a decisiones de diseño:

- **Hero del Home**: en desktop, split asimétrico (texto+CTA a la izquierda ~55%, elemento visual/silueta de cordillera a la derecha ~45%). En mobile, las tarjetas de "Necesito ayuda" / "Quiero aportar" no van apiladas a ancho completo idéntico: una ligeramente más grande/elevada (con `shadow-lg` y leve `rotate(-1deg)`) que la otra, para romper la grilla perfecta.
- **Separadores de sección**: usar un `clip-path` tipo silueta de montaña/cordillera entre secciones en vez de líneas rectas:

```css
.section-divider-mountains {
  clip-path: polygon(0 100%, 0 40%, 15% 55%, 30% 20%, 45% 50%, 60% 10%, 75% 45%, 90% 25%, 100% 50%, 100% 100%);
}
```

- **"Lo que Manizales necesita hoy"**: en mobile, carrusel horizontal con scroll-snap (no columna vertical); en desktop, bento grid asimétrico donde la categoría con prioridad "crítica" ocupa una tarjeta más grande que las demás.
- **Profundidad**: tarjetas con sombras suaves multicapa (`shadow-[0_2px_8px_rgba(0,0,0,0.04),0_12px_24px_rgba(122,30,46,0.06)]`), bordes grandes (`rounded-2xl`/`rounded-3xl`), nunca esquinas vivas.
- **Ritmo**: alternar fondo blanco cálido / crema entre secciones consecutivas para generar cadencia visual sin necesitar líneas divisorias.
- **Elementos flotantes**: badges con punto pulsante (`animate-ping` sutil) en categorías "urgencia crítica".

### 1.7 Componentes base

Usar `shadcn/ui` como base y skinearlo con esta paleta/tipografía (no dejarlo con el look default). Componentes clave a personalizar primero: `Button`, `Card`, `Badge`, `Progress`, `Sheet`/`Drawer` (para detalle de solicitud en admin), `Tabs`, `Dialog`.

---

## 2. Stack y setup inicial

```bash
npx create-next-app@latest somos-manizales --typescript --tailwind --app --src-dir
cd somos-manizales
npx shadcn@latest init
npm install framer-motion @supabase/supabase-js @supabase/ssr zod react-hook-form @hookform/resolvers lucide-react
npx supabase init
```

`.env.example` (documentar cada variable, nunca subir valores reales):

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # solo server-side, nunca en cliente
NEXT_PUBLIC_SITE_URL=
MAPBOX_TOKEN=                   # fase E, opcional
```

## 3. Estructura del repositorio

```
app/                # rutas Next.js (App Router)
components/         # UI compartida (incluye shadcn)
features/           # aid/, donations/, logistics/, inventory/, partners/, admin/, public-content/
lib/                # supabase clients, utils, validaciones zod
services/           # capa de acceso a datos (queries/mutations)
types/               # tipos TS compartidos, generados de Supabase
hooks/
supabase/
  migrations/
public/
config/
docs/
  GUIA_CURSOR.md     # este archivo
```

Nada de componentes gigantes; separar por dominio como arriba, no por tipo de archivo.

## 4. Orden de construcción (no te saltes el orden)

Construir verticalmente (UI + lógica + datos + seguridad juntos), no 50 pantallas estáticas primero.

1. **Fundamentos** — proyecto, sistema de diseño (sección 1 de esta guía), Supabase, esquema inicial, Auth, RLS base, layout.
2. **MVP público** — Home, flujo "Necesito ayuda", flujo "Quiero aportar", "Fuera de Manizales", puntos de acopio, aliados, consulta de solicitud.
3. **Administración** — dashboard, gestión de solicitudes, CMS de contenido (categorías, banners, home), gestión de usuarios/roles.
4. **Operaciones** — matching necesidad↔donación, logística de recogidas, inventario, trazabilidad de entregas.
5. **Expansión** — mapas, WhatsApp, logística externa, comercios aliados/compras locales, pagos.

No sobre-construir la fase 5 sin aliados/proveedores reales confirmados: dejar los modelos de datos listos pero el módulo desactivado (`site_settings.feature_flags`).

## 5. Reglas de decisión para Cursor

**Decide solo, sin preguntar:** arquitectura de componentes, estructura de carpetas, validación de formularios, estados de carga/error/vacío, accesibilidad, responsive breakpoints, nombres de variables/funciones.

**Pregunta antes de avanzar cuando la decisión toque:** dinero (pasarelas de pago), integraciones externas reales (WhatsApp, operadores logísticos, comercios), datos personales sensibles más allá de lo ya descrito, o cualquier alianza/convenio institucional. **Nunca inventar** aliados, cuentas bancarias, teléfonos, direcciones o estadísticas — si falta el dato real, crear el campo administrable y marcarlo `DEMO` en desarrollo.

## 6. Seguridad y privacidad — checklist no negociable

- Row Level Security activo en todas las tablas con datos personales.
- `SUPABASE_SERVICE_ROLE_KEY` solo en server actions/route handlers, jamás en el bundle de cliente.
- Nunca exponer públicamente: dirección exacta, cédula, teléfono personal, ubicación exacta de vivienda, fotos privadas. Las vistas públicas solo muestran datos agregados/anonimizados (barrio, tamaño de familia, categorías, estado).
- Fotos privadas vía **signed URLs** con expiración, nunca URL pública permanente.
- Validación de formularios también en servidor (no confiar solo en el cliente), límites de tamaño y tipo MIME en cargas de archivos.
- `audit_logs` para toda acción administrativa relevante (usuario, acción, entidad, estado anterior/nuevo, timestamp).
- Consentimiento explícito de tratamiento de datos en cada formulario que capture datos personales.

## 7. Tono de contenido (aplica también a textos que Cursor genere)

Humano, simple, esperanzador. Nunca burocrático. Nunca términos como "víctima necesitada" o "damnificado desesperado" — usar "familia", "hogar", "persona afectada", "comunidad".

> Correcto: "¿Qué necesitas? Cuéntanos cómo podemos ayudarte."
> Incorrecto: "Diligencie la información correspondiente para proceder con el registro del beneficiario."

## 8. Despliegue

### 8.1 Supabase

1. Crear proyecto en [supabase.com](https://supabase.com).
2. `supabase link --project-ref <ref>` y `supabase db push` para aplicar migraciones desde `supabase/migrations`.
3. Crear buckets de Storage (`aid-photos`, `donation-photos`, etc.) con políticas RLS: escritura autenticada, lectura restringida salvo lo marcado público por un operador.
4. Configurar Auth (email/password para administradores y operadores; el ciudadano final normalmente no necesita cuenta).
5. Crear el primer superadmin manualmente vía SQL o Supabase Studio, asignando el rol `SUPERADMIN` en `user_roles`.

### 8.2 Vercel

1. Importar el repo de GitHub en [vercel.com](https://vercel.com).
2. Configurar las variables de entorno de `.env.example` en Project Settings → Environment Variables (Production y Preview).
3. Framework preset: Next.js (autodetectado). Build command por defecto.
4. Conectar dominio propio si existe; si no, usar el dominio `*.vercel.app` provisional.
5. Activar Vercel Analytics si se quiere trazabilidad de eventos (`aid_request_started`, `donation_completed`, etc.) sin comprometer privacidad.

### 8.3 Antes de pasar a producción real

- Eliminar todo dato `DEMO` de la base de datos.
- Confirmar que ningún aliado/canal de pago mostrado sea ficticio.
- Revisar que las políticas RLS bloqueen lectura cruzada entre roles.
- Probar el flujo completo en un celular real de gama media con conexión lenta.

## 9. Criterio rápido antes de dar cualquier pantalla por terminada

¿Una persona angustiada la entiende en menos de 5 segundos? ¿Se puede completar con una sola mano desde el celular? ¿Estamos pidiendo información innecesaria? ¿Protegemos su privacidad? ¿La acción principal es obvia? ¿Un administrador puede cambiar este contenido después sin programar? Si alguna respuesta es no, ajustar antes de continuar.

---

*Para el detalle funcional completo (flujos paso a paso, esquema de base de datos, roles, matching, inventario, fases de emergencia), Cursor debe consultar `Creacion somos manizales.txt` en la raíz del proyecto — esta guía es el complemento de diseño, arquitectura de trabajo y despliegue.*
