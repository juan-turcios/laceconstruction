-- =====================================================================
-- Lace Construction - servicios, galería de proyectos y reseñas
-- =====================================================================

-- ---------- Servicios (menú, home y páginas de cada servicio) ----------
create table public.services (
  id          uuid primary key default gen_random_uuid(),
  category    text not null check (category in ('addition', 'residential', 'commercial')),
  title       text not null,
  slug        text not null unique,          -- URL sin barras: 'residential-electricity-lace-construction'
  image       text,                          -- ruta local: '/images/services/residential/electricity.jpg'
  content     jsonb not null default '{}'::jsonb, -- contenido de la página del servicio (más adelante)
  seo_title       text,
  seo_description text,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index services_category_idx on public.services (category, sort_order);

create trigger services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- ---------- Galería de proyectos ----------
create table public.gallery_projects (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  cover_image text not null,
  images      text[] not null default '{}',  -- fotos extra que se ven en el lightbox
  categories  text[] not null default '{}',  -- 'residential', 'commercial', 'additions'
  show_on_home boolean not null default true,
  sort_order  integer not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger gallery_projects_updated_at
  before update on public.gallery_projects
  for each row execute function public.set_updated_at();

-- ---------- Reseñas ----------
-- source 'lace' = reseñas propias (formulario /review-services/), 'thumbtack' = copiadas de Thumbtack
create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  source      text not null default 'lace' check (source in ('lace', 'thumbtack')),
  author_name text not null check (char_length(author_name) between 1 and 120),
  review_date date not null default current_date,
  rating      smallint not null default 5 check (rating between 1 and 5),
  body        text not null check (char_length(body) between 1 and 5000),
  photos      text[] not null default '{}',
  approved    boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create index reviews_source_idx on public.reviews (source, approved, review_date desc);

-- ---------- Formulario de estimado: campos extra ----------
alter table public.contact_messages
  add column if not exists first_name  text check (char_length(first_name) <= 100),
  add column if not exists last_name   text check (char_length(last_name) <= 100),
  add column if not exists zip_code    text check (char_length(zip_code) <= 20),
  add column if not exists heard_about text check (char_length(heard_about) <= 200),
  add column if not exists form        text not null default 'contact' check (form in ('contact', 'estimate')),
  add column if not exists source_page text check (char_length(source_page) <= 300);

-- =====================================================================
-- Permisos
-- =====================================================================
grant select on public.services, public.gallery_projects, public.reviews to anon, authenticated;
grant insert, update, delete on public.services, public.gallery_projects, public.reviews to authenticated;
grant insert on public.reviews to anon;

alter table public.services         enable row level security;
alter table public.gallery_projects enable row level security;
alter table public.reviews          enable row level security;

create policy "services: lectura pública de publicados"
  on public.services for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "services: admins escriben"
  on public.services for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "gallery_projects: lectura pública de publicados"
  on public.gallery_projects for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "gallery_projects: admins escriben"
  on public.gallery_projects for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Reseñas: el público solo ve las aprobadas y puede enviar nuevas (quedan pendientes)
create policy "reviews: lectura pública de aprobadas"
  on public.reviews for select to anon, authenticated
  using (approved or (select public.is_admin()));
create policy "reviews: cualquiera envía (pendiente de aprobación)"
  on public.reviews for insert to anon, authenticated
  with check (approved = false and source = 'lace' and sort_order = 0);
create policy "reviews: admins gestionan"
  on public.reviews for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
