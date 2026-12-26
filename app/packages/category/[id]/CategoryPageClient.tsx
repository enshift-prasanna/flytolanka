"use client";

import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { optimizeImage } from "@/lib/utils";
import { PackageCard } from "@/components/PackageCard";

interface CategoryPageClientProps {
  category: {
    id: string;
    name: string;
    slug?: string | null;
    description?: string | null;
    image?: string | null;
  };
  packages: any[];
}

export default function CategoryPageClient({
  category,
  packages,
}: CategoryPageClientProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden" id="top">
        <div className="relative min-h-[480px] lg:min-h-[540px] flex items-center py-8 sm:py-12 lg:py-16">
          <Image
            src={optimizeImage(category?.image || undefined, 1600)}
            alt={category?.name || "Category"}
            fill
            className="object-cover"
            priority
          />
          {/* Layered overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/40 to-black/70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(255,255,255,0.18),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_75%,rgba(255,255,255,0.12),transparent_55%)]" />
          {/* Content */}
          <div className="relative z-10 w-full">
            <div className="container mx-auto px-4 lg:px-24">
              <div className="max-w-4xl text-white">
                <div className="flex flex-wrap items-center gap-3 mb-4 sm:mb-5">
                  <Link
                    href="/packages"
                    className="inline-flex items-center gap-2 text-white/90 hover:text-white text-sm backdrop-blur-sm px-3.5 py-1.5 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Link>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-5 leading-tight tracking-tight text-balance drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                  {category?.name}
                </h1>
                <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-6 sm:mb-8 leading-relaxed max-w-3xl">
                  {category?.description}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-full h-20 bg-gradient-to-b from-transparent to-slate-100 pointer-events-none" />
      </section>

      {/* Packages Grid */}
      <section className="py-20 relative bg-slate-100 overflow-hidden">
        <div className="absolute -top-24 -right-10 w-72 h-72 bg-slate-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-slate-200/30 rounded-full blur-3xl" />
        <div className="relative container mx-auto px-4 lg:px-24">
          {packages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {packages.map((pkg: any) => (
                <div key={pkg.id} className="h-full">
                  <PackageCard pkg={pkg} categoryName={category?.name} compact />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No packages available
              </h3>
              <p className="text-gray-600">
                Packages for this category are coming soon!
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
