import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { Be_Vietnam_Pro, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter-family" });
const vietnam = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-vietnam-family",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s",
  },
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "en_US", siteName: SITE_NAME, images: ["/images/home/hero-bg.jpg"] },
  icons: { icon: "/images/brand/logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${vietnam.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
