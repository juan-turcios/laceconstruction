// Utilidades de imágenes subidas a Supabase Storage (sin dependencias de servidor: sirven en el navegador y en el servidor)

export const SITE_IMAGES_BUCKET = "site-images"; // fotos que suben los administradores (galería)

// Dirección pública de un bucket: https://<proyecto>.supabase.co/storage/v1/object/public/<bucket>/
export function bucketPrefix(bucket: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;
}

// Ruta dentro del bucket a partir de la URL pública (null si la imagen no está en ese bucket)
export function bucketPath(url: string, bucket: string) {
  const prefix = bucketPrefix(bucket);
  return url.startsWith(prefix) ? decodeURIComponent(url.slice(prefix.length)) : null;
}

// Imagen válida para la web: archivo local (/images/...) o subida a nuestros buckets
export function isAllowedImage(url: string, buckets: string[] = [SITE_IMAGES_BUCKET]) {
  return /^\/images\/[\w./-]+$/.test(url) || buckets.some((b) => bucketPath(url, b) !== null);
}

// Reduce la foto en el navegador antes de subirla (lado mayor máx. 2000 px, JPEG) para que la web cargue rápido
export async function compressImage(file: File, maxSize = 2000, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo procesar la imagen"))), "image/jpeg", quality)
  );
}
