"use client";

import Image from "next/image";
import { useActionState, useRef, useState, type DragEvent } from "react";
import { FaArrowLeft, FaArrowRight, FaCloudUploadAlt, FaStar, FaTrash } from "react-icons/fa";
import { ui } from "@/components/admin/ui";
import { IMAGE_ACCEPT as ACCEPT, uploadSiteImage } from "@/lib/admin/upload";
import { deleteGalleryProject, saveGalleryProjectFull } from "@/app/admin/gallery-actions";

export type EditableProject = {
  id: string;
  title: string;
  cover_image: string;
  images: string[];
  categories: string[];
  sort_order: number;
  published: boolean;
  show_on_home: boolean;
};

const CATEGORIES = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "additions", label: "Additions" },
];
const MAX_PHOTOS = 100;

export default function GalleryProjectEditor({ project }: { project: EditableProject }) {
  const [title, setTitle] = useState(project.title);
  const [categories, setCategories] = useState(project.categories);
  const [published, setPublished] = useState(project.published);
  const [showOnHome, setShowOnHome] = useState(project.show_on_home);
  const [sortOrder, setSortOrder] = useState(project.sort_order);
  const [cover, setCover] = useState(project.cover_image);
  const [images, setImages] = useState(project.images);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [dirty, setDirty] = useState(false);
  const photosInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);

  const [state, formAction, saving] = useActionState(async (prev: Parameters<typeof saveGalleryProjectFull>[0], fd: FormData) => {
    const result = await saveGalleryProjectFull(prev, fd);
    if (result.ok) setDirty(false);
    return result;
  }, { ok: false, message: "" });

  const change = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setDirty(true);
  };

  async function addPhotos(files: FileList | File[]) {
    const list = [...files].filter((f) => ACCEPT.split(",").includes(f.type));
    if (!list.length) return setUploadError("Solo se aceptan fotos JPG, PNG o WebP.");
    const room = MAX_PHOTOS - images.length;
    if (room <= 0) return setUploadError(`Máximo ${MAX_PHOTOS} fotos por proyecto.`);
    setUploadError(list.length > room ? `Solo se subirán ${room} fotos (máximo ${MAX_PHOTOS}).` : "");
    setUploading((n) => n + Math.min(list.length, room));
    for (const file of list.slice(0, room)) {
      try {
        const url = await uploadSiteImage(file, "gallery");
        setImages((prev) => [...prev, url]);
        setCover((c) => c || url);
        setDirty(true);
      } catch (e) {
        setUploadError(`No se pudo subir “${file.name}”: ${(e as Error).message}`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function replaceCover(file: File) {
    setUploading((n) => n + 1);
    setUploadError("");
    try {
      setCover(await uploadSiteImage(file, "gallery"));
      setDirty(true);
    } catch (e) {
      setUploadError(`No se pudo subir la portada: ${(e as Error).message}`);
    } finally {
      setUploading((n) => n - 1);
    }
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    change(setImages)(next);
  }

  function remove(index: number) {
    const url = images[index];
    const next = images.filter((_, i) => i !== index);
    setImages(next);
    if (cover === url) setCover(next[0] ?? "");
    setDirty(true);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addPhotos(e.dataTransfer.files);
  }

  const payload = JSON.stringify({
    title,
    categories,
    published,
    show_on_home: showOnHome,
    sort_order: sortOrder,
    cover_image: cover,
    images,
  });

  return (
    <div className="space-y-5">
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="id" value={project.id} />
        <input type="hidden" name="project" value={payload} />

        {/* Datos del proyecto */}
        <section className={ui.card}>
          <h3 className="mb-4 font-inter text-base font-semibold text-heading">Datos del proyecto</h3>
          <div className="grid gap-5 md:grid-cols-[1fr_160px]">
            <label className="block">
              <span className={ui.label}>Título</span>
              <input className={ui.input} value={title} maxLength={200} required onChange={(e) => change(setTitle)(e.target.value)} />
            </label>
            <label className="block">
              <span className={ui.label}>Orden</span>
              <input type="number" className={ui.input} value={sortOrder} onChange={(e) => change(setSortOrder)(Number(e.target.value))} />
              <span className={ui.hint}>Los números menores salen primero.</span>
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className={ui.label}>Filtros de la galería</legend>
            <div className="flex flex-wrap gap-4">
              {CATEGORIES.map((c) => (
                <label key={c.value} className="inline-flex items-center gap-2 text-sm text-[#374151]">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={categories.includes(c.value)}
                    onChange={(e) => change(setCategories)(e.target.checked ? [...categories, c.value] : categories.filter((v) => v !== c.value))}
                  />
                  {c.label}
                </label>
              ))}
            </div>
            <span className={ui.hint}>El proyecto aparece cuando el visitante elige cualquiera de estos filtros.</span>
          </fieldset>

          <div className="mt-5 flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-[#374151]">
              <input type="checkbox" className="size-4 accent-primary" checked={published} onChange={(e) => change(setPublished)(e.target.checked)} />
              Visible en la web
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#374151]">
              <input type="checkbox" className="size-4 accent-primary" checked={showOnHome} onChange={(e) => change(setShowOnHome)(e.target.checked)} />
              Mostrar también en el Home
            </label>
          </div>
        </section>

        {/* Portada */}
        <section className={ui.card}>
          <h3 className="mb-1 font-inter text-base font-semibold text-heading">Portada</h3>
          <p className="mb-4 text-[13px] text-[#6b7280]">La foto que se ve en la tarjeta del proyecto. Puedes subir una o elegir una de las fotos de abajo con la estrella.</p>
          <div className="flex flex-wrap items-end gap-4">
            <div className="relative h-40 w-64 overflow-hidden rounded-lg bg-[#eef1f6]">
              {cover ? (
                <Image src={cover} alt="Portada" fill sizes="256px" className="object-cover" />
              ) : (
                <span className="flex h-full items-center justify-center text-sm text-[#6b7280]">Sin portada</span>
              )}
            </div>
            <button type="button" className={ui.btnGhost} disabled={uploading > 0} onClick={() => coverInput.current?.click()}>
              <FaCloudUploadAlt aria-hidden /> Subir otra portada
            </button>
            <input
              ref={coverInput}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) replaceCover(file);
                e.target.value = "";
              }}
            />
          </div>
        </section>

        {/* Fotos */}
        <section className={ui.card}>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h3 className="mr-auto font-inter text-base font-semibold text-heading">
              Fotos <span className="text-sm font-normal text-[#6b7280]">({images.length})</span>
            </h3>
            <button type="button" className={ui.btnGhost} disabled={uploading > 0} onClick={() => photosInput.current?.click()}>
              <FaCloudUploadAlt aria-hidden /> Subir fotos
            </button>
            <input
              ref={photosInput}
              type="file"
              accept={ACCEPT}
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files?.length) addPhotos(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`rounded-lg border-2 border-dashed p-3 transition ${dragging ? "border-primary bg-primary/5" : "border-[#dfe3ea]"}`}
          >
            {images.length ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {images.map((url, i) => (
                  <li key={url} className={`overflow-hidden rounded-lg border bg-white ${cover === url ? "border-primary ring-2 ring-primary/30" : "border-[#e3e7ee]"}`}>
                    <div className="relative aspect-[4/3] bg-[#eef1f6]">
                      <Image src={url} alt={`Foto ${i + 1}`} fill sizes="240px" className="object-cover" />
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{i + 1}</span>
                      {cover === url && <span className="absolute right-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-xs text-white">Portada</span>}
                    </div>
                    <div className="flex items-center gap-1 p-1.5">
                      <button type="button" title="Mover a la izquierda" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 text-[#4b5563] hover:bg-[#f1f3f7] disabled:opacity-30">
                        <FaArrowLeft aria-hidden />
                      </button>
                      <button type="button" title="Mover a la derecha" aria-label="Mover a la derecha" disabled={i === images.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 text-[#4b5563] hover:bg-[#f1f3f7] disabled:opacity-30">
                        <FaArrowRight aria-hidden />
                      </button>
                      <button type="button" title="Usar como portada" aria-label="Usar como portada" disabled={cover === url} onClick={() => change(setCover)(url)} className="rounded p-1.5 text-amber-500 hover:bg-amber-50 disabled:opacity-30">
                        <FaStar aria-hidden />
                      </button>
                      <button type="button" title="Quitar foto" aria-label="Quitar foto" onClick={() => remove(i)} className="ml-auto rounded p-1.5 text-red-600 hover:bg-red-50">
                        <FaTrash aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-10 text-center text-sm text-[#6b7280]">Arrastra fotos aquí o pulsa “Subir fotos”.</p>
            )}
            {images.length > 0 && <p className="mt-3 text-center text-xs text-[#6b7280]">También puedes arrastrar más fotos aquí.</p>}
          </div>
          {uploading > 0 && <p className="mt-3 text-sm text-primary" role="status">Subiendo {uploading} foto(s)...</p>}
          {uploadError && <p className="mt-3 text-sm text-red-600" role="alert">{uploadError}</p>}
          <p className={ui.hint}>Las fotos se reducen automáticamente antes de subirse. Los cambios no se publican hasta que pulses Guardar cambios.</p>
        </section>

        <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-xl border border-[#e3e7ee] bg-white/95 px-4 py-3 shadow-md backdrop-blur">
          <button type="submit" disabled={saving || uploading > 0} className={ui.btn}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
          {dirty && !saving && <span className="text-sm text-amber-700">Hay cambios sin guardar.</span>}
          {state.message && !saving && (!dirty || !state.ok) && (
            <span className={`text-sm ${state.ok ? "text-accent" : "text-red-600"}`} role="status">
              {state.message}
            </span>
          )}
        </div>
      </form>

      {/* Borrar proyecto */}
      <form
        action={deleteGalleryProject}
        onSubmit={(e) => {
          if (!confirm("¿Borrar este proyecto y sus fotos subidas? No se puede deshacer.")) e.preventDefault();
        }}
        className={`${ui.card} flex flex-wrap items-center gap-3`}
      >
        <input type="hidden" name="id" value={project.id} />
        <p className="mr-auto text-sm text-[#4b5563]">Borrar el proyecto lo quita de la web y elimina las fotos que se subieron desde el panel.</p>
        <button type="submit" className={ui.btnDanger}>
          <FaTrash aria-hidden /> Borrar proyecto
        </button>
      </form>
    </div>
  );
}
