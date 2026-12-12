"use client";

import { useEffect } from "react";

// Elementos que aparecen al hacer scroll sin necesidad de marcarlos: títulos y etiquetas de cada sección
const AUTO_SELECTOR = "main h2, main .eyebrow";
// Lo que ya tiene su propia animación de entrada (portadas) no se toca
const SKIP_INSIDE = "[data-hero]";
// Pausa entre elementos que entran a la vez (tarjetas de una misma fila) y tope para que la cascada no se alargue
const STAGGER_MS = 80;
const STAGGER_MAX = 6;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

type Kind = "up" | "clip";

/**
 * Aparición al hacer scroll para todo el sitio público. Se marca en el HTML con:
 * - data-reveal="up"      → sube y se enfoca (también todos los h2 y eyebrows de <main>)
 * - data-reveal="clip"    → la foto se descubre de abajo hacia arriba, como una obra que se levanta
 * - data-reveal="stagger" → cada hijo sube en cascada
 *
 * Usa la Web Animations API, así que no cambia ningún atributo del HTML (React no se queja al hidratar).
 * Lo que ya está en pantalla al cargar se queda quieto; sin JavaScript, todo se ve normal.
 */
export default function RevealObserver() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pending = new Map<Element, Animation[]>();
    const seen = new WeakSet<Element>();

    // Crea la animación en pausa en su primer cuadro: el elemento queda oculto hasta que entra en pantalla
    const prepare = (el: Element, kind: Kind): Animation[] => {
      const timing: KeyframeAnimationOptions = { duration: reduced ? 400 : kind === "clip" ? 1100 : 800, easing: reduced ? "ease" : EASE, fill: "backwards" };
      if (reduced) return [el.animate([{ opacity: 0 }, { opacity: 1 }], timing)];
      if (kind === "clip") {
        const list = [el.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], timing)];
        const img = el.querySelector("img");
        if (img) list.push(img.animate([{ scale: "1.08" }, { scale: "1" }], { ...timing, duration: 1400 }));
        return list;
      }
      return [
        el.animate(
          [
            { opacity: 0, translate: "0 28px", filter: "blur(6px)" },
            { opacity: 1, translate: "0 0", filter: "blur(0)" },
          ],
          timing,
        ),
      ];
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target)
          .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
        entering.forEach((el, i) => {
          const delay = Math.min(i, STAGGER_MAX) * STAGGER_MS;
          pending.get(el)?.forEach((a) => {
            a.effect?.updateTiming({ delay });
            a.play();
          });
          pending.delete(el);
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const inViewport = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight;
    };

    const track = (el: Element, kind: Kind, initial: boolean) => {
      if (seen.has(el) || el.closest(SKIP_INSIDE) || !el.getClientRects().length) return;
      seen.add(el);
      if (initial && inViewport(el)) return;
      const anims = prepare(el, kind);
      anims.forEach((a) => a.pause());
      pending.set(el, anims);
      io.observe(el);
    };

    const scan = (scope: ParentNode, initial: boolean) => {
      scope.querySelectorAll(AUTO_SELECTOR).forEach((el) => {
        if (!el.hasAttribute("data-reveal")) track(el, "up", initial);
      });
      scope.querySelectorAll("[data-reveal]").forEach((el) => {
        const kind = el.getAttribute("data-reveal");
        if (kind === "stagger") Array.from(el.children).forEach((child) => track(child, "up", initial));
        else track(el, kind === "clip" ? "clip" : "up", initial);
      });
    };

    scan(document, true);

    // Páginas nuevas al navegar, filtros que cambian la lista, contenido que llega después
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          // Tarjeta nueva dentro de una lista en cascada (por ejemplo, al cambiar un filtro)
          if (n.parentElement?.getAttribute("data-reveal") === "stagger") track(n, "up", false);
          scan(n.parentElement ?? n, false);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      pending.forEach((anims) => anims.forEach((a) => a.cancel()));
    };
  }, []);

  return null;
}
