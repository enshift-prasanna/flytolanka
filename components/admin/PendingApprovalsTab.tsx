"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Link from "next/link";
import { GROUP_TIERS } from "@/lib/pricing";
import { CheckCircle2, XCircle, Trash2, Clock, User, Eye, Pencil } from "lucide-react";

interface PendingApprovalsTabProps {
  packages: any[];
  onRefresh: () => void;
}

export function PendingApprovalsTab({ packages, onRefresh }: PendingApprovalsTabProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [previewPkg, setPreviewPkg] = useState<any | null>(null);

  const pendingPackages = packages.filter((p) => p.status === "PENDING");

  const handleAction = async (id: string, action: "APPROVE" | "REJECT") => {
    setBusyId(id);
    setMessage("");
    try {
      const res = await fetch("/api/admin/packages/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.ok) {
        setMessage(
          action === "APPROVE"
            ? "Package approved and published to the live website!"
            : "Package marked as rejected."
        );
        if (previewPkg?.id === id) setPreviewPkg(null);
        onRefresh();
      } else {
        const err = await res.json();
        alert(err.error || "Action failed");
      }
    } catch {
      alert("Network error while updating package status");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this pending package?")) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/package", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        if (previewPkg?.id === id) setPreviewPkg(null);
        onRefresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-500" />
                Pending Package Approvals
              </CardTitle>
            </div>
            <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200 px-3 py-1">
              {pendingPackages.length} Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
              {message}
            </div>
          )}

          {pendingPackages.length === 0 ? (
            <div className="py-12 text-center border rounded-xl bg-gray-50/70">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
              <p className="font-semibold text-gray-900">All caught up!</p>
              <p className="text-sm text-gray-500 mt-1">
                There are no pending packages waiting for approval right now.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col md:flex-row md:items-center gap-4 p-4 bg-white border border-amber-200 rounded-xl shadow-xs"
                >
                  <div className="w-full md:w-36 h-28 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                    {pkg.image ? (
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-gray-900 text-base">{pkg.title}</h4>
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border border-amber-300 text-xs">
                        PENDING
                      </Badge>
                      {pkg.category?.name && (
                        <Badge variant="outline" className="text-xs">
                          {pkg.category.name}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2">{pkg.shortDescription}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-primary bg-primary/5 px-2 py-0.5 rounded">
                        <User className="h-3.5 w-3.5" />
                        Added by: {pkg.createdByUsername || "Unknown"}
                      </span>
                      <span>Duration: {pkg.days} Days</span>
                      {pkg.price && <span>Display Price: {pkg.price}</span>}
                      {pkg.createdAt && (
                        <span>
                          Submitted: {new Date(pkg.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Button Grid */}
                  <div className="grid grid-cols-2 gap-2 shrink-0 w-full md:w-56">
                    <Button
                      size="sm"
                      disabled={busyId === pkg.id}
                      onClick={() => handleAction(pkg.id, "APPROVE")}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white w-full"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === pkg.id}
                      onClick={() => handleAction(pkg.id, "REJECT")}
                      className="border-amber-300 text-amber-800 hover:bg-amber-50 w-full"
                    >
                      <XCircle className="h-4 w-4 mr-1.5" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewPkg(pkg)}
                      className="w-full"
                    >
                      <Eye className="h-4 w-4 mr-1.5" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      asChild
                      className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
                    >
                      <Link href={`/admin/packages?edit=${pkg.id}`}>
                        <Pencil className="h-4 w-4 mr-1.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busyId === pkg.id}
                      onClick={() => handleDelete(pkg.id)}
                      className="w-full col-span-2"
                    >
                      <Trash2 className="h-4 w-4 mr-1.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Package Preview Modal */}
      <Dialog open={Boolean(previewPkg)} onOpenChange={(open) => !open && setPreviewPkg(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {previewPkg && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2 pr-6">
                  <DialogTitle className="text-xl font-bold text-gray-900">
                    {previewPkg.title}
                  </DialogTitle>
                  <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border border-amber-300 text-xs">
                    PENDING
                  </Badge>
                  {previewPkg.category?.name && (
                    <Badge variant="outline" className="text-xs">
                      {previewPkg.category.name}
                    </Badge>
                  )}
                </div>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {/* Cover Image */}
                {previewPkg.image ? (
                  <div className="w-full h-56 sm:h-64 rounded-xl overflow-hidden bg-gray-100 border">
                    <img
                      src={previewPkg.image}
                      alt={previewPkg.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full h-32 rounded-xl bg-gray-100 border flex items-center justify-center text-sm text-gray-400">
                    No cover image uploaded
                  </div>
                )}

                {/* Meta Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border rounded-xl p-3.5 text-xs">
                  <div>
                    <span className="text-gray-500 block">Added By</span>
                    <span className="font-bold text-gray-900">
                      {previewPkg.createdByUsername || "Unknown"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Duration</span>
                    <span className="font-bold text-gray-900">{previewPkg.days} Days</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Display Price</span>
                    <span className="font-bold text-secondary">
                      {previewPkg.price || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Slug</span>
                    <span className="font-mono text-blue-600 break-all">
                      {previewPkg.slug || "-"}
                    </span>
                  </div>
                </div>

                {/* Tiered / Couple Pricing */}
                {previewPkg.pricingTiers && (
                  <div className="border rounded-xl p-4 bg-white space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Pricing Details
                    </h4>

                    {previewPkg.pricingTiers.couplePrice ? (
                      <div className="text-sm font-semibold text-pink-700">
                        Couple Price: ${previewPkg.pricingTiers.couplePrice} USD
                      </div>
                    ) : previewPkg.pricingTiers.adultTiers &&
                      Object.keys(previewPkg.pricingTiers.adultTiers).length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {GROUP_TIERS.filter(
                          (t) => previewPkg.pricingTiers.adultTiers?.[t.key] !== undefined
                        ).map((t) => (
                          <div
                            key={t.key}
                            className="p-2 rounded-lg bg-slate-50 border text-center"
                          >
                            <div className="text-gray-500">{t.label}</div>
                            <div className="font-bold text-gray-900 mt-0.5">
                              ${previewPkg.pricingTiers.adultTiers[t.key]} / person
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-4 text-xs text-gray-700">
                      {previewPkg.pricingTiers.oldPrice && (
                        <span>
                          <strong>Old Price:</strong>{" "}
                          <span className="line-through text-red-500">
                            {previewPkg.pricingTiers.oldPrice}
                          </span>
                        </span>
                      )}
                      {previewPkg.pricingTiers.kidPrice !== undefined && (
                        <span>
                          <strong>Child Price:</strong> ${previewPkg.pricingTiers.kidPrice} USD
                        </span>
                      )}
                      {previewPkg.pricingTiers.infantPrice !== undefined && (
                        <span>
                          <strong>Infant Price:</strong> ${previewPkg.pricingTiers.infantPrice} USD
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Short Description */}
                {previewPkg.shortDescription && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Short Description
                    </h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {previewPkg.shortDescription}
                    </p>
                  </div>
                )}

                {/* Detailed Description */}
                {previewPkg.detailedDescription && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Detailed Description
                    </h4>
                    <div
                      className="prose prose-sm max-w-none border rounded-xl p-4 bg-white text-gray-700"
                      dangerouslySetInnerHTML={{ __html: previewPkg.detailedDescription }}
                    />
                  </div>
                )}

                {/* Modal Footer Actions */}
                <div className="pt-3 border-t flex flex-wrap items-center justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPreviewPkg(null)}
                  >
                    Close
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                    className="border-blue-200 text-blue-700 hover:bg-blue-50"
                  >
                    <Link href={`/admin/packages?edit=${previewPkg.id}`}>
                      <Pencil className="h-4 w-4 mr-1.5" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === previewPkg.id}
                    onClick={() => handleAction(previewPkg.id, "REJECT")}
                    className="border-amber-300 text-amber-800 hover:bg-amber-50"
                  >
                    <XCircle className="h-4 w-4 mr-1.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    disabled={busyId === previewPkg.id}
                    onClick={() => handleAction(previewPkg.id, "APPROVE")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    Approve & Publish
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
