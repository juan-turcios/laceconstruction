# Análisis del sitio actual — laceconstructionllc.com

Fecha del análisis: 27/11/2026

## Tecnología actual
- WordPress + tema **Hello Elementor** + **Elementor Pro 4.0** (todo el diseño está hecho con Elementor).
- Plugins visibles: ElementsKit (tarjetas de imagen, cursor), Royal Elementor Addons (interruptor Residential/Commercial),
  Media Grid (galería con filtros y lightbox), Trustindex (reseñas de Thumbtack), "lace-review-plugin" (reseñas propias),
  Fluent Forms y formulario de Elementor (estimado gratis), Float Menu (botones flotantes), Complianz (cookies),
  Site Kit by Google (Analytics), Iframely (tarjeta de Thumbtack).

## Paleta de colores (Elementor global kit)
| Uso | Color |
|---|---|
| Primario (azul) | `#0C40C1` |
| Secundario (azul claro, botón "Contact Us Today") | `#008ACD` |
| Acento (verde botones) | `#00B709` |
| Azul oscuro (botón Send) | `#012875` |
| Texto | `#212121` |
| Títulos oscuros | `#222222` / `#191B1C` |
| Fondo gris claro | `#F3F5F9` |
| Gris texto footer | `#324A6D` |
| Fondo footer | `#F7F7F7` |
| Bordes | `#E5E5E5` |
| Estrellas reseñas | `#2EB67D` |
| Avatar reseñas | `#BFB452` |

## Tipografías (Google Fonts)
| Fuente | Uso |
|---|---|
| **Inter** 500/600 | Títulos (H1 56px, H2 40px), menú (16px/600), etiquetas |
| **Be Vietnam Pro** 300/400/600 | Texto de párrafos (16px/300), top bar, etiquetas "eyebrow" |
| **Hind** 400/500 | Botones Residential/Commercial, títulos de beneficios (29px), footer |
| **Titillium Web** 600 | Botones "Learn more", títulos de tarjetas de servicios (22px) |
| **Poppins** 300/400/600 | Copyright del footer, reseñas de Thumbtack |

## Estructura global
1. **Top bar** (36px, blanco): 2 correos, dirección, buscador, Facebook, Instagram.
2. **Header** (128px, blanco): "Call anytime" + teléfono · botón RESIDENTIAL (verde) · logo · botón COMMERCIAL (azul) · botón "Get a Free Remodeling Estimate".
3. **Menú** (44px, azul `#0C40C1`): Home, About, Services (mega menú: Additions / Residential / Commercial), Gallery, Licenses, Areas we serve (DC, Maryland, Virginia), Contact, Privacy Policy.
4. **Footer**: logo + texto, Quick Links, Get In Touch, redes; barra azul "© All Rights Reserved."
5. **Menú flotante** a la derecha: Email, Estimado, Llamar, WhatsApp.

## Home — secciones (en orden)
1. **Hero** con fondo de planos (opacidad 0.36): eyebrow, H1, 2 párrafos, subtítulo y 5 tarjetas (Additions, Basement, Kitchen, Bathroom, Work in progress).
2. **Experiencia**: "Building Quality and Trust for Over Two Decades" + 3 beneficios con check.
3. **CTA azul** con foto de fondo: "Your dream home starts here!..."
4. **More services**: interruptor Residential (17 servicios) / Commercial (18 servicios).
5. **CTA azul**: "Ready to start your home project?" + 2 botones.
6. **Galería**: buscador + filtros (All, Residential, Commercial, Additions) + 10 proyectos + "See all the gallery".
7. **Formulario de estimado**: First/Last Name, Phone, Email, Zip, mensaje, "How did you hear about us".
8. **Reseñas** (fondo foto + azul): carrusel de reseñas propias, carrusel de Thumbtack, tarjeta de Thumbtack, "Leave a Review".

## Páginas del sitio (todas a migrar, mismas URLs para no perder SEO)
- `/` Home
- `/about-lace-construction/` About (con ancla `/about/#Licenses`)
- `/services/` Services
- `/gallery/` Gallery
- `/contact/` Contact
- `/request-a-free-quote/` Estimado gratis
- `/review-services/` Dejar reseña
- `/areas-we-serve/` Áreas
- `/privacy-policy/` Política de privacidad
- **Additions (4)**: `/home-additions/`, `/home-additions-2/`, `/home-additions-2-2/`, `/bathroom-addition-lace-construction/`
- **Residential (17)**: fine interior carpentry, framing & structural, electricity, plumbing, drywall, plaster, painting,
  flooring, windows & doors, quartz & granite, ceramics, roofing & gutters, deck, patios/screened windows, porch, concrete, fences
- **Commercial (18)**: daycare, new offices & remodeling, new spaces, full kitchen, full bathroom, additions, carpentry,
  metal framing, drop ceiling, electricity, plumbing, drywall, plaster, paint, windows & doors, ceramics, quartz & granite,
  waterproof laminate flooring or carpet

## Detalles a decidir (errores del sitio actual)
- Los botones "Get a Free Remodeling Estimate" de los CTA azules llevan a **About**, no al formulario. En la réplica apuntan a `/request-a-free-quote/` (se puede cambiar desde Supabase).
- En "More services" las tarjetas Concrete y Fences se salen de la sección blanca y quedan sobre el azul. En la réplica quedan dentro.
- "Areas we serve" del menú apunta a `/gallery/`; en el footer apunta a `/areas-we-serve/`.
- Instagram no tiene enlace configurado.
