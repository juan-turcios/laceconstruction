-- Formulario público de reseñas (/review-services/):
-- lo que más le gustó al cliente, datos privados del cliente y fotos en Supabase Storage.

-- ---------- Nuevas columnas ----------
alter table public.reviews add column if not exists highlights text[] not null default '{}';  -- ej. {'Work Quality','Value'}
alter table public.reviews add column if not exists reviewer_email text check (char_length(reviewer_email) <= 320);
alter table public.reviews add column if not exists reviewer_last_name text check (char_length(reviewer_last_name) <= 100);

alter table public.reviews drop constraint if exists reviews_highlights_max;
alter table public.reviews add constraint reviews_highlights_max check (cardinality(highlights) <= 3);
alter table public.reviews drop constraint if exists reviews_photos_max;
alter table public.reviews add constraint reviews_photos_max check (cardinality(photos) <= 8);

-- ---------- Privacidad ----------
-- El público solo puede leer las columnas que se muestran en la web (nunca el correo ni el apellido).
revoke select on public.reviews from anon;
grant select (id, source, author_name, review_date, rating, body, photos, highlights, approved, sort_order, created_at)
  on public.reviews to anon;

-- ---------- Fotos de las reseñas ----------
-- Bucket público (las fotos se ven en la web cuando la reseña se aprueba), máximo 5 MB por foto, solo imágenes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-photos', 'review-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Cualquiera puede subir fotos, solo dentro de la carpeta "pending/" del bucket (no puede leer la lista ni borrar)
drop policy if exists "review-photos: cualquiera sube a pending" on storage.objects;
create policy "review-photos: cualquiera sube a pending"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'review-photos' and (storage.foldername(name))[1] = 'pending');

-- Los administradores gestionan todas las fotos (ver, mover, borrar)
drop policy if exists "review-photos: admins gestionan" on storage.objects;
create policy "review-photos: admins gestionan"
  on storage.objects for all to authenticated
  using (bucket_id = 'review-photos' and (select public.is_admin()))
  with check (bucket_id = 'review-photos' and (select public.is_admin()));
