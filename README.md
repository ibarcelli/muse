# MUSA — AI Content Agent

Agente IA que maneja la cuenta de Instagram de [Prompt You](https://promptyou.app) (@promptyou.app).

## Stack

- **Framework**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Storage)
- **IA**: Anthropic Claude Haiku 4.5
- **Imágenes**: Sharp + SVG (templates programáticos)
- **Hosting**: Vercel
- **Cron**: Vercel Cron (12:00 y 12:02 UTC = 7:00 AM CST)

## Módulos

| Módulo | Función | Archivo |
|--------|---------|---------|
| **Analyst** | Lee métricas de Instagram, genera brief con recomendaciones | `src/modules/analyst.ts` |
| **Creator** | Genera contenido (caption, hashtags, imagen) con Claude API | `src/modules/creator.ts` |
| **Publisher** | Publica contenido aprobado en Instagram | `src/modules/publisher.ts` |

## Modo Simulado (Fase 1)

Sin API keys de Instagram/WhatsApp, MUSA funciona con datos mock:
- Métricas simuladas de una cuenta con ~100-500 seguidores
- Publicación simulada (solo cambia status en DB)
- WhatsApp logging sin envío real

## Setup

1. Clonar repo
2. `npm install`
3. Copiar `.env.local.example` a `.env.local` y llenar las variables
4. Ejecutar migración SQL en Supabase (`supabase/migration.sql`)
5. Crear bucket `agent-images` en Supabase Storage (público)
6. `npm run dev`

## API Routes

| Ruta | Método | Descripción |
|------|--------|-------------|
| `/api/cron/analyze` | POST/GET | Ejecuta Analyst |
| `/api/cron/create` | POST/GET | Ejecuta Creator |
| `/api/publish` | POST | Publica contenido aprobado |
| `/api/approve` | POST | Aprobar/rechazar/regenerar contenido |
| `/api/webhook/whatsapp` | GET/POST | Webhook de WhatsApp (placeholder) |

## Adaptar a otro proyecto

Para usar MUSA con otra marca/cuenta:

1. **`src/lib/constants.ts`** — Cambiar nombre, colores, pilares, hashtags
2. **`src/lib/prompts/content-creator.ts`** — Ajustar system prompt de Claude
3. **`src/lib/image-generator.ts`** — Modificar templates SVG si la estética cambia
4. Variables de entorno con las API keys del nuevo proyecto

## Dashboard

Accesible en `/` con contraseña (`NEXT_PUBLIC_DASHBOARD_PASSWORD`).

Secciones:
- **Pendiente**: Preview + botones Aprobar/Rechazar/Regenerar
- **Publicado**: Historial de contenido publicado
- **Métricas**: Gráfica de reach últimos 7 días
- **Settings**: Toggles de autonomía y configuración
- **Generar Ahora**: Botón manual para testing
