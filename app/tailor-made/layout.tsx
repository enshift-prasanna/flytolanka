import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tailor-Made Sri Lanka Tours",
  description:
    "Design your custom Sri Lanka itinerary with our private drivers and local travel experts. Flexible hotels, routes, and unlimited mileage.",
  alternates: { canonical: "/tailor-made" },
};

export default function TailorMadeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
