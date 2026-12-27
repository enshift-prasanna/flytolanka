import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateUniquePackageSlug } from "@/lib/slug";
import { getAdminSession, isPackageApproved } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

async function attachCategories(packages: any[]) {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true },
  });
  const catMap = new Map(categories.map((c) => [c.id, c]));
  return packages.map((pkg) => ({
    ...pkg,
    category: catMap.get(pkg.categoryId) || null,
  }));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeDetailed = searchParams.get("detailed") === "true";
  const categoryId = searchParams.get("categoryId");
  const scope = searchParams.get("scope");
  const statusFilter = searchParams.get("status");

  const where: any = categoryId ? { categoryId } : {};

  if (scope === "admin") {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role === "SUB_ADMIN") {
      where.createdById = session.id;
    }
    if (statusFilter) {
      where.status = statusFilter;
    }

    const q = (searchParams.get("q") || "").trim();
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { createdByUsername: { contains: q, mode: "insensitive" } },
      ];
    }

    const pageParam = searchParams.get("page");
    if (pageParam) {
      const page = Math.max(1, parseInt(pageParam, 10) || 1);
      const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10) || 15));

      const [total, packages] = await Promise.all([
        (prisma.package as any).count({ where }),
        (prisma.package as any).findMany({
          where,
          orderBy: { id: "desc" },
          skip: (page - 1) * limit,
          take: limit,
          select: {
            id: true,
            slug: true,
            title: true,
            categoryId: true,
            days: true,
            price: true,
            pricingTiers: true,
            shortDescription: true,
            image: true,
            status: true,
            createdById: true,
            createdByUsername: true,
            createdAt: true,
          },
        }),
      ]);

      const enriched = await attachCategories(packages);
      return NextResponse.json({
        items: enriched,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    }

    const packages = await (prisma.package as any).findMany({
      where,
      orderBy: { id: "desc" },
    });

    const enriched = await attachCategories(packages);
    return NextResponse.json(enriched);
  }

  // Public website query: only APPROVED (or legacy packages without status)
  const packages = await (prisma.package as any).findMany({
    where,
  });

  const enriched = await attachCategories(packages);

  const approvedOnly = enriched
    .filter((pkg: any) => isPackageApproved(pkg))
    .map((pkg: any) => {
      if (includeDetailed) return pkg;
      return {
        id: pkg.id,
        slug: pkg.slug,
        title: pkg.title,
        categoryId: pkg.categoryId,
        days: pkg.days,
        price: pkg.price,
        pricingTiers: pkg.pricingTiers,
        shortDescription: pkg.shortDescription,
        image: pkg.image,
        category: pkg.category,
      };
    });

  return NextResponse.json(approvedOnly);
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await req.json();
  const {
    status: _ignoredStatus,
    createdById: _ignoredCreator,
    createdByUsername: _ignoredCreatorName,
    approvedAt: _ignoredApprovedAt,
    id: _ignoredId,
    ...cleanData
  } = data;

  const slug = await generateUniquePackageSlug(cleanData.slug || cleanData.title);

  const isMain = session.role === "MAIN_ADMIN";
  const now = new Date();
  const createData: any = {
    ...cleanData,
    slug,
    status: isMain ? "APPROVED" : "PENDING",
    createdByUsername: session.username,
    createdAt: now,
    updatedAt: now,
    ...(isMain
      ? { approvedAt: now }
      : { createdById: session.id, approvedAt: null }),
  };

  const pkg = await (prisma.package as any).create({
    data: createData,
  });
  const [enriched] = await attachCategories([pkg]);
  return NextResponse.json(enriched);
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await req.json();
  const {
    id,
    publish,
    status: _ignoredStatus,
    createdById: _ignoredCreator,
    createdByUsername: _ignoredCreatorName,
    approvedAt: _ignoredApprovedAt,
    ...rest
  } = data;

  if (!id) {
    return NextResponse.json({ error: "Package ID is required" }, { status: 400 });
  }

  const existing = await (prisma.package as any).findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 });
  }

  if (session.role === "SUB_ADMIN") {
    if (existing.createdById !== session.id) {
      return NextResponse.json(
        { error: "Forbidden: You can only edit your own packages" },
        { status: 403 }
      );
    }
    if (existing.status !== "PENDING") {
      return NextResponse.json(
        { error: "Forbidden: Approved packages cannot be edited by sub-accounts" },
        { status: 403 }
      );
    }
  }

  if (rest.title || rest.slug) {
    rest.slug = await generateUniquePackageSlug(rest.slug || rest.title, id);
  }

  const updateData: Record<string, any> = {
    ...rest,
    updatedAt: new Date(),
  };

  if (session.role === "MAIN_ADMIN" && publish === true) {
    updateData.status = "APPROVED";
    updateData.approvedAt = new Date();
  }

  const pkg = await (prisma.package as any).update({
    where: { id },
    data: updateData,
  });
  const [enriched] = await attachCategories([pkg]);
  return NextResponse.json(enriched);
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Package ID is required" }, { status: 400 });
  }

  const existing = await (prisma.package as any).findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 });
  }

  if (session.role === "SUB_ADMIN") {
    if (existing.createdById !== session.id) {
      return NextResponse.json(
        { error: "Forbidden: You can only delete your own packages" },
        { status: 403 }
      );
    }
    if (existing.status !== "PENDING") {
      return NextResponse.json(
        { error: "Forbidden: Approved packages cannot be deleted by sub-accounts" },
        { status: 403 }
      );
    }
  }

  await prisma.package.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
