"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Search, X, Clock, ArrowRight } from "lucide-react";
import { getStartingTierPrice } from "@/lib/pricing";
import { isHoneymoonPackage, optimizePackageImage } from "@/components/PackageCard";

interface PackageSearchBarProps {
  initialQuery?: string;
  packages?: any[];
  placeholder?: string;
  className?: string;
  variant?: "default" | "navbar";
}

export function PackageSearchBar({
  initialQuery = "",
  packages: propPackages,
  placeholder = "Search tour packages (e.g. Ella, Safari, Beach, Cultural)...",
  className = "",
  variant = "default",
}: PackageSearchBarProps) {
  const isNavbar = variant === "navbar";
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [packages, setPackages] = useState<any[]>(propPackages || []);
  const [loaded, setLoaded] = useState(Boolean(propPackages && propPackages.length > 0));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (propPackages && propPackages.length > 0) {
      setPackages(propPackages);
      setLoaded(true);
    }
  }, [propPackages]);

  useEffect(() => {
    if (loaded) return;
    let active = true;
    fetch("/api/package")
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data)) {
          setPackages(data);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [loaded]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return packages.slice(0, 5);

    const scored = packages
      .map((pkg) => {
        const title = (pkg.title || "").toLowerCase();
        const desc = (pkg.shortDescription || "").toLowerCase();
        const cat = (pkg.category?.name || "").toLowerCase();

        let score = 0;
        if (title.startsWith(q)) score += 4;
        else if (title.includes(q)) score += 3;
        if (cat.includes(q)) score += 2;
        if (desc.includes(q)) score += 1;

        return { pkg, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 6).map((item) => item.pkg);
  }, [packages, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (trimmed) {
      router.push(`/packages/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/packages/search");
    }
  };

  const formatSuggestionPrice = (pkg: any) => {
    const honeymoon = isHoneymoonPackage(pkg);
    if (honeymoon && pkg?.pricingTiers?.couplePrice) {
      return `USD $${Number(pkg.pricingTiers.couplePrice).toLocaleString()} / couple`;
    }
    const tierPrice = getStartingTierPrice(pkg?.pricingTiers);
    if (tierPrice > 0) {
      return `USD $${tierPrice.toLocaleString()} / person`;
    }
    if (pkg?.price) return pkg.price;
    return null;
  };

  return (
    <div ref={containerRef} className={`relative w-full z-40 ${className}`}>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center bg-white rounded-full transition-shadow focus-within:ring-2 focus-within:ring-yellow-400 ${
          isNavbar
            ? "border border-gray-300 shadow-xs p-1 pl-3.5"
            : "border border-white/40 shadow-xl p-1.5 pl-4 sm:pl-5"
        }`}
      >
        <Search className={`${isNavbar ? "h-4 w-4 mr-2" : "h-5 w-5 mr-2.5"} text-gray-400 shrink-0`} />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          aria-label="Search tour packages"
          className={`w-full bg-transparent text-gray-900 placeholder:text-gray-400 focus:outline-none pr-2 ${
            isNavbar ? "text-xs sm:text-sm py-1" : "text-sm sm:text-base py-1.5"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(true);
            }}
            aria-label="Clear search"
            className="p-1 text-gray-400 hover:text-gray-600 shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={`bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-full transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 ${
            isNavbar ? "text-xs sm:text-sm px-4 py-1.5" : "text-sm sm:text-base px-5 sm:px-6 py-2 sm:py-2.5"
          }`}
        >
          <span>Search</span>
        </button>
      </form>

      {/* Live Suggestions Dropdown */}
      {open && (query.trim().length > 0 || packages.length > 0) && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden z-50">
          {suggestions.length > 0 ? (
            <>
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                {query.trim() ? "Suggested Packages" : "Popular Packages"}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                {suggestions.map((pkg) => {
                  const priceLabel = formatSuggestionPrice(pkg);
                  return (
                    <Link
                      key={pkg.id}
                      href={`/packages/${pkg.slug || pkg.id}`}
                      onClick={() => setOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-gray-100">
                        <Image
                          src={optimizePackageImage(pkg.image, 150)}
                          alt={pkg.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {pkg.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                          {pkg.category?.name && (
                            <span className="text-secondary font-medium truncate">
                              {pkg.category.name}
                            </span>
                          )}
                          <span className="flex items-center gap-1 shrink-0">
                            <Clock className="h-3 w-3" />
                            {pkg.days} Days
                          </span>
                          {priceLabel && (
                            <span className="font-semibold text-gray-700 shrink-0 notranslate" translate="no">
                              • {priceLabel}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="px-4 py-4 text-sm text-gray-500 text-center">
              No direct package title matches for &ldquo;{query.trim()}&rdquo;
            </div>
          )}

          {query.trim() && (
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full px-4 py-2.5 bg-secondary/5 hover:bg-secondary/10 border-t border-gray-100 text-secondary font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>See all search results for &ldquo;{query.trim()}&rdquo;</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
