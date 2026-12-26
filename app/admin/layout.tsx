"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Users,
  FolderPlus,
  Package,
  FileText,
  BarChart3,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Compass,
} from "lucide-react";

const SUB_ADMIN_ALLOWED_PATHS = ["/admin", "/admin/packages", "/admin/stats"];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, adminUser, isMainAdmin, isSubAdmin, authLoading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);
  const [pendingBookingsCount, setPendingBookingsCount] = useState(0);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isLoginPage || authLoading) return;
    if (!user) {
      router.replace("/admin/login");
      return;
    }
    if (isSubAdmin && !SUB_ADMIN_ALLOWED_PATHS.includes(pathname)) {
      router.replace("/admin/packages");
    }
  }, [isLoginPage, authLoading, user, isSubAdmin, pathname, router]);

  // Fetch badge counts for Main Admin sidebar
  useEffect(() => {
    if (!isMainAdmin || isLoginPage) return;
    let active = true;

    fetch("/api/package?scope=admin&status=PENDING")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data)) setPendingApprovalsCount(data.length);
      })
      .catch(() => {});

    fetch("/api/admin/bookings")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data)) {
          setPendingBookingsCount(data.filter((b: any) => b.status === "PENDING").length);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isMainAdmin, isLoginPage, pathname]);

  if (isLoginPage) {
    return <div className="notranslate" translate="no">{children}</div>;
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center notranslate" translate="no">
        <p className="text-gray-500 text-sm">Loading admin session...</p>
      </div>
    );
  }

  if (!user) return null;

  const navItems = isMainAdmin
    ? [
        {
          href: "/admin/bookings",
          label: "Bookings",
          icon: Calendar,
          badge: pendingBookingsCount,
        },
        {
          href: "/admin/approvals",
          label: "Pending Approvals",
          icon: Clock,
          badge: pendingApprovalsCount,
        },
        {
          href: "/admin/sub-admins",
          label: "Sub-Accounts & Stats",
          icon: Users,
        },
        {
          href: "/admin/categories",
          label: "Categories",
          icon: FolderPlus,
        },
        {
          href: "/admin/packages",
          label: "Packages",
          icon: Package,
        },
        {
          href: "/admin/blog",
          label: "Blog",
          icon: FileText,
        },
        {
          href: "/admin/things-to-do",
          label: "Things to Do",
          icon: Compass,
        },
      ]
    : [
        {
          href: "/admin/packages",
          label: "My Packages",
          icon: Package,
        },
        {
          href: "/admin/stats",
          label: "My Monthly Stats",
          icon: BarChart3,
        },
      ];

  const handleLogout = async () => {
    await logout();
    router.replace("/admin/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row notranslate" translate="no">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle admin navigation"
            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div>
            <div className="font-bold text-gray-900 text-sm leading-tight">
              Fly To Lanka Admin
            </div>
            <div className="text-[11px] text-gray-500">
              {isMainAdmin ? "Main Admin" : adminUser?.displayName || user}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="text-xs font-semibold text-red-600 hover:text-red-700 px-2.5 py-1.5 rounded border border-red-200 bg-red-50"
        >
          Logout
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto">
          {/* Sidebar Header */}
          <div className="p-5 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="bg-primary text-white px-2.5 py-1.5 rounded-lg font-bold text-sm">
                FTLT
              </div>
              <div className="min-w-0">
                <div className="font-bold text-gray-900 text-sm truncate">
                  Fly To Lanka Tours
                </div>
                <Badge
                  className={`mt-1 text-[10px] ${
                    isMainAdmin
                      ? "bg-primary text-white"
                      : "bg-secondary text-white"
                  }`}
                >
                  {isMainAdmin
                    ? "Main Admin"
                    : `Sub-Account: ${adminUser?.displayName || user}`}
                </Badge>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-xs"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`ml-2 px-1.5 py-0.5 text-[11px] font-bold rounded-full ${
                        isActive
                          ? "bg-amber-400 text-black"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-gray-100 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
