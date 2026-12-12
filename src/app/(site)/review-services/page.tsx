import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/layout/PageHero";
import ReviewForm from "@/components/review/ReviewForm";
import Reviews from "@/components/home/Reviews";
import { getHomeContent, getReviewPageContent, getReviews, getSiteContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getReviewPageContent();
  return pageMetadata(page.seo, "/review-services/", page.hero.background);
}

export default async function ReviewServicesPage() {
  const [page, home, reviews, site] = await Promise.all([getReviewPageContent(), getHomeContent(), getReviews(), getSiteContent()]);
  // Mismo carrusel de reseñas del Home, sin el botón "Leave a Review" (ya estamos en el formulario)
  const reviewsData = { ...home.reviews, leaveReviewTitle: undefined, leaveReviewButton: undefined };
  return (
    <>
      <PageHero data={page.hero} />
      <section className="bg-light px-4 py-[70px]">
        <div className="mx-auto max-w-[860px]">
          <ReviewForm data={page.form} messages={site.formMessages} />
        </div>
      </section>
      <Reviews data={reviewsData} reviews={reviews} />
    </>
  );
}
