import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { isPackageApproved } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const BASE_URL = "https://flytolanka.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/packages`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/packages/search`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/tailor-made`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/sri-lanka`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/things-to-do`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/privacy-policy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/terms-conditions`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const [categories, packages, blogs, things] = await Promise.all([
      prisma.category.findMany({ select: { id: true, slug: true } }),
      (prisma.package as any).findMany({ select: { id: true, slug: true, status: true } }),
      prisma.blog.findMany({ select: { id: true, slug: true, createdAt: true } }),
      prisma.thingsToDo.findMany({ select: { id: true, slug: true, createdAt: true } }),
    ]);

    const categoryUrls: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${BASE_URL}/packages/category/${cat.slug || cat.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const packageUrls: MetadataRoute.Sitemap = packages
      .filter((pkg: any) => isPackageApproved(pkg))
      .map((pkg: any) => ({
        url: `${BASE_URL}/packages/${pkg.slug || pkg.id}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.9,
      }));

    const blogUrls: MetadataRoute.Sitemap = blogs.map((post) => ({
      url: `${BASE_URL}/sri-lanka/${post.slug || post.id}`,
      lastModified: post.createdAt || new Date(),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    const thingUrls: MetadataRoute.Sitemap = things.map((item) => ({
      url: `${BASE_URL}/things-to-do/${item.slug || item.id}`,
      lastModified: item.createdAt || new Date(),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [...staticRoutes, ...categoryUrls, ...packageUrls, ...blogUrls, ...thingUrls];
  } catch (error) {
    console.error("Sitemap generation fallback:", error);
    return staticRoutes;
  }
}
