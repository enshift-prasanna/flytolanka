import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession, isPackageApproved } from "@/lib/admin-auth";
import PackageDetailClient from "./PackageDetailClient";

export const dynamic = "force-dynamic";

export default async function PackageDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = params.id;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);

  const pkg = await (prisma.package as any).findFirst({
    where: isObjectId ? { OR: [{ id }, { slug: id }] } : { slug: id },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      detailedDescription: true,
      days: true,
      price: true,
      pricingTiers: true,
      image: true,
      categoryId: true,
      status: true,
    },
  });

  if (!pkg) {
    notFound();
  }

  if (!isPackageApproved(pkg)) {
    const session = await getAdminSession();
    if (!session) {
      notFound();
    }
  }

  let category = null;
  if (pkg.categoryId) {
    try {
      category = await prisma.category.findFirst({
        where: { id: pkg.categoryId },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          image: true,
        },
      });
    } catch {
      category = null;
    }
  }

  return (
    <PackageDetailClient
      initialPackage={JSON.parse(JSON.stringify(pkg))}
      initialCategory={category ? JSON.parse(JSON.stringify(category)) : null}
    />
  );
}
