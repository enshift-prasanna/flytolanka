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
    <Card className="gap-4 pt-0 pb-6 lg:py-0 lg:pb-6 group overflow-hidden h-full bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col">
      <div className={`relative w-full overflow-hidden ${compact ? "h-40" : "h-48"}`}>
        <Image
          src={optimizePackageImage(pkg.image, 600)}
          alt={pkg.title}
          width={600}
          height={400}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        {catName && (
          <Badge className="absolute top-3 left-3 bg-secondary text-white">
            {catName}
          </Badge>
        )}
      </div>

      <CardHeader className={`${compact ? "p-4 pb-2 space-y-1.5" : "space-y-2"} flex-1`}>
        <CardTitle
          className={`${
            compact ? "text-base line-clamp-2" : "text-lg"
          } font-semibold text-gray-900 group-hover:text-primary transition-colors`}
        >
          {pkg.title}
        </CardTitle>
        <CardDescription
          className={`text-gray-600 leading-relaxed ${
            compact ? "text-xs line-clamp-2" : "line-clamp-3"
          }`}
        >
          {pkg.shortDescription}
        </CardDescription>
        <div className={`flex items-center text-gray-600 ${compact ? "text-xs pt-1" : "text-sm"}`}>
          <Clock className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} mr-1`} />
          <span>{pkg.days} Days</span>
        </div>
      </CardHeader>

      <CardContent className={compact ? "p-4 pt-0" : "space-y-4"}>
        <div className={`flex items-center justify-between border-t ${compact ? "pt-3 gap-2" : "pt-4"}`}>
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

          <Link href={`/packages/${pkg.slug || pkg.id}`} className="shrink-0">
            <Button
              size={compact ? "sm" : "default"}
              className="bg-secondary hover:bg-secondary/80"
            >
              {compact ? "View" : "View Details"}
              <ArrowRight className={`${compact ? "ml-1.5 h-3.5 w-3.5" : "ml-2 h-4 w-4"}`} />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
