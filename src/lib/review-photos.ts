import { compressImage as compress } from "@/lib/images";

// Fotos de las reseñas públicas: bucket de Supabase Storage (ver migración 20261209000000_resenas_formulario.sql)
export const REVIEW_PHOTOS_BUCKET = "review-photos";
export const REVIEW_PHOTOS_FOLDER = "pending";
export const REVIEW_MAX_PHOTOS = 8;

// Las fotos de los clientes se reducen un poco más que las del panel (máx. 1600 px)
export const compressImage = (file: File) => compress(file, 1600, 0.82);
