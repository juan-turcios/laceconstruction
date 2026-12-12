-- Imágenes que se suben desde el panel (por ahora: fotos y portadas de los proyectos de la galería).
-- Bucket público para que la web las muestre; solo los administradores pueden subir, cambiar o borrar.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site-images: admins gestionan" on storage.objects;
create policy "site-images: admins gestionan"
  on storage.objects for all to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()))
  with check (bucket_id = 'site-images' and (select public.is_admin()));
