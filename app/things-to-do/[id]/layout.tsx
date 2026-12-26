import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

const BASE_URL = "https://flytolanka.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const item = await prisma.thingsToDo.findFirst({
      where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
    });
    if (!item) {
      return {
        title: "Things to Do in Sri Lanka",
        description: "Discover the best activities and experiences in Sri Lanka.",
      };
    }

    const canonicalPath = `/things-to-do/${item.slug || item.id}`;
    const description =
      item.excerpt?.slice(0, 160) || `Discover ${item.title} in Sri Lanka with Fly To Lanka Tours.`;

    return {
      title: item.title,
      description,
      alternates: { canonical: canonicalPath },
      openGraph: {
        title: item.title,
        description,
        url: `${BASE_URL}${canonicalPath}`,
        type: "article",
        images: item.image ? [{ url: item.image, alt: item.title }] : undefined,
      },
    };
  } catch {
    return {
      title: "Things to Do in Sri Lanka",
      description: "Discover top activities and places to visit in Sri Lanka.",
    };
  }
}

export default function ThingsToDoDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
