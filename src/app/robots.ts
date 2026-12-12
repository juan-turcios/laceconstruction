import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Los buscadores pueden recorrer todo el sitio menos el panel de administración
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
