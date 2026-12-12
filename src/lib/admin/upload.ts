// Subida de imágenes desde el panel (navegador -> Supabase Storage, permitido solo a administradores por RLS)
import { createClient } from "@/lib/supabase/client";
import { SITE_IMAGES_BUCKET, compressImage } from "@/lib/images";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

// Comprime la foto y la sube a site-images/<carpeta>/; devuelve su URL pública
export async function uploadSiteImage(file: File, folder: "gallery" | "pages") {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) throw new Error("solo se aceptan fotos JPG, PNG o WebP");
  const blob = await compressImage(file);
  const supabase = createClient();
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from(SITE_IMAGES_BUCKET).upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error(error.message);
  return supabase.storage.from(SITE_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl;
}
