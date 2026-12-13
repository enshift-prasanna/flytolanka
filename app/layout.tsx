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
  title: "Sri Lanka Tour Packages | Sri Lanka Holidays",
  description:
    "Experience Sri Lanka with our professional drivers and quality vehicles. Airport transfers, city tours, and travel packages across the beautiful island.",
  keywords:
    "Sri Lanka travel, transportation, drivers, vehicles, tours, airport transfer",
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
