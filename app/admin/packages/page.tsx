"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { GROUP_TIERS } from "@/lib/pricing";
import { RichTextEditor } from "@/components/rich-text-editor";
import { useAuth } from "@/components/auth-context";
import { uploadAdminImage } from "@/lib/cloudinary-upload";
import { Clock, Lock, Users, Search, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

const EMPTY_PACKAGE_FORM = {
  title: "",
  slug: "",
  categoryId: "",
  days: "",
  price: "",
  oldPrice: "",
  pricingTiers: {
    adultPrice: "",
    kidPrice: "",
    infantPrice: "",
    couplePrice: "",
    adultTiers: {
      "1": "",
      "2": "",
      "3": "",
      "4-5": "",
      "6-8": "",
      "9-15": "",
      "16-30": "",
      "31-45": "",
    } as Record<string, string>,
  },
  shortDescription: "",
  detailedDescription: "",
  image: "",
};

export default function AdminPackagesPage() {
  const { isMainAdmin, isSubAdmin } = useAuth();
  const [categories, setCategories] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPackages, setTotalPackages] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingEditId, setLoadingEditId] = useState<string | null>(null);
  const [packageForm, setPackageForm] = useState(EMPTY_PACKAGE_FORM);
  const [editingPackage, setEditingPackage] = useState<string | null>(null);
  const [editingPackageStatus, setEditingPackageStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const PAGE_SIZE = 15;

  const selectedCategoryObj = categories.find((c) => c.id === packageForm.categoryId);
  const isHoneymoonCategory = Boolean(
    selectedCategoryObj?.slug === "honeymoon-tours" ||
      selectedCategoryObj?.name?.toLowerCase().includes("honeymoon") ||
      packageForm.categoryId === "68babf3c85d85b76f41bcfe5"
  );

  const fetchAdminPackages = (targetPage = page, query = searchQuery) => {
    setPackagesLoading(true);
    const params = new URLSearchParams({
      scope: "admin",
      page: String(targetPage),
      limit: String(PAGE_SIZE),
    });
    if (query.trim()) params.set("q", query.trim());

    fetch(`/api/package?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setPackages(data.items);
          setTotalPackages(data.total || 0);
          setTotalPages(data.totalPages || 1);
          setPage(data.page || targetPage);
        } else if (Array.isArray(data)) {
          setPackages(data);
          setTotalPackages(data.length);
          setTotalPages(1);
        }
      })
      .finally(() => setPackagesLoading(false));
  };

  useEffect(() => {
    fetch("/api/category")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      });

    if (typeof window !== "undefined") {
      const editId = new URLSearchParams(window.location.search).get("edit");
      if (editId) {
        handlePackageEdit({ id: editId });
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAdminPackages(page, searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [page, searchQuery]);

  async function savePackage(publish = false) {
    setSaving(true);
    try {
      let imageUrl = packageForm.image;
      if (imageUrl && typeof imageUrl !== "string") {
        imageUrl = await uploadAdminImage(imageUrl as any);
      }

      const pt = packageForm.pricingTiers;
      const cleanedPricingTiers: Record<string, any> = {};

      if (isHoneymoonCategory) {
        if (pt.couplePrice && String(pt.couplePrice).trim() !== "") {
          cleanedPricingTiers.couplePrice = Number(pt.couplePrice);
        }
      } else {
        const cleanedAdultTiers: Record<string, number> = {};
        if (pt.adultTiers) {
          Object.entries(pt.adultTiers).forEach(([k, v]) => {
            if (v !== undefined && String(v).trim() !== "" && !isNaN(Number(v))) {
              cleanedAdultTiers[k] = Number(v);
            }
          });
        }
        if (Object.keys(cleanedAdultTiers).length > 0) {
          cleanedPricingTiers.adultTiers = cleanedAdultTiers;
        }
        if (pt.kidPrice && String(pt.kidPrice).trim() !== "") {
          cleanedPricingTiers.kidPrice = Number(pt.kidPrice);
        }
        if (pt.infantPrice && String(pt.infantPrice).trim() !== "") {
          cleanedPricingTiers.infantPrice = Number(pt.infantPrice);
        }
      }

      if (packageForm.oldPrice && packageForm.oldPrice.trim() !== "") {
        cleanedPricingTiers.oldPrice = packageForm.oldPrice.trim();
      }

      const hasAnyPricing = Object.keys(cleanedPricingTiers).length > 0;
      const { oldPrice: _omitOldPrice, ...restPackageForm } = packageForm;

      const payload = {
        ...restPackageForm,
        pricingTiers: hasAnyPricing ? cleanedPricingTiers : null,
        image: imageUrl,
      };

      const method = editingPackage ? "PUT" : "POST";
      const res = await fetch("/api/package", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editingPackage ? { id: editingPackage, publish, ...payload } : payload
        ),
      });

      if (res.ok) {
        setPackageForm(EMPTY_PACKAGE_FORM);
        setEditingPackage(null);
        setEditingPackageStatus(null);
        if (typeof window !== "undefined" && window.location.search.includes("edit=")) {
          window.history.replaceState({}, "", "/admin/packages");
        }
        fetchAdminPackages();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Failed to save package");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handlePackageSubmit(e: React.FormEvent) {
    e.preventDefault();
    await savePackage(false);
  }

  async function handlePackageEdit(pkg: any) {
    setLoadingEditId(pkg.id);
    let fullPkg = pkg;
    try {
      const res = await fetch(`/api/package/${pkg.id}`);
      if (res.ok) {
        fullPkg = await res.json();
      }
    } catch {
      // fallback to row data
    } finally {
      setLoadingEditId(null);
    }

    const pt = fullPkg.pricingTiers || {};
    const existingTiers = pt.adultTiers || {};
    setPackageForm({
      title: fullPkg.title,
      slug: fullPkg.slug || "",
      categoryId: fullPkg.categoryId,
      days: fullPkg.days,
      price: fullPkg.price || "",
      oldPrice: fullPkg.oldPrice || pt.oldPrice || "",
      pricingTiers: {
        adultPrice: pt.adultPrice !== undefined ? String(pt.adultPrice) : pt.adultPrices?.["1"] ? String(pt.adultPrices["1"]) : "",
        kidPrice: pt.kidPrice !== undefined ? String(pt.kidPrice) : pt.kidPrices?.["1"] ? String(pt.kidPrices["1"]) : "",
        infantPrice: pt.infantPrice !== undefined ? String(pt.infantPrice) : pt.infantPrices?.["1"] ? String(pt.infantPrices["1"]) : "",
        couplePrice: pt.couplePrice !== undefined ? String(pt.couplePrice) : pt.adultPrices?.["2"] ? String(pt.adultPrices["2"]) : "",
        adultTiers: {
          "1": existingTiers["1"] !== undefined ? String(existingTiers["1"]) : pt.adultPrices?.["1"] ? String(pt.adultPrices["1"]) : "",
          "2": existingTiers["2"] !== undefined ? String(existingTiers["2"]) : pt.adultPrices?.["2"] ? String(pt.adultPrices["2"]) : "",
          "3": existingTiers["3"] !== undefined ? String(existingTiers["3"]) : pt.adultPrices?.["3"] ? String(pt.adultPrices["3"]) : "",
          "4-5": existingTiers["4-5"] !== undefined ? String(existingTiers["4-5"]) : pt.adultPrices?.["4"] ? String(pt.adultPrices["4"]) : "",
          "6-8": existingTiers["6-8"] !== undefined ? String(existingTiers["6-8"]) : "",
          "9-15": existingTiers["9-15"] !== undefined ? String(existingTiers["9-15"]) : "",
          "16-30": existingTiers["16-30"] !== undefined ? String(existingTiers["16-30"]) : "",
          "31-45": existingTiers["31-45"] !== undefined ? String(existingTiers["31-45"]) : "",
        },
      },
      shortDescription: fullPkg.shortDescription || "",
      detailedDescription: fullPkg.detailedDescription || "",
      image: fullPkg.image || "",
    });
    setEditingPackage(fullPkg.id);
    setEditingPackageStatus(fullPkg.status || "APPROVED");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function handlePackageDelete(id: string) {
    if (!confirm("Delete this package?")) return;
    const res = await fetch("/api/package", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      alert(errData.error || "Cannot delete this package");
      return;
    }
    fetchAdminPackages();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isMainAdmin ? "Packages" : "My Packages"}
        </h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CardTitle>{editingPackage ? "Edit Package" : "Add New Package"}</CardTitle>
            {editingPackage && editingPackageStatus && editingPackageStatus !== "APPROVED" && (
              <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border border-amber-300 text-xs">
                {editingPackageStatus}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isSubAdmin && (
            <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600 shrink-0" />
              <span>
                New packages you submit stay in <strong>Pending</strong> status until Main Admin approves them. Once approved, they go live on the website and can no longer be edited or deleted.
              </span>
            </div>
          )}

          <form onSubmit={handlePackageSubmit} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input
                value={packageForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setPackageForm((f) => ({
                    ...f,
                    title,
                    slug: editingPackage
                      ? f.slug
                      : title
                          .toLowerCase()
                          .trim()
                          .replace(/[^\w\s-]/g, "")
                          .replace(/[\s_-]+/g, "-")
                          .replace(/^-+|-+$/g, ""),
                  }));
                }}
                required
              />
            </div>

            <div>
              <Label>URL Slug (Optional - auto-generated if left blank)</Label>
              <Input
                value={packageForm.slug}
                onChange={(e) => setPackageForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="e.g. 7-days-cultural-triangle"
              />
            </div>

            <div>
              <Label>Category</Label>
              <Select
                value={packageForm.categoryId}
                onValueChange={(val) => setPackageForm((f) => ({ ...f, categoryId: val }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Days</Label>
              <Input
                value={packageForm.days}
                onChange={(e) => setPackageForm((f) => ({ ...f, days: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Price (Display / Starting)</Label>
                <Input
                  value={packageForm.price}
                  onChange={(e) => setPackageForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="e.g. USD $ 119"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label>Old Price (Optional)</Label>
                  <span className="text-[11px] text-gray-500 font-normal">Crossed out with line</span>
                </div>
                <Input
                  value={packageForm.oldPrice}
                  onChange={(e) => setPackageForm((f) => ({ ...f, oldPrice: e.target.value }))}
                  placeholder="e.g. USD $ 199"
                />
              </div>
            </div>

            {/* Per-Person Dynamic Pricing */}
            {isHoneymoonCategory ? (
              <div className="p-4 border rounded-xl bg-pink-50/70 border-pink-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💍</span>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-sm">
                      Honeymoon Package Pricing (Couple - 2 Adults)
                    </h4>
                    <p className="text-xs text-gray-600">
                      Honeymoon packages are exclusively for couples. Enter the total tour price for the couple below:
                    </p>
                  </div>
                </div>
                <div className="max-w-xs flex items-center gap-2 bg-white p-2.5 rounded-lg border border-pink-200">
                  <span className="text-xs font-semibold text-gray-700 w-32">Price per Couple:</span>
                  <span className="text-gray-400 font-semibold">$</span>
                  <Input
                    type="number"
                    className="h-8 text-sm"
                    placeholder="e.g. 850"
                    value={packageForm.pricingTiers?.couplePrice ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPackageForm((f) => ({
                        ...f,
                        pricingTiers: { ...f.pricingTiers, couplePrice: val },
                      }));
                    }}
                  />
                  <span className="text-xs text-gray-400">USD</span>
                </div>
              </div>
            ) : (
              <div className="p-4 border rounded-xl bg-slate-50 border-slate-200 space-y-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <h4 className="font-semibold text-gray-900 text-sm">
                      Group Size Tiered Pricing ($ USD / Person)
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Set the per-person rate for each group range.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {GROUP_TIERS.map((tier) => (
                    <div
                      key={tier.key}
                      className="bg-white p-2.5 rounded-lg border border-primary/20 space-y-1 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-bold text-gray-800">{tier.label}</Label>
                        <span className="text-[10px] font-semibold text-primary/70 bg-primary/10 px-1.5 py-0.5 rounded">
                          {tier.key}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400 font-bold text-xs">$</span>
                        <Input
                          type="number"
                          className="h-7 text-xs font-medium"
                          placeholder="e.g. 80"
                          value={packageForm.pricingTiers?.adultTiers?.[tier.key] ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPackageForm((f) => ({
                              ...f,
                              pricingTiers: {
                                ...f.pricingTiers,
                                adultTiers: {
                                  ...(f.pricingTiers?.adultTiers || {}),
                                  [tier.key]: val,
                                },
                              },
                            }));
                          }}
                        />
                        <span className="text-[10px] text-gray-400 font-semibold">PP</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <h5 className="text-xs font-semibold text-gray-700 mb-2">
                    Child & Infant Rates (Optional)
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-white p-2.5 rounded-lg border border-secondary/20 space-y-1 shadow-sm">
                      <Label className="text-xs font-semibold text-secondary block">
                        Child Price (Age 3-12)
                      </Label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 font-bold text-xs">$</span>
                        <Input
                          type="number"
                          className="h-8 text-xs"
                          placeholder="e.g. 75"
                          value={packageForm.pricingTiers?.kidPrice ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPackageForm((f) => ({
                              ...f,
                              pricingTiers: { ...f.pricingTiers, kidPrice: val },
                            }));
                          }}
                        />
                        <span className="text-xs text-gray-400">USD</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-emerald-200 space-y-1 shadow-sm">
                      <Label className="text-xs font-semibold text-emerald-700 block">
                        Infant Price (Age 0-2)
                      </Label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-gray-400 font-bold text-xs">$</span>
                        <Input
                          type="number"
                          className="h-8 text-xs"
                          placeholder="0"
                          value={packageForm.pricingTiers?.infantPrice ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPackageForm((f) => ({
                              ...f,
                              pricingTiers: { ...f.pricingTiers, infantPrice: val },
                            }));
                          }}
                        />
                        <span className="text-xs text-gray-400">USD</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label>Short Description</Label>
              <Input
                value={packageForm.shortDescription}
                onChange={(e) => setPackageForm((f) => ({ ...f, shortDescription: e.target.value }))}
              />
            </div>

            <div>
              <Label>Detailed Description</Label>
              <RichTextEditor
                value={packageForm.detailedDescription}
                onChange={(val) => setPackageForm((f) => ({ ...f, detailedDescription: val }))}
              />
            </div>

            <div>
              <Label>Image URL</Label>
              <Input
                value={packageForm.image}
                onChange={(e) => setPackageForm((f) => ({ ...f, image: e.target.value }))}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {isMainAdmin && editingPackage && editingPackageStatus && editingPackageStatus !== "APPROVED" ? (
                <>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={() => savePackage(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    {saving ? "Publishing..." : "Save & Publish"}
                  </Button>
                  <Button type="submit" variant="outline" disabled={saving}>
                    Save Changes (Keep {editingPackageStatus === "PENDING" ? "Pending" : editingPackageStatus})
                  </Button>
                </>
              ) : (
                <Button type="submit" variant="default" disabled={saving}>
                  {editingPackage ? "Update" : "Add"} Package
                </Button>
              )}
              {editingPackage && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={saving}
                  onClick={() => {
                    setEditingPackage(null);
                    setEditingPackageStatus(null);
                    setPackageForm(EMPTY_PACKAGE_FORM);
                    if (typeof window !== "undefined" && window.location.search.includes("edit=")) {
                      window.history.replaceState({}, "", "/admin/packages");
                    }
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          <div className="mt-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-semibold text-gray-900">
                {isMainAdmin ? "Existing Packages" : "My Submitted Packages"}{" "}
                <span className="text-xs font-normal text-gray-500">({totalPackages} total)</span>
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search packages..."
                  className="pl-9 h-9 text-sm bg-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full bg-white border rounded text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 border">Image</th>
                  <th className="px-4 py-2 border">Title</th>
                  <th className="px-4 py-2 border">Status</th>
                  {isMainAdmin && <th className="px-4 py-2 border">Added By</th>}
                  <th className="px-4 py-2 border">Price</th>
                  <th className="px-4 py-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {packagesLoading ? (
                  <tr>
                    <td colSpan={isMainAdmin ? 6 : 5} className="px-4 py-8 text-center text-gray-500 border">
                      Loading packages...
                    </td>
                  </tr>
                ) : packages.length === 0 ? (
                  <tr>
                    <td colSpan={isMainAdmin ? 6 : 5} className="px-4 py-6 text-center text-gray-500 border">
                      No packages yet.
                    </td>
                  </tr>
                ) : (
                  packages.map((pkg) => {
                    const pkgStatus = pkg.status || "APPROVED";
                    const isLockedForSub = isSubAdmin && pkgStatus !== "PENDING";
                    return (
                      <tr key={pkg.id}>
                        <td className="px-4 py-2 border">
                          {pkg.image ? (
                            <img src={pkg.image} alt={pkg.title} className="h-12 w-12 object-cover rounded" />
                          ) : (
                            <span className="text-gray-400">No image</span>
                          )}
                        </td>
                        <td className="px-4 py-2 border">
                          <div className="font-medium text-gray-900">{pkg.title}</div>
                          <div className="font-mono text-xs text-blue-600">{pkg.slug || "-"}</div>
                        </td>
                        <td className="px-4 py-2 border">
                          {pkgStatus === "PENDING" ? (
                            <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border border-amber-300">
                              Pending
                            </Badge>
                          ) : pkgStatus === "REJECTED" ? (
                            <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border border-red-300">
                              Rejected
                            </Badge>
                          ) : (
                            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border border-emerald-300">
                              Approved
                            </Badge>
                          )}
                        </td>
                        {isMainAdmin && (
                          <td className="px-4 py-2 border text-xs text-gray-700 font-medium">
                            {pkg.createdByUsername || "Main Admin"}
                          </td>
                        )}
                        <td className="px-4 py-2 border">
                          <div className="flex flex-col">
                            {(pkg.oldPrice || pkg.pricingTiers?.oldPrice) && (
                              <span className="text-xs text-red-500 line-through">
                                {pkg.oldPrice || pkg.pricingTiers?.oldPrice}
                              </span>
                            )}
                            <span className="font-medium text-gray-900">{pkg.price || "N/A"}</span>
                          </div>
                        </td>
                        <td className="px-4 py-2 border">
                          {isLockedForSub ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded">
                              <Lock className="h-3.5 w-3.5" />
                              Locked
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={loadingEditId === pkg.id}
                                onClick={() => handlePackageEdit(pkg)}
                              >
                                {loadingEditId === pkg.id ? "Loading..." : "Edit"}
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handlePackageDelete(pkg.id)}>
                                Delete
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs sm:text-sm text-gray-600">
                <span>
                  Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalPackages} packages)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page <= 1 || packagesLoading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages || packagesLoading}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
