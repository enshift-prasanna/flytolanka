import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, hashPassword } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

async function requireMainAdmin() {
  const session = await getAdminSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.role !== "MAIN_ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden: Main Admin only" }, { status: 403 }) };
  }
  return { session };
}

export async function GET() {
  const { error } = await requireMainAdmin();
  if (error) return error;

  try {
    const accounts = await (prisma as any).adminAccount.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const allPackages = await (prisma.package as any).findMany({
      where: { createdById: { not: null } },
      select: { id: true, createdById: true, status: true },
    });

    const countsByAccount: Record<string, { total: number; approved: number; pending: number; rejected: number }> = {};
    for (const pkg of allPackages) {
      const cid = pkg.createdById;
      if (!cid) continue;
      if (!countsByAccount[cid]) {
        countsByAccount[cid] = { total: 0, approved: 0, pending: 0, rejected: 0 };
      }
      countsByAccount[cid].total += 1;
      if (pkg.status === "PENDING") countsByAccount[cid].pending += 1;
      else if (pkg.status === "REJECTED") countsByAccount[cid].rejected += 1;
      else countsByAccount[cid].approved += 1;
    }

    const enriched = accounts.map((acc: any) => ({
      ...acc,
      stats: countsByAccount[acc.id] || { total: 0, approved: 0, pending: 0, rejected: 0 },
    }));

    return NextResponse.json(enriched);
  } catch (err: any) {
    console.error("Error fetching sub-admins:", err);
    return NextResponse.json({ error: err?.message || "Failed to fetch sub-accounts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { error } = await requireMainAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const rawUsername = String(body.username || "").trim().toLowerCase();
    const displayName = String(body.displayName || "").trim() || rawUsername;
    const password = String(body.password || "");

    if (!rawUsername || rawUsername.length < 3 || !/^[a-z0-9._-]+$/.test(rawUsername)) {
      return NextResponse.json(
        { error: "Username must be at least 3 characters (letters, numbers, ., _, -)" },
        { status: 400 }
      );
    }

    const mainAdminUsername = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
    if (rawUsername === mainAdminUsername) {
      return NextResponse.json(
        { error: "Cannot use the Main Admin username" },
        { status: 400 }
      );
    }

    if (!password || password.length < 4) {
      return NextResponse.json(
        { error: "Password must be at least 4 characters" },
        { status: 400 }
      );
    }

    const existing = await (prisma as any).adminAccount.findUnique({
      where: { username: rawUsername },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Username already exists" },
        { status: 409 }
      );
    }

    const created = await (prisma as any).adminAccount.create({
      data: {
        username: rawUsername,
        displayName,
        passwordHash: hashPassword(password),
        role: "SUB_ADMIN",
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    console.error("Error creating sub-admin:", err);
    return NextResponse.json({ error: err?.message || "Failed to create sub-account" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const { error } = await requireMainAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const { id, isActive, displayName, password } = body;
    if (!id) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    const updateData: any = {};
    if (typeof isActive === "boolean") updateData.isActive = isActive;
    if (typeof displayName === "string" && displayName.trim()) {
      updateData.displayName = displayName.trim();
    }
    if (typeof password === "string" && password.length > 0) {
      if (password.length < 4) {
        return NextResponse.json({ error: "Password must be at least 4 characters" }, { status: 400 });
      }
      updateData.passwordHash = hashPassword(password);
    }

    const updated = await (prisma as any).adminAccount.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    console.error("Error updating sub-admin:", err);
    return NextResponse.json({ error: err?.message || "Failed to update sub-account" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { error } = await requireMainAdmin();
  if (error) return error;

  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    await (prisma as any).adminAccount.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Error deleting sub-admin:", err);
    return NextResponse.json({ error: err?.message || "Failed to delete sub-account" }, { status: 500 });
  }
}
