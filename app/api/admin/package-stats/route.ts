import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

function getPackageDate(pkg: any): Date {
  if (pkg.createdAt) {
    const d = new Date(pkg.createdAt);
    if (!isNaN(d.getTime())) return d;
  }
  // Fallback: extract timestamp from MongoDB ObjectId (first 8 hex chars)
  if (typeof pkg.id === "string" && /^[0-9a-fA-F]{24}$/.test(pkg.id)) {
    const seconds = parseInt(pkg.id.substring(0, 8), 16);
    return new Date(seconds * 1000);
  }
  return new Date();
}

function toMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const where: any =
      session.role === "SUB_ADMIN" ? { createdById: session.id } : {};

    const packages = await (prisma.package as any).findMany({
      where,
      select: {
        id: true,
        status: true,
        createdById: true,
        createdByUsername: true,
        createdAt: true,
      },
    });

    const subAccounts =
      session.role === "MAIN_ADMIN"
        ? await (prisma as any).adminAccount.findMany({
            select: { id: true, username: true, displayName: true, isActive: true },
          })
        : [];

    const accountMap = new Map<string, any>();

    if (session.role === "MAIN_ADMIN") {
      for (const acc of subAccounts) {
        accountMap.set(acc.id, {
          accountId: acc.id,
          username: acc.username,
          displayName: acc.displayName || acc.username,
          role: "SUB_ADMIN",
          isActive: acc.isActive,
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          months: {} as Record<string, { month: string; total: number; approved: number; pending: number; rejected: number }>,
        });
      }
    } else {
      accountMap.set(session.id, {
        accountId: session.id,
        username: session.username,
        displayName: session.displayName,
        role: "SUB_ADMIN",
        isActive: true,
        total: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        months: {} as Record<string, { month: string; total: number; approved: number; pending: number; rejected: number }>,
      });
    }

    const monthlyTotalsMap: Record<
      string,
      { month: string; total: number; approved: number; pending: number; rejected: number }
    > = {};

    for (const pkg of packages) {
      const status = pkg.status || "APPROVED";
      const monthKey = toMonthKey(getPackageDate(pkg));

      if (!monthlyTotalsMap[monthKey]) {
        monthlyTotalsMap[monthKey] = {
          month: monthKey,
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
        };
      }
      monthlyTotalsMap[monthKey].total += 1;
      if (status === "PENDING") monthlyTotalsMap[monthKey].pending += 1;
      else if (status === "REJECTED") monthlyTotalsMap[monthKey].rejected += 1;
      else monthlyTotalsMap[monthKey].approved += 1;

      if (!pkg.createdById) continue;

      const key = pkg.createdById;
      if (!accountMap.has(key)) {
        accountMap.set(key, {
          accountId: key,
          username: pkg.createdByUsername || "deleted",
          displayName: pkg.createdByUsername || "Deleted Account",
          role: "SUB_ADMIN",
          isActive: false,
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
          months: {},
        });
      }

      const accEntry = accountMap.get(key);
      accEntry.total += 1;
      if (status === "PENDING") accEntry.pending += 1;
      else if (status === "REJECTED") accEntry.rejected += 1;
      else accEntry.approved += 1;

      if (!accEntry.months[monthKey]) {
        accEntry.months[monthKey] = {
          month: monthKey,
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
        };
      }
      accEntry.months[monthKey].total += 1;
      if (status === "PENDING") accEntry.months[monthKey].pending += 1;
      else if (status === "REJECTED") accEntry.months[monthKey].rejected += 1;
      else accEntry.months[monthKey].approved += 1;
    }

    const accounts = Array.from(accountMap.values()).map((acc) => ({
      accountId: acc.accountId,
      username: acc.username,
      displayName: acc.displayName,
      role: acc.role,
      isActive: acc.isActive,
      total: acc.total,
      approved: acc.approved,
      pending: acc.pending,
      rejected: acc.rejected,
      byMonth: Object.values(acc.months).sort((a: any, b: any) =>
        b.month.localeCompare(a.month)
      ),
    }));

    const monthlyTotals = Object.values(monthlyTotalsMap).sort((a, b) =>
      b.month.localeCompare(a.month)
    );

    return NextResponse.json({
      role: session.role,
      accounts,
      monthlyTotals,
    });
  } catch (err: any) {
    console.error("Error computing package stats:", err);
    return NextResponse.json({ error: err?.message || "Failed to load stats" }, { status: 500 });
  }
}
