"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { FaCloudUploadAlt, FaUndo } from "react-icons/fa";
import { IMAGE_ACCEPT, uploadSiteImage } from "@/lib/admin/upload";
import { ui } from "./ui";

type Props = {
  /** Imagen actual (modo controlado, p. ej. dentro de ContentEditor) */
  value?: string;
  onChange?: (url: string) => void;
  /** Modo formulario: la imagen viaja en un campo oculto con este nombre */
  name?: string;
  defaultValue?: string;
  label?: string;
  compact?: boolean;
};

// Vista previa de una imagen con botón para subir otra (se comprime antes de subirse)
export default function ImagePicker({ value, onChange, name, defaultValue = "", label = "Imagen", compact = false }: Props) {
  const [local, setLocal] = useState(defaultValue);
  const [original] = useState(value ?? defaultValue);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const current = value ?? local;

  const set = (url: string) => {
    setLocal(url);
    onChange?.(url);
  };

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      set(await uploadSiteImage(file, "pages"));
    } catch (e) {
      setError(`No se pudo subir: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={`flex items-center gap-4 rounded-lg border border-dashed border-[#cfd5df] bg-[#fafbfd] ${compact ? "p-2" : "p-3"}`}>
      {name && <input type="hidden" name={name} value={current} />}
      <div className={`relative shrink-0 overflow-hidden rounded-md bg-[#eef1f6] ${compact ? "h-12 w-16" : "h-20 w-32"}`}>
        {current && <Image src={current} alt="" fill sizes="128px" className="object-cover" />}
      </div>
      <div className="min-w-0">
        {!compact && <p className="mb-1.5 text-[13px] font-semibold text-[#374151]">{label}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={ui.btnGhost} disabled={uploading} onClick={() => input.current?.click()}>
            <FaCloudUploadAlt aria-hidden /> {uploading ? "Subiendo..." : compact ? "Cambiar" : "Cambiar imagen"}
          </button>
          {current !== original && !uploading && (
            <button type="button" className={ui.btnGhost} onClick={() => set(original)} title="Volver a la imagen anterior">
              <FaUndo aria-hidden /> {compact ? "" : "Deshacer"}
              {compact && <span className="sr-only">Deshacer</span>}
            </button>
          )}
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
        {!compact && !error && <p className="mt-1.5 text-xs text-[#6b7280]">JPG, PNG o WebP. Se reduce automáticamente antes de subirse.</p>}
      </div>
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
