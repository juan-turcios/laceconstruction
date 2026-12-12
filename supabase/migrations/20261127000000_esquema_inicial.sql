-- =====================================================================
-- Lace Construction - esquema inicial del CMS
-- Textos del sitio en Supabase; imágenes locales (por ahora) en /public/images
-- =====================================================================

-- ---------- Utilidad: updated_at automático ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Administradores ----------
-- Usuarios de Supabase Auth que pueden editar el contenido.
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

-- ---------- Configuración global (logo, teléfono, redes, menú, footer...) ----------
create table public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------- Páginas ----------
create table public.pages (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,          -- 'inicio', 'nosotros', 'servicios'...
  title           text not null,
  seo_title       text,
  seo_description text,
  published       boolean not null default true,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

-- ---------- Secciones de cada página ----------
-- section_key identifica el bloque ('hero', 'servicios', 'testimonios'...)
-- content guarda sus textos como JSON (titulo, subtitulo, items, botones, imagen...).
create table public.page_sections (
  id          uuid primary key default gen_random_uuid(),
  page_id     uuid not null references public.pages (id) on delete cascade,
  section_key text not null,
  sort_order  integer not null default 0,
  content     jsonb not null default '{}'::jsonb,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (page_id, section_key)
);

create index page_sections_page_id_idx on public.page_sections (page_id, sort_order);

create trigger page_sections_updated_at
  before update on public.page_sections
  for each row execute function public.set_updated_at();

-- ---------- Mensajes del formulario de contacto ----------
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  phone      text check (char_length(phone) <= 50),
  subject    text check (char_length(subject) <= 300),
  message    text not null check (char_length(message) between 1 and 5000),
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- Permisos (explícitos, no dependen de la opción "Grant API access automatically")
-- =====================================================================
grant usage on schema public to anon, authenticated;

grant select on public.site_settings, public.pages, public.page_sections to anon, authenticated;
grant insert, update, delete on public.site_settings, public.pages, public.page_sections to authenticated;

grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.admins           enable row level security;
alter table public.site_settings    enable row level security;
alter table public.pages            enable row level security;
alter table public.page_sections    enable row level security;
alter table public.contact_messages enable row level security;

-- admins: cada admin puede ver su propia fila (para saber si es admin)
create policy "admins: ver propia fila"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- site_settings: lectura pública, escritura solo admins
create policy "site_settings: lectura pública"
  on public.site_settings for select to anon, authenticated
  using (true);
create policy "site_settings: admins escriben"
  on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- pages: el público ve solo publicadas; admins ven y editan todo
create policy "pages: lectura pública de publicadas"
  on public.pages for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "pages: admins escriben"
  on public.pages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- page_sections: igual que pages
create policy "page_sections: lectura pública de publicadas"
  on public.page_sections for select to anon, authenticated
  using (
    (select public.is_admin())
    or (
      published
      and exists (select 1 from public.pages p where p.id = page_id and p.published)
    )
  );
create policy "page_sections: admins escriben"
  on public.page_sections for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- contact_messages: cualquiera puede enviar; solo admins leen/gestionan
create policy "contact_messages: cualquiera envía"
  on public.contact_messages for insert to anon, authenticated
  with check (true);
create policy "contact_messages: admins leen"
  on public.contact_messages for select to authenticated
  using ((select public.is_admin()));
create policy "contact_messages: admins actualizan"
  on public.contact_messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "contact_messages: admins borran"
  on public.contact_messages for delete to authenticated
  using ((select public.is_admin()));
