import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getStartingTierPrice } from "@/lib/pricing";

const BASE_URL = "https://flytolanka.com";

async function getPackageForSeo(id: string) {
  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    return await (prisma.package as any).findFirst({
      where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
      select: {
        id: true,
        slug: true,
        title: true,
        shortDescription: true,
        days: true,
        image: true,
        pricingTiers: true,
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { id } = params;
  const fallbackCanonical = `/packages/${id}`;
  const pkg = await getPackageForSeo(id);

  if (!pkg) {
    return {
      title: "Sri Lanka Tour Package",
      description: "Explore private Sri Lanka tour packages with Fly To Lanka Tours.",
      alternates: { canonical: fallbackCanonical },
    };
  }

  const canonicalPath = `/packages/${pkg.slug || pkg.id}`;
  const description =
    pkg.shortDescription?.slice(0, 160) ||
    `${pkg.days}-day Sri Lanka tour package by Fly To Lanka Tours.`;

  return {
    title: pkg.title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: pkg.title,
      description,
      url: `${BASE_URL}${canonicalPath}`,
      type: "article",
      images: pkg.image ? [{ url: pkg.image, alt: pkg.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: pkg.title,
      description,
      images: pkg.image ? [pkg.image] : undefined,
    },
  };
}

export default async function PackageDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const { id } = params;
  const pkg = await getPackageForSeo(id);
  const priceNum = pkg ? getStartingTierPrice(pkg.pricingTiers) : 0;

  return (
    <>
      {pkg && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "TouristTrip",
              name: pkg.title,
              description: pkg.shortDescription,
              image: pkg.image || `${BASE_URL}/ftl-logo.png`,
              url: `${BASE_URL}/packages/${pkg.slug || pkg.id}`,
              provider: {
                "@type": "TravelAgency",
                name: "Fly To Lanka Tours",
                url: BASE_URL,
              },
              ...(priceNum > 0
                ? {
                    offers: {
                      "@type": "Offer",
                      priceCurrency: "USD",
                      price: priceNum,
                      availability: "https://schema.org/InStock",
                    },
                  }
                : {}),
            }),
          }}
        />
      )}
      {children}
    </>
  );
}
