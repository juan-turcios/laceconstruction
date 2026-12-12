"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FaSearch, FaTimes } from "react-icons/fa";

// Buscador a pantalla completa (como el "full screen search" de Elementor)
export default function SearchButton({ placeholder }: { placeholder: string }) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="flex size-[31px] items-center justify-center rounded-[3px] bg-[#69727d] text-white transition hover:bg-primary"
      >
        <FaSearch className="text-[13px]" />
      </button>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-6" onClick={() => setOpen(false)}>
          <button type="button" aria-label="Close" className="absolute right-6 top-6 text-3xl text-white" onClick={() => setOpen(false)}>
            <FaTimes />
          </button>
          <form
            role="search"
            className="w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const q = inputRef.current?.value.trim();
              if (q) router.push(`/search/?q=${encodeURIComponent(q)}`);
              setOpen(false);
            }}
          >
            <input
              ref={inputRef}
              type="search"
              placeholder={placeholder}
              className="w-full border-b border-white/60 bg-transparent py-4 font-inter text-4xl text-white placeholder:text-white/60 focus:outline-none"
            />
          </form>
        </div>
      )}
    </>
  );
}
