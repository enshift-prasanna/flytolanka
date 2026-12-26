import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sri Lanka Travel Blog & Destination Guides",
  description:
    "Read expert Sri Lanka travel tips, seasonal weather guides, cultural insights, and destination spotlights from Fly To Lanka Tours.",
  alternates: { canonical: "/sri-lanka" },
};

export default function SriLankaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
