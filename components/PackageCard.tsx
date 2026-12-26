"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, ArrowRight } from "lucide-react";
import { getStartingTierPrice } from "@/lib/pricing";

export function optimizePackageImage(url: string | null | undefined, width = 600) {
  if (!url) return "/placeholder.svg";
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

export function isHoneymoonPackage(pkg: any, category?: any): boolean {
  const cat = category || pkg?.category;
  return Boolean(
    cat?.slug === "honeymoon-tours" ||
      cat?.name?.toLowerCase().includes("honeymoon") ||
      pkg?.categoryId === "68babf3c85d85b76f41bcfe5"
  );
}

interface PackageCardProps {
  pkg: any;
  categoryName?: string;
  compact?: boolean;
}

export function PackageCard({ pkg, categoryName, compact = false }: PackageCardProps) {
  const catName = categoryName || pkg?.category?.name;
  const isHoneymoon = isHoneymoonPackage(pkg);
  const startingTierPrice = getStartingTierPrice(pkg?.pricingTiers);

  const displayPrice =
    isHoneymoon && pkg?.pricingTiers?.couplePrice
      ? `USD $ ${Number(pkg.pricingTiers.couplePrice).toLocaleString()}`
      : startingTierPrice > 0
        ? `USD $ ${startingTierPrice.toLocaleString()}`
        : pkg?.price
          ? pkg.price
          : "Contact for Pricing";

  const showUnit =
    ((isHoneymoon && pkg?.pricingTiers?.couplePrice) ||
      startingTierPrice > 0 ||
      (pkg?.price && pkg.price !== "Contact for Pricing")) &&
    !(
      startingTierPrice === 0 &&
      !(isHoneymoon && pkg?.pricingTiers?.couplePrice) &&
      typeof pkg?.price === "string" &&
      /(per\s+person|per\s+couple|\/person|\/pp)/i.test(pkg.price)
    );

  return (
    <Link href={`/packages/${pkg.slug || pkg.id}`} className="block h-full">
      <Card className="p-0 gap-0 group overflow-hidden h-full bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-lg transition-shadow cursor-pointer flex flex-col">
        <div className={`relative w-full overflow-hidden shrink-0 ${compact ? "h-40" : "h-48"}`}>
          <Image
            src={optimizePackageImage(pkg.image, 600)}
            alt={pkg.title}
            width={600}
            height={400}
            className="w-full h-full object-cover"
          />
          {catName && (
            <Badge className="absolute top-3 left-3 bg-secondary text-white">
              {catName}
            </Badge>
          )}
        </div>

        <div className={`flex flex-col flex-1 ${compact ? "p-4 gap-3" : "p-5 gap-3.5"}`}>
          <CardHeader className="p-0 flex flex-col gap-2 flex-1">
            <CardTitle
              className={`${
                compact ? "text-base line-clamp-2" : "text-lg"
              } font-semibold text-gray-900 group-hover:text-primary transition-colors leading-snug`}
            >
              {pkg.title}
            </CardTitle>
            <CardDescription
              className={`text-gray-600 leading-relaxed ${
                compact ? "text-xs line-clamp-2" : "text-sm line-clamp-3"
              }`}
            >
              {pkg.shortDescription}
            </CardDescription>
            <div className={`flex items-center text-gray-600 mt-auto pt-1 ${compact ? "text-xs" : "text-sm"}`}>
              <Clock className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} mr-1`} />
              <span>{pkg.days} Days</span>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-2">
              <div className="flex flex-col min-w-0">
                {(pkg.oldPrice || pkg.pricingTiers?.oldPrice) && (
                  <span
                    className="text-xs font-semibold text-red-500 line-through notranslate"
                    translate="no"
                  >
                    {pkg.oldPrice || pkg.pricingTiers?.oldPrice}
                  </span>
                )}
                <span
                  className={`${
                    compact ? "text-base" : "text-lg"
                  } font-bold text-secondary leading-tight notranslate`}
                  translate="no"
                >
                  {displayPrice}
                </span>
                {showUnit && (
                  <span className="text-xs font-medium text-gray-500 mt-0.5">
                    {isHoneymoon ? "per couple" : "per person"}
                  </span>
                )}
              </div>

              <Button
                type="button"
                size={compact ? "sm" : "default"}
                className="bg-secondary hover:bg-secondary/80 shrink-0 pointer-events-none"
              >
                {compact ? "View" : "View Details"}
                <ArrowRight className={`${compact ? "ml-1.5 h-3.5 w-3.5" : "ml-2 h-4 w-4"}`} />
              </Button>
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}
