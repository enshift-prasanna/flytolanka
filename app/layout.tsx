import type React from "react";
import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Suspense } from "react";

import { ClerkProvider } from "@clerk/nextjs";
import { AuthProvider } from "@/components/auth-context";
import "./globals.css";
import { FixedButtons } from "../components/FixedButtons";

export const metadata: Metadata = {
  metadataBase: new URL("https://flytolanka.com"),
  title: {
    default: "Fly To Lanka Tours | Sri Lanka Tour Packages & Private Driver Guide",
    template: "%s | Fly To Lanka Tours",
  },
  description:
    "Explore Sri Lanka with Fly To Lanka Tours. Private tour packages, English-speaking chauffeur guides, tailor-made itineraries, wildlife safaris, beach holidays, and airport transfers.",
  keywords: [
    "Sri Lanka tour packages",
    "Sri Lanka holidays",
    "Sri Lanka private driver",
    "Sri Lanka tour guide",
    "Fly To Lanka Tours",
    "Sri Lanka tailor made tours",
    "Sri Lanka honeymoon packages",
    "Sri Lanka wildlife safari",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://flytolanka.com",
    siteName: "Fly To Lanka Tours",
    title: "Fly To Lanka Tours | Sri Lanka Tour Packages & Private Driver Guide",
    description:
      "Explore Sri Lanka with Fly To Lanka Tours. Private tour packages, English-speaking chauffeur guides, tailor-made itineraries, and unforgettable island holidays.",
    images: [
      {
        url: "/ftl-logo.png",
        width: 512,
        height: 512,
        alt: "Fly To Lanka Tours",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fly To Lanka Tours | Sri Lanka Tour Packages & Private Driver Guide",
    description:
      "Private Sri Lanka tour packages, English-speaking chauffeur guides, and tailor-made island holidays.",
    images: ["/ftl-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/ftl-logo.png",
    shortcut: "/ftl-logo.png",
    apple: "/ftl-logo.png",
  },
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${poppins.variable} ${GeistMono.variable}`}>
        <body className={`${poppins.className} font-sans antialiased`}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "TravelAgency",
                name: "Fly To Lanka Tours",
                url: "https://flytolanka.com",
                logo: "https://flytolanka.com/ftl-logo.png",
                telephone: "+94765533874",
                email: "info@flytolanka.com",
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "Ihala Karagahamuna, Kadawata",
                  addressCountry: "LK",
                },
                areaServed: "Sri Lanka",
              }),
            }}
          />
          <AuthProvider>
            <Navigation />
            <Suspense fallback={null}>
              <main className="min-h-screen">{children}</main>
            </Suspense>
            <Footer />
            <Analytics />
            <FixedButtons />
          </AuthProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
