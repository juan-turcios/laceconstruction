-- Reestructuración de servicios: las 39 páginas de WordPress (Additions / Residential / Commercial)
-- se juntan en 17 servicios agrupados por oficio. Las URLs antiguas redirigen a las nuevas (next.config.ts).
--
-- Después de esta migración, ejecutar supabase/seed.sql para cargar los 17 servicios nuevos.

-- 1) Quitar los servicios antiguos (solo tenían nombre, orden y visibilidad; el contenido nuevo viene del seed)
delete from public.services;

-- 2) Nuevos grupos
alter table public.services drop constraint if exists services_category_check;
alter table public.services
  add constraint services_category_check check (category in ('remodeling', 'systems', 'interior', 'exterior'));

-- 3) Resumen de la tarjeta y a quién va dirigido (casas, negocios o ambos)
alter table public.services add column if not exists summary text;
alter table public.services
  add column if not exists audiences text[] not null default '{residential}'
  check (audiences <@ array['residential', 'commercial']::text[] and cardinality(audiences) > 0);

-- "content" (jsonb) guarda las secciones editadas en el panel: seo, hero, intro, offerings, photos
comment on column public.services.content is 'Secciones de la página /services/<slug>/ editadas en el panel (se unen con src/content/services.json)';
