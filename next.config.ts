import type { NextConfig } from "next";
import services from "./src/content/services.json";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Mismas URLs que WordPress (terminan en "/") para no perder posicionamiento SEO
  trailingSlash: true,
  images: {
    qualities: [75, 90],
    // Imágenes en Supabase Storage: fotos de reseñas de clientes y fotos que se suben desde el panel
    remotePatterns: process.env.NEXT_PUBLIC_SUPABASE_URL
      ? ["review-photos", "site-images"].map((bucket) => new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/**`))
      : [],
  },
  async redirects() {
    // Las 39 páginas de servicio de WordPress se juntaron en 17 (/services/<slug>/).
    // Redirección permanente (308) de cada URL antigua a su nueva página para conservar el SEO.
    const legacyServices = services.flatMap((service) =>
      service.legacySlugs.map((old) => ({
        source: `/${old}/`,
        destination: `/services/${service.slug}/`,
        permanent: true,
      }))
    );
    return [
      ...legacyServices,
      // Páginas duplicadas o vacías del WordPress original
      { source: "/services-2/", destination: "/services/", permanent: true },
      { source: "/kitchen-remodeling/", destination: "/services/kitchen-remodeling/", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
