import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { BrandSplash } from "@/components/ui/brand-loader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fitroot.in";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "FITROOT — Fitness that fits your life.",
    template: "%s | FITROOT",
  },
  description:
    "Affordable, accessible hybrid fitness platform combining guided home workouts, offline community walking clubs & sessions, practical Indian nutrition education, and progress tracking.",
  keywords: [
    "FITROOT",
    "home workouts India",
    "affordable fitness membership",
    "walking club",
    "Indian nutrition education",
    "hybrid fitness platform",
    "fitness tracking",
  ],
  authors: [{ name: "FITROOT Wellness" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: appUrl,
    siteName: "FITROOT",
    title: "FITROOT — Fitness that fits your life.",
    description:
      "Build healthier habits with guided workouts, community motivation and practical nutrition education.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FITROOT — Fitness that fits your life.",
    description:
      "Build healthier habits with guided workouts, community motivation and practical nutrition education.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#123D2C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "FITROOT",
    url: appUrl,
    slogan: "Fitness that fits your life.",
    description:
      "Hybrid fitness ecosystem combining digital home workouts, offline community fitness events, and practical nutrition education.",
  };

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F7F9F5] text-[#17211B] antialiased selection:bg-[#B7F36B] selection:text-[#123D2C]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <BrandSplash />
        {children}
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
