"use client";

import { useState } from "react";
import Image from "next/image";
import { FaUser } from "react-icons/fa";
import type { HomeContent, Review } from "@/lib/content";
import Button from "@/components/ui/Button";
import Carousel from "./Carousel";

// "Leave a Review" es opcional: la página About no lo muestra
type ReviewsData = Omit<HomeContent["reviews"], "leaveReviewTitle" | "leaveReviewButton"> &
  Partial<Pick<HomeContent["reviews"], "leaveReviewTitle" | "leaveReviewButton">>;
type Props = { data: ReviewsData; reviews: Review[] };

// El sitio original muestra las reseñas propias como MM/DD/AAAA y las de Thumbtack como DD/MM/AAAA
function formatDate(iso: string, order: "mdy" | "dmy") {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return order === "mdy" ? `${m}/${d}/${y}` : `${d}/${m}/${y}`;
}

const AVATAR_COLORS = ["#c0679a", "#5fb3a0", "#c48c5a", "#7a8fd1", "#d07a6b", "#8fb85e", "#b07fc4", "#5d9fc9", "#c9a64d"];

function LaceReviewCard({ review, readMore, readLess }: { review: Review; readMore: string; readLess: string }) {
  const [open, setOpen] = useState(false);
  const short = review.body.length > 150;
  return (
    <article className="flex h-full flex-col items-center rounded-[8px] bg-white px-6 pb-[18px] pt-6 text-center font-vietnam">
      <div className="-mt-[58px] flex size-[78px] shrink-0 items-center justify-center rounded-full bg-avatar text-[30px] font-bold text-white">
        {review.author_name.charAt(0).toUpperCase()}
      </div>
      <h3 className="mt-[14px] text-[18px] font-bold text-dark">{review.author_name}</h3>
      <p className="text-[15px] text-[#8c8c8c]">{formatDate(review.review_date, "mdy")}</p>
      <p className="mt-1 text-[28px] leading-[28px] text-star" aria-label={`${review.rating} out of 5 stars`}>
        {"★".repeat(review.rating)}
      </p>
      <p className="mt-3 text-[16px] leading-[26px] text-[#333]">
        {open || !short ? review.body : `${review.body.slice(0, 145)}...`}
      </p>
      {review.photos.length > 0 && (
        <div className="mt-3 flex gap-1.5">
          {review.photos.map((src) => (
            <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="relative block size-[56px] overflow-hidden rounded">
              <Image src={src} alt="" fill sizes="56px" className="object-cover" />
            </a>
          ))}
        </div>
      )}
      {short && (
        <button type="button" onClick={() => setOpen(!open)} className="mt-[14px] rounded-[18px] bg-primary px-3 py-1 font-inter text-[15px] font-semibold text-white">
          {open ? readLess : readMore}
        </button>
      )}
    </article>
  );
}

function ThumbtackCard({ review, index, readMore, hide }: { review: Review; index: number; readMore: string; hide: string }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="flex h-full flex-col items-center rounded-[10px] bg-white px-4 pb-4 pt-0 text-center font-vietnam">
      <div className="relative -mt-[22px]">
        <span
          className="flex size-[44px] items-center justify-center overflow-hidden rounded-full text-white"
          style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}
        >
          <FaUser className="mt-2 text-[30px] text-white/90" aria-hidden />
        </span>
        <span className="absolute -bottom-0.5 -right-1 flex size-[18px] items-center justify-center rounded-full border-2 border-white bg-[#009fd9] text-[9px] font-bold text-white">
          T
        </span>
      </div>
      <h3 className="mt-2 text-[15px] font-semibold leading-[21px] text-black">{review.author_name}</h3>
      <p className="text-[13px] leading-[18px] text-[#6b6b6b]">{formatDate(review.review_date, "dmy")}</p>
      <p className="mt-1 flex items-center gap-1 text-[19px] leading-none text-star" aria-label={`${review.rating} out of 5 stars`}>
        {"★".repeat(review.rating)}
        <span className="ml-1 flex size-[14px] items-center justify-center rounded-full bg-[#4a90e2] text-[9px] text-white">✓</span>
      </p>
      <p className={`mt-2 text-[15px] leading-[21.75px] text-black ${open ? "" : "line-clamp-4"}`}>{review.body}</p>
      {review.body.length > 140 && (
        <button type="button" onClick={() => setOpen(!open)} className="mt-1 px-2 py-2 text-[13.5px] text-[#6b6b6b] hover:underline">
          {open ? hide : readMore}
        </button>
      )}
    </article>
  );
}

export default function Reviews({ data, reviews }: Props) {
  const lace = reviews.filter((r) => r.source === "lace");
  const thumbtack = reviews.filter((r) => r.source === "thumbtack");

  return (
    <section className="relative overflow-hidden px-4 pb-[60px] pt-[45px]">
      <Image src={data.background} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-navy/[0.84]" />

      <div className="relative mx-auto max-w-[1200px]">
        <div className="text-center">
          <p className="eyebrow text-[13px] !text-white">{data.eyebrow}</p>
          <h2 className="mx-auto mt-[18px] max-w-[900px] font-inter text-[30px] font-semibold leading-[1.3] text-white md:text-[40px] md:leading-[53px]">
            {data.title}
          </h2>
        </div>

        {lace.length > 0 && (
          <div className="mx-auto mt-6 max-w-[1120px] pb-10 pt-[30px]">
            <Carousel autoplayMs={5000} arrows="lace" trackClassName="gap-3 pt-[60px]">
              {lace.map((r) => (
                <div key={r.author_name + r.review_date} className="w-full shrink-0 snap-start sm:w-[calc((100%-12px)/2)] lg:w-[calc((100%-24px)/3)]">
                  <LaceReviewCard review={r} readMore={data.readMoreLabel} readLess={data.readLessLabel} />
                </div>
              ))}
            </Carousel>
          </div>
        )}

        {thumbtack.length > 0 && (
          <div className="mx-auto max-w-[1100px]">
            <Carousel autoplayMs={6000} arrows="thumbtack" trackClassName="gap-[22px] pt-[24px]">
              {thumbtack.map((r, i) => (
                <div key={r.author_name + r.review_date} className="w-full shrink-0 snap-start sm:w-[calc((100%-22px)/2)] lg:w-[calc((100%-44px)/3)]">
                  <ThumbtackCard review={r} index={i} readMore={data.readMoreLabel} hide={data.hideLabel} />
                </div>
              ))}
            </Carousel>
          </div>
        )}

        <div className="mx-auto mt-12 grid max-w-[1100px] items-center gap-8 md:grid-cols-[350px_1fr]">
          <h2 className="text-center font-inter text-[34px] font-semibold leading-[1.25] text-white md:text-[40px]">{data.thumbtackTitle}</h2>
          <div className="mx-auto h-[162px] w-full max-w-[740px] overflow-hidden rounded-[6px] bg-white">
            <iframe
              src={data.thumbtackEmbed}
              title={data.thumbtackTitle}
              loading="lazy"
              className="size-full border-0"
              allow="encrypted-media"
            />
          </div>
        </div>

        {data.leaveReviewTitle && data.leaveReviewButton && (
          <div className="mx-auto mt-12 flex max-w-[1100px] flex-col items-center justify-center gap-6 text-center md:flex-row md:gap-16">
            <h2 className="font-inter text-[30px] font-semibold text-white md:text-[34px]">{data.leaveReviewTitle}</h2>
            <Button href={data.leaveReviewButton.href}>{data.leaveReviewButton.label}</Button>
          </div>
        )}
      </div>
    </section>
  );
}
