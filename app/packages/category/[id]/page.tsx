import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isPackageApproved } from "@/lib/admin-auth";
import CategoryPageClient from "./CategoryPageClient";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: { id: string };
}) {
  const categoryId = params.id;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(categoryId);

  const category = await prisma.category.findFirst({
    where: isObjectId
      ? { OR: [{ id: categoryId }, { slug: categoryId }] }
      : { slug: categoryId },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true,
    },
  });

  if (!category) {
    notFound();
  }

  const rawPackages = await (prisma.package as any).findMany({
    where: { categoryId: category.id },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      days: true,
      price: true,
      pricingTiers: true,
      image: true,
      categoryId: true,
      status: true,
    },
  });

  const packages = (rawPackages || [])
    .filter((pkg: any) => isPackageApproved(pkg))
    .sort((a: any, b: any) => Number(a.days) - Number(b.days));

  return (
    <CategoryPageClient
      category={JSON.parse(JSON.stringify(category))}
      packages={JSON.parse(JSON.stringify(packages))}
    />
  );
}
