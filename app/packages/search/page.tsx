"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PackageCard } from "@/components/PackageCard";
import { PackageSearchBar } from "@/components/PackageSearchBar";

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") || "").trim();
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/package")
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setPackages(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (active) setPackages([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { matchedPackages, otherPackages } = useMemo(() => {
    if (!query) {
      return {
        matchedPackages: packages,
        otherPackages: [] as any[],
      };
    }

    const q = query.toLowerCase();
    const matched: any[] = [];
    const unrelated: any[] = [];

    for (const pkg of packages) {
      const title = (pkg.title || "").toLowerCase();
      const desc = (pkg.shortDescription || "").toLowerCase();
      const cat = (pkg.category?.name || "").toLowerCase();

      if (title.includes(q) || desc.includes(q) || cat.includes(q)) {
        matched.push(pkg);
      } else {
        unrelated.push(pkg);
      }
    }

    // Prioritize title matches first
    matched.sort((a, b) => {
      const aTitle = (a.title || "").toLowerCase().includes(q) ? 1 : 0;
      const bTitle = (b.title || "").toLowerCase().includes(q) ? 1 : 0;
      return bTitle - aTitle;
    });

    // Show up to 4 unrelated packages in a compact row below
    return {
      matchedPackages: matched,
      otherPackages: unrelated.slice(0, 4),
    };
  }, [packages, query]);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Search Header */}
      <section className="relative bg-gradient-to-br from-primary via-primary/95 to-secondary py-12 lg:py-16 text-white">
        <div className="container mx-auto px-4 lg:px-24">
          <div className="mb-5">
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 text-white/90 hover:text-white text-sm backdrop-blur-sm px-3.5 py-1.5 rounded-full bg-black/25 hover:bg-black/40 border border-white/20 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> All Package Categories
            </Link>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3">
            {query ? `Search Results for "${query}"` : "Explore All Tour Packages"}
          </h1>
          <p className="text-white/85 text-base sm:text-lg mb-7 max-w-2xl">
            {loading
              ? "Searching our Sri Lanka tour packages..."
              : query
                ? `Found ${matchedPackages.length} ${matchedPackages.length === 1 ? "package" : "packages"} matching "${query}".`
                : `Browse all ${packages.length} curated Sri Lanka tour packages.`}
          </p>

          <div className="max-w-2xl">
            <PackageSearchBar initialQuery={query} packages={packages} />
          </div>
        </div>
      </section>

      {/* Results Body */}
      <section className="py-14 lg:py-18">
        <div className="container mx-auto px-4 lg:px-24 space-y-16">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-md p-0 flex flex-col"
                >
                  <Skeleton className="h-40 w-full rounded-t-2xl rounded-b-none" />
                  <div className="p-4 space-y-2.5">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-8 w-20 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Matching Packages */}
              <div>
                {matchedPackages.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {matchedPackages.map((pkg) => (
                      <PackageCard key={pkg.id} pkg={pkg} compact />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-10 text-center max-w-xl mx-auto">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <Search className="h-6 w-6 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                      No exact matches for &ldquo;{query}&rdquo;
                    </h2>
                    <p className="text-gray-600 text-sm mb-6">
                      Try searching with another keyword like &ldquo;Beach&rdquo;, &ldquo;Cultural&rdquo;, &ldquo;Wildlife&rdquo;, or &ldquo;Honeymoon&rdquo;.
                    </p>
                    <Link href="/packages">
                      <Button className="bg-secondary hover:bg-secondary/90">
                        Browse All Categories
                      </Button>
                    </Link>
                  </div>
                )}
              </div>

              {/* Unrelated / Other Packages (Small, limited count) */}
              {otherPackages.length > 0 && (
                <div className="pt-10 border-t border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                        Other Packages You Might Like
                      </h2>
                      <p className="text-sm text-gray-600">
                        Explore more popular Sri Lanka tours
                      </p>
                    </div>
                    <Link
                      href="/packages"
                      className="text-sm font-semibold text-secondary hover:underline shrink-0"
                    >
                      View all packages →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {otherPackages.map((pkg) => (
                      <PackageCard key={pkg.id} pkg={pkg} compact />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default function PackageSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 py-20">
          <div className="container mx-auto px-4 lg:px-24">
            <Skeleton className="h-10 w-72 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
