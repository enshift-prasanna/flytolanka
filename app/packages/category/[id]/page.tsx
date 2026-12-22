"use client";

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, ArrowRight, Check, ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { optimizeImage } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { PackageCard } from "@/components/PackageCard"

import { useEffect, useState, useRef } from "react"

// Local Reveal animation (non-intrusive; preserves text content)
function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.01 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`transition-all duration-700 ease-out will-change-transform ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}>{children}</div>
}

interface PageProps {
  params: { id: string }
}

export default function CategoryPage({ params }: PageProps) {
  const categoryId = params.id
  const [category, setCategory] = useState<any>(null)
  const [packages, setPackages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showScrollTop, setShowScrollTop] = useState(false)

  const isHoneymoon = Boolean(
    category?.slug === "honeymoon-tours" ||
    category?.name?.toLowerCase().includes("honeymoon") ||
    categoryId === "68babf3c85d85b76f41bcfe5"
  );

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const catRes = await fetch(`/api/category/${categoryId}`);
        if (catRes.ok) {
          const cat = await catRes.json();
          setCategory(cat);
          const sorted = (cat.packages || []).sort(
            (a: any, b: any) => Number(a.days) - Number(b.days)
          );
          setPackages(sorted);
        } else {
          setCategory(null);
          setPackages([]);
        }
      } catch {
        setCategory(null);
        setPackages([]);
      }
      setLoading(false);
    }
    fetchData();
  }, [categoryId]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  if (!category && !loading) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden" id="top">
        <div className="relative min-h-[480px] lg:min-h-[540px] flex items-center py-8 sm:py-12 lg:py-16">
          <Image
            src={optimizeImage(category?.image, 1600)}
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
              <Reveal>
                <div className="max-w-4xl text-white">
                  <div className="flex flex-wrap items-center gap-3 mb-4 sm:mb-5">
                    <Link href="/packages" className="inline-flex items-center gap-2 text-white/90 hover:text-white text-sm backdrop-blur-sm px-3.5 py-1.5 rounded-full bg-black/30 hover:bg-black/50 border border-white/20 transition-colors">
                      <ArrowLeft className="h-4 w-4" /> Back
                    </Link>
                  </div>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-5 leading-tight tracking-tight text-balance drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                    {loading ? "Loading..." : category?.name}
                  </h1>
                  <p className="text-base sm:text-lg lg:text-xl text-white/90 mb-6 sm:mb-8 leading-relaxed max-w-3xl">
                    {category?.description}
                  </p>
                </div>
              </Reveal>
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
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden bg-white border border-gray-200 rounded-2xl shadow-md p-0 flex flex-col"
                >
                  <Skeleton className="h-40 w-full rounded-t-2xl rounded-b-none" />
                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <div className="flex items-center gap-2 pt-1">
                        <Skeleton className="h-3.5 w-3.5 rounded-full" />
                        <Skeleton className="h-3.5 w-16" />
                      </div>
                    </div>
                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="h-8 w-20 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : packages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {packages.map((pkg: any, idx: number) => (
                <Reveal key={pkg.id} className={idx % 2 === 0 ? 'delay-75 h-full' : 'h-full'}>
                  <PackageCard pkg={pkg} categoryName={category?.name} compact />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal className="text-center py-16">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No packages available</h3>
              <p className="text-gray-600">Packages for this category are coming soon!</p>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  )
}
