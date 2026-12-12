"use client";

import { useActionState, useEffect, useRef, useState, startTransition, type FormEvent } from "react";
import Link from "next/link";
import { FaArrowLeft, FaCamera, FaCheckCircle, FaEnvelope, FaFacebookF, FaLink, FaStar, FaTimes } from "react-icons/fa";
import type { ReviewPageContent } from "@/lib/content";
import type { FormState } from "@/lib/forms";
import { submitReview } from "@/app/review-actions";
import { createClient } from "@/lib/supabase/client";
import { REVIEW_MAX_PHOTOS, REVIEW_PHOTOS_BUCKET, REVIEW_PHOTOS_FOLDER, compressImage } from "@/lib/review-photos";
import { buttonClass, chipClass, outlineButtonClass } from "@/components/ui/Button";
import { invalidCls, useFieldValidation } from "@/components/forms/useFieldValidation";
import { REVIEW_BODY_RULE, REVIEW_INFO_SCHEMA, validateField, type FormMessages } from "@/lib/validation";

type Data = ReviewPageContent["form"];
type Photo = { file: File; preview: string };

const inputCls =
  "h-[48px] w-full rounded-[8px] border border-border bg-white px-4 font-vietnam text-[15px] text-text placeholder:text-[#9aa0a6] transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 " + invalidCls;
const primaryBtn = buttonClass("primary");

// Sube las fotos (ya reducidas) a Supabase Storage y devuelve sus URLs públicas
async function uploadPhotos(photos: Photo[]) {
  if (!photos.length) return [];
  const supabase = createClient();
  return Promise.all(
    photos.map(async ({ file }) => {
      const blob = await compressImage(file);
      const path = `${REVIEW_PHOTOS_FOLDER}/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage.from(REVIEW_PHOTOS_BUCKET).upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      return supabase.storage.from(REVIEW_PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl;
    })
  );
}

function StarRating({ value, onChange, labels }: { value: number; onChange: (v: number) => void; labels: string[] }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex flex-col items-center">
      <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} — ${labels[n - 1]}`}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="p-1 transition hover:scale-110"
          >
            <FaStar className={`text-[40px] md:text-[46px] ${n <= shown ? "text-star" : "text-[#d9dde4]"}`} aria-hidden />
          </button>
        ))}
      </div>
      <p className="mt-2 h-6 font-vietnam text-[15px] font-semibold text-heading">{shown ? labels[shown - 1] : ""}</p>
    </div>
  );
}

function ThankYou({ data }: { data: Data }) {
  const [copied, setCopied] = useState(false);
  const site = typeof window === "undefined" ? "" : window.location.origin;
  const shareBtn = outlineButtonClass;
  return (
    <div className="flex flex-col items-center text-center" role="status">
      <FaCheckCircle className="text-[60px] text-accent" aria-hidden />
      <h2 className="mt-5 max-w-[560px] font-inter text-[26px] font-semibold leading-[1.3] text-heading md:text-[30px]">{data.thankYouTitle}</h2>
      <p className="mt-3 max-w-[560px] font-vietnam text-base font-light leading-[1.7] text-text">{data.thankYouText}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className={shareBtn}
          onClick={async () => {
            await navigator.clipboard.writeText(site);
            setCopied(true);
          }}
        >
          <FaLink aria-hidden /> {copied ? data.copiedLabel : data.copyLabel}
        </button>
        <a className={shareBtn} href={`mailto:?subject=${encodeURIComponent("LACE Construction")}&body=${encodeURIComponent(site)}`}>
          <FaEnvelope aria-hidden /> {data.emailShareLabel}
        </a>
        <a className={shareBtn} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(site)}`} target="_blank" rel="noopener noreferrer">
          <FaFacebookF aria-hidden /> {data.facebookLabel}
        </a>
      </div>
      <Link href="/" className={`${primaryBtn} mt-8`}>
        {data.finishLabel}
      </Link>
    </div>
  );
}

export default function ReviewForm({ data, messages }: { data: Data; messages: FormMessages }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitReview, { status: "idle" });
  const [step, setStep] = useState<"review" | "info">("review");
  const [rating, setRating] = useState(0);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [problem, setProblem] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const v = useFieldValidation(REVIEW_INFO_SCHEMA, messages, state.fields);

  // Libera las vistas previas de las fotos al salir de la página
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  const busy = pending || uploading;

  function toggleHighlight(h: string) {
    setHighlights((cur) => (cur.includes(h) ? cur.filter((x) => x !== h) : cur.length < 3 ? [...cur, h] : cur));
  }

  function addPhotos(files: FileList | null) {
    if (!files) return;
    const room = REVIEW_MAX_PHOTOS - photos.length;
    const added = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, room)
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setPhotos((cur) => [...cur, ...added]);
    if (fileInput.current) fileInput.current.value = "";
  }

  function removePhoto(i: number) {
    setPhotos((cur) => {
      URL.revokeObjectURL(cur[i].preview);
      return cur.filter((_, j) => j !== i);
    });
  }

  function goToInfo(e: FormEvent) {
    e.preventDefault();
    if (!rating) return setProblem(data.missingRating);
    if (!body.trim()) return setProblem(data.missingBody);
    const bodyError = validateField(REVIEW_BODY_RULE, body, messages);
    if (bodyError) return setProblem(bodyError);
    setProblem("");
    setStep("info");
    card.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!v.validateForm(e.currentTarget)) return;
    const fd = new FormData(e.currentTarget);
    fd.set("rating", String(rating));
    fd.set("body", body);
    highlights.forEach((h) => fd.append("highlights", h));
    setProblem("");
    startTransition(async () => {
      try {
        setUploading(true);
        const urls = await uploadPhotos(photos);
        urls.forEach((u) => fd.append("photos", u));
      } catch (err) {
        console.error("review photos", err);
        setUploading(false);
        setProblem(data.errorMessage);
        return;
      }
      setUploading(false);
      // Después de un await hay que volver a marcar la acción como transición
      startTransition(() => formAction(fd));
    });
  }

  return (
    <div ref={card} className="scroll-mt-28 rounded-[10px] bg-white p-6 shadow-card md:p-12">
      {state.status === "success" ? (
        <ThankYou data={data} />
      ) : step === "review" ? (
        <form onSubmit={goToInfo} noValidate>
          <p className="eyebrow text-[13px]">{data.eyebrow}</p>
          <h2 className="mx-auto mt-4 max-w-[640px] text-center font-inter text-[24px] font-semibold leading-[1.35] text-heading md:text-[30px]">
            {data.ratingTitle}
          </h2>
          <div className="mt-6">
            <StarRating value={rating} onChange={setRating} labels={data.ratingLabels} />
          </div>

          <div className="mt-8 border-t border-border pt-8 text-center">
            <h3 className="font-inter text-[19px] font-semibold text-heading">{data.highlightsTitle}</h3>
            <p className="mt-1 font-vietnam text-[14px] text-[#6b7280]">{data.highlightsHint}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {data.highlights.map((h) => {
                const on = highlights.includes(h);
                const full = !on && highlights.length >= 3;
                return (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={on}
                    disabled={full}
                    onClick={() => toggleHighlight(h)}
                    className={`${chipClass(on)} disabled:opacity-40`}
                  >
                    {h}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="mt-8 block">
            <span className="sr-only">{data.bodyPlaceholder}</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              maxLength={5000}
              placeholder={data.bodyPlaceholder}
              className={`${inputCls} h-auto py-3`}
            />
          </label>

          <div className="mt-6">
            <p className="font-vietnam text-[15px] font-medium text-heading">{data.photosLabel}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {photos.map((p, i) => (
                <div key={p.preview} className="relative size-[84px] overflow-hidden rounded-[8px] shadow-card">
                  {/* Vista previa local (blob:), por eso no se usa next/image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.preview} alt="" className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label="Remove photo"
                    className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-black/60 text-[11px] text-white hover:bg-black/80"
                  >
                    <FaTimes aria-hidden />
                  </button>
                </div>
              ))}
              {photos.length < REVIEW_MAX_PHOTOS && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="flex size-[84px] flex-col items-center justify-center gap-1 rounded-[8px] border-2 border-dashed border-border font-vietnam text-[12px] text-[#6b7280] transition hover:border-primary hover:text-primary"
                >
                  <FaCamera className="text-[20px]" aria-hidden />
                  {data.photosButton}
                </button>
              )}
            </div>
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => addPhotos(e.target.files)} />
          </div>

          {problem && (
            <p className="mt-5 font-vietnam text-sm text-red-600" role="alert">
              {problem}
            </p>
          )}
          <div className="mt-8 flex flex-col items-center gap-3">
            <button type="submit" className={primaryBtn}>
              {data.continueLabel}
            </button>
            <p className="font-vietnam text-[13px] text-[#6b7280]">
              {data.termsText}{" "}
              <Link href="/privacy-policy/" className="text-primary underline">
                {data.privacyLabel}
              </Link>
              .
            </p>
          </div>
        </form>
      ) : (
        <form onSubmit={send} noValidate className="mx-auto max-w-[520px]">
          <button type="button" onClick={() => setStep("review")} className="inline-flex items-center gap-2 font-vietnam text-[14px] text-primary hover:underline">
            <FaArrowLeft aria-hidden /> {data.backLabel}
          </button>
          <h2 className="mt-4 text-center font-inter text-[26px] font-semibold text-heading">{data.infoTitle}</h2>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="sr-only">{data.firstName}</span>
              <input {...v.field("firstName")} autoComplete="given-name" placeholder={`${data.firstName} *`} className={inputCls} />
              {v.errorFor("firstName")}
            </label>
            <label>
              <span className="sr-only">{data.lastName}</span>
              <input {...v.field("lastName")} autoComplete="family-name" placeholder={data.lastName} className={inputCls} />
              {v.errorFor("lastName")}
            </label>
            <label className="sm:col-span-2">
              <span className="sr-only">{data.email}</span>
              <input {...v.field("email")} type="email" autoComplete="email" placeholder={`${data.email} *`} className={inputCls} />
              {v.errorFor("email")}
            </label>
          </div>
          <p className="mt-3 font-vietnam text-[13px] text-[#6b7280]">{data.privacyNote}</p>
          {(problem || state.status === "error") && (
            <p className="mt-4 font-vietnam text-sm text-red-600" role="alert">
              {problem || state.message || data.errorMessage}
            </p>
          )}
          <div className="mt-7 text-center">
            <button type="submit" disabled={busy} className={`${primaryBtn} w-full sm:w-auto`}>
              {busy ? data.sendingLabel : data.submitLabel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
