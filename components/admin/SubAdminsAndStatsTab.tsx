"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, Trash2, KeyRound, BarChart3, ShieldCheck, ShieldOff } from "lucide-react";

interface SubAdminsAndStatsTabProps {
  isMainAdmin: boolean;
  refreshTrigger: number;
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (isNaN(date.getTime())) return monthKey;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function SubAdminsAndStatsTab({
  isMainAdmin,
  refreshTrigger,
}: SubAdminsAndStatsTabProps) {
  const [subAdmins, setSubAdmins] = useState<any[]>([]);
  const [statsData, setStatsData] = useState<{
    accounts: any[];
    monthlyTotals: any[];
  }>({ accounts: [], monthlyTotals: [] });
  const [loading, setLoading] = useState(true);

  // New sub-account form
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const promises: Promise<any>[] = [
        fetch("/api/admin/package-stats").then((r) => r.json()),
      ];
      if (isMainAdmin) {
        promises.push(fetch("/api/admin/sub-admins").then((r) => r.json()));
      }
      const [statsRes, subRes] = await Promise.all(promises);
      if (statsRes && Array.isArray(statsRes.accounts)) {
        setStatsData({
          accounts: statsRes.accounts,
          monthlyTotals: statsRes.monthlyTotals || [],
        });
      }
      if (isMainAdmin && Array.isArray(subRes)) {
        setSubAdmins(subRes);
      }
    } catch (e) {
      console.error("Failed to load sub-admin / stats data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [isMainAdmin, refreshTrigger]);

  const handleCreateSubAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setCreating(true);
    try {
      const res = await fetch("/api/admin/sub-admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, displayName, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to create sub-account");
      } else {
        setFormSuccess(`Sub-account "${data.username}" created successfully!`);
        setUsername("");
        setDisplayName("");
        setPassword("");
        loadData();
      }
    } catch {
      setFormError("Network error while creating sub-account");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (acc: any) => {
    const res = await fetch("/api/admin/sub-admins", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: acc.id, isActive: !acc.isActive }),
    });
    if (res.ok) loadData();
  };

  const handleResetPassword = async (acc: any) => {
    const newPassword = prompt(`Enter new password for "${acc.username}" (min 4 chars):`);
    if (!newPassword) return;
    const res = await fetch("/api/admin/sub-admins", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: acc.id, password: newPassword }),
    });
    if (res.ok) {
      alert(`Password updated for "${acc.username}".`);
    } else {
      const data = await res.json();
      alert(data.error || "Failed to reset password");
    }
  };

  const handleDeleteSubAdmin = async (acc: any) => {
    if (
      !confirm(
        `Delete sub-account "${acc.username}"? (Their previously added packages will remain in the database.)`
      )
    ) {
      return;
    }
    const res = await fetch("/api/admin/sub-admins", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: acc.id }),
    });
    if (res.ok) loadData();
  };

  return (
    <div className="space-y-6">
      {/* Monthly Package Statistics (Top Card) */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/60">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-secondary" />
            {isMainAdmin ? "Monthly Package Statistics by Account" : "My Monthly Package Statistics"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 bg-slate-100/70">
          {loading ? (
            <p className="text-sm text-gray-500 py-4">Loading statistics...</p>
          ) : statsData.accounts.length === 0 ? (
            <p className="text-sm text-gray-500 py-4">No package statistics yet.</p>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                statsData.accounts.length > 1 ? "md:grid-cols-2" : ""
              } gap-4`}
            >
              {statsData.accounts.map((acc, idx) => {
                const isMain = acc.role === "MAIN_ADMIN";
                const cardThemes = [
                  { bg: "bg-sky-50/90", border: "border-sky-200", header: "bg-sky-100/70 border-sky-200" },
                  { bg: "bg-emerald-50/90", border: "border-emerald-200", header: "bg-emerald-100/70 border-emerald-200" },
                  { bg: "bg-violet-50/90", border: "border-violet-200", header: "bg-violet-100/70 border-violet-200" },
                  { bg: "bg-amber-50/90", border: "border-amber-200", header: "bg-amber-100/70 border-amber-200" },
                  { bg: "bg-rose-50/90", border: "border-rose-200", header: "bg-rose-100/70 border-rose-200" },
                  { bg: "bg-teal-50/90", border: "border-teal-200", header: "bg-teal-100/70 border-teal-200" },
                ];
                const theme = cardThemes[idx % cardThemes.length];
                return (
                  <div
                    key={acc.accountId}
                    className={`rounded-xl border ${theme.border} ${theme.bg} shadow-sm overflow-hidden flex flex-col`}
                  >
                    <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b ${theme.header}`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-gray-900 text-sm sm:text-base truncate">
                          {acc.displayName}
                        </span>
                        <span className="text-xs font-mono text-gray-500">
                          @{acc.username}
                        </span>
                      </div>
                      <Badge
                        className={
                          isMain
                            ? "bg-primary text-white text-[10px]"
                            : "bg-secondary text-white text-[10px]"
                        }
                      >
                        {isMain ? "Main Admin" : "Sub-Account"}
                      </Badge>
                    </div>

                    <div className="p-3.5 flex-1">
                      {acc.byMonth.length === 0 ? (
                        <p className="text-xs text-gray-500 py-2">No packages added yet.</p>
                      ) : (
                        <div className="overflow-x-auto bg-white rounded-lg border border-gray-200/80">
                          <table className="min-w-full text-xs">
                            <thead className="bg-slate-50 text-left text-gray-700">
                              <tr>
                                <th className="px-3 py-2 border-b">Month</th>
                                <th className="px-3 py-2 border-b">Total</th>
                                <th className="px-3 py-2 border-b">Approved</th>
                                <th className="px-3 py-2 border-b">Pending</th>
                                <th className="px-3 py-2 border-b">Rejected</th>
                              </tr>
                            </thead>
                            <tbody>
                              {acc.byMonth.map((m: any) => (
                                <tr key={m.month} className="border-b last:border-b-0 hover:bg-slate-50/70">
                                  <td className="px-3 py-2 font-semibold text-gray-800 whitespace-nowrap">
                                    {formatMonthLabel(m.month)}
                                  </td>
                                  <td className="px-3 py-2 font-bold text-gray-900">{m.total}</td>
                                  <td className="px-3 py-2 text-emerald-700 font-semibold">
                                    {m.approved}
                                  </td>
                                  <td className="px-3 py-2 text-amber-700 font-semibold">
                                    {m.pending}
                                  </td>
                                  <td className="px-3 py-2 text-red-600">{m.rejected}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Admin Only: Create & Manage Sub-Accounts (Below Stats) */}
      {isMainAdmin && (
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Sub-Admin Accounts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form
              onSubmit={handleCreateSubAdmin}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end bg-slate-50 p-4 rounded-xl border"
            >
              <div className="space-y-1">
                <Label htmlFor="sub-username">Username *</Label>
                <Input
                  id="sub-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. kamal"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sub-display">Display Name</Label>
                <Input
                  id="sub-display"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Kamal Perera"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sub-password">Password *</Label>
                <Input
                  id="sub-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 4 characters"
                  required
                />
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                <Plus className="h-4 w-4 mr-1.5" />
                {creating ? "Creating..." : "Create Account"}
              </Button>
            </form>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                {formSuccess}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border rounded-lg text-sm">
                <thead className="bg-gray-50 text-left">
                  <tr>
                    <th className="px-4 py-2.5 border-b">Username</th>
                    <th className="px-4 py-2.5 border-b">Display Name</th>
                    <th className="px-4 py-2.5 border-b">Status</th>
                    <th className="px-4 py-2.5 border-b">Packages</th>
                    <th className="px-4 py-2.5 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subAdmins.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                        No sub-accounts created yet.
                      </td>
                    </tr>
                  ) : (
                    subAdmins.map((acc) => (
                      <tr key={acc.id} className="border-b last:border-b-0">
                        <td className="px-4 py-2.5 font-mono font-semibold text-gray-900">
                          {acc.username}
                        </td>
                        <td className="px-4 py-2.5 text-gray-700">{acc.displayName || "-"}</td>
                        <td className="px-4 py-2.5">
                          {acc.isActive ? (
                            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                              Active
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
                              Disabled
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-xs space-x-2">
                          <span className="font-semibold text-gray-900">
                            {acc.stats?.total || 0} total
                          </span>
                          <span className="text-emerald-700">
                            ({acc.stats?.approved || 0} approved)
                          </span>
                          {(acc.stats?.pending || 0) > 0 && (
                            <span className="text-amber-700 font-semibold">
                              • {acc.stats.pending} pending
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleActive(acc)}
                          >
                            {acc.isActive ? (
                              <>
                                <ShieldOff className="h-3.5 w-3.5 mr-1" /> Disable
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Enable
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResetPassword(acc)}
                          >
                            <KeyRound className="h-3.5 w-3.5 mr-1" /> Password
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteSubAdmin(acc)}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
