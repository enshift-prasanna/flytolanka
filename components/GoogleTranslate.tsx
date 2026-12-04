"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Globe, ChevronDown, Search, Check, X } from "lucide-react";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
    __gtDomPatchApplied?: boolean;
  }
}

interface LanguageOption {
  code: string;
  name: string;
  nativeName?: string;
}

const POPULAR_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "de", name: "German", nativeName: "Deutsch" },
  { code: "fr", name: "French", nativeName: "Français" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "ru", name: "Russian", nativeName: "Русский" },
  { code: "it", name: "Italian", nativeName: "Italiano" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands" },
  { code: "zh-CN", name: "Chinese (Simplified)", nativeName: "简体中文" },
  { code: "zh-TW", name: "Chinese (Traditional)", nativeName: "繁體中文" },
  { code: "ja", name: "Japanese", nativeName: "日本語" },
  { code: "ko", name: "Korean", nativeName: "한국어" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी" },
  { code: "si", name: "Sinhala", nativeName: "සිංහල" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "pt", name: "Portuguese", nativeName: "Português" },
  { code: "pl", name: "Polish", nativeName: "Polski" },
  { code: "sv", name: "Swedish", nativeName: "Svenska" },
  { code: "cs", name: "Czech", nativeName: "Čeština" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe" },
];

const POPULAR_MAP = new Map(POPULAR_LANGUAGES.map((l) => [l.code, l]));

const LEGACY_CODE_MAP: Record<string, string> = {
  iw: "he",
  jw: "jv",
  in: "id",
};

function getEnglishLanguageName(code: string, fallback: string): string {
  const popular = POPULAR_MAP.get(code);
  if (popular) return popular.name;
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
      const normalized = LEGACY_CODE_MAP[code] || code;
      const dn = new Intl.DisplayNames(["en"], { type: "language" });
      const resolved = dn.of(normalized);
      if (resolved && resolved.toLowerCase() !== normalized.toLowerCase()) {
        return resolved.charAt(0).toUpperCase() + resolved.slice(1);
      }
    }
  } catch {
    // ignore invalid BCP 47 tag
  }
  return fallback;
}

function getNativeLanguageName(code: string): string | undefined {
  const popular = POPULAR_MAP.get(code);
  if (popular?.nativeName) return popular.nativeName;
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
      const normalized = LEGACY_CODE_MAP[code] || code;
      const dn = new Intl.DisplayNames([normalized], { type: "language" });
      const resolved = dn.of(normalized);
      if (resolved && resolved.toLowerCase() !== normalized.toLowerCase()) {
        return resolved.charAt(0).toUpperCase() + resolved.slice(1);
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

function patchReactDomForGoogleTranslate() {
  if (typeof window === "undefined" || window.__gtDomPatchApplied) return;
  if (typeof Node !== "function" || !Node.prototype) return;

  window.__gtDomPatchApplied = true;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    if (child && child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.apply(this, arguments as any) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    newNode: T,
    referenceNode: Node | null
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.apply(this, arguments as any) as T;
  };
}

function getCookieLanguage(): string {
  if (typeof document === "undefined") return "en";
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match) return "en";
  try {
    const val = decodeURIComponent(match[1]); // e.g., "/en/de" or "/auto/fr"
    const parts = val.split("/").filter(Boolean);
    if (parts.length >= 2 && parts[1]) {
      return parts[1];
    }
  } catch {
    // ignore malformed cookie
  }
  return "en";
}

function setGoogTransCookie(langCode: string) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  const hostname = window.location.hostname;
  const isLocal =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname);

  const rootDomain = !isLocal
    ? "." + hostname.split(".").slice(-2).join(".")
    : null;

  if (langCode === "en") {
    const expired = "expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax";
    document.cookie = `googtrans=; ${expired}`;
    document.cookie = `googtrans=; ${expired}; domain=${hostname}`;
    if (rootDomain) {
      document.cookie = `googtrans=; ${expired}; domain=${rootDomain}`;
    }
    return;
  }

  const value = `/en/${langCode}`;
  document.cookie = `googtrans=${value}; path=/; SameSite=Lax`;
  if (rootDomain) {
    document.cookie = `googtrans=${value}; path=/; domain=${rootDomain}; SameSite=Lax`;
  }
}

export function GoogleTranslate() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [currentLang, setCurrentLang] = useState<string>("en");
  const [allLanguages, setAllLanguages] =
    useState<LanguageOption[]>(POPULAR_LANGUAGES);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isExcludedRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up");

  // Patch DOM & sync cookie language on mount
  useEffect(() => {
    if (isExcludedRoute) return;
    patchReactDomForGoogleTranslate();
    setCurrentLang(getCookieLanguage());
  }, [isExcludedRoute]);

  // Load Google Translate script & read all 100+ supported languages once loaded
  useEffect(() => {
    if (isExcludedRoute) return;

    const readComboLanguages = (): boolean => {
      const combo = document.querySelector(
        ".goog-te-combo"
      ) as HTMLSelectElement | null;
      if (!combo || combo.options.length <= 1) return false;

      const list: LanguageOption[] = [
        { code: "en", name: "English", nativeName: "English" },
      ];
      const seen = new Set<string>(["en"]);

      for (let i = 0; i < combo.options.length; i++) {
        const opt = combo.options[i];
        const code = opt.value?.trim();
        const rawName = opt.textContent?.trim();
        if (!code || !rawName || seen.has(code)) continue;
        seen.add(code);
        list.push({
          code,
          name: getEnglishLanguageName(code, rawName),
          nativeName: getNativeLanguageName(code),
        });
      }

      if (list.length > 1) {
        setAllLanguages(list);
        return true;
      }
      return false;
    };

    const initTranslate = () => {
      const mount = document.getElementById("google_translate_element");
      if (
        mount &&
        !mount.hasChildNodes() &&
        window.google?.translate?.TranslateElement
      ) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: "en",
            autoDisplay: false,
          },
          "google_translate_element"
        );
      }
    };

    window.googleTranslateElementInit = () => {
      initTranslate();
      readComboLanguages();
    };

    if (!document.getElementById("google-translate-script")) {
      const script = document.createElement("script");
      script.id = "google-translate-script";
      script.src =
        "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit&hl=en";
      script.async = true;
      document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
      initTranslate();
    }

    // Poll briefly until Google populates .goog-te-combo with all 100+ options
    let attempts = 0;
    const interval = window.setInterval(() => {
      attempts += 1;
      if (readComboLanguages() || attempts >= 40) {
        window.clearInterval(interval);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [isExcludedRoute]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const activeLanguage = useMemo(() => {
    return (
      allLanguages.find((l) => l.code === currentLang) ||
      POPULAR_LANGUAGES.find((l) => l.code === currentLang) || {
        code: currentLang,
        name: currentLang.toUpperCase(),
      }
    );
  }, [allLanguages, currentLang]);

  const filteredLanguages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allLanguages;
    return allLanguages.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        (l.nativeName && l.nativeName.toLowerCase().includes(q))
    );
  }, [allLanguages, search]);

  const otherLanguages = useMemo(() => {
    const popularCodes = new Set(POPULAR_LANGUAGES.map((l) => l.code));
    return allLanguages
      .filter((l) => !popularCodes.has(l.code))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allLanguages]);

  const handleSelectLanguage = (code: string) => {
    setOpen(false);
    setSearch("");

    if (code === currentLang && code === "en") return;

    setCurrentLang(code);
    setGoogTransCookie(code);

    if (code === "en") {
      // Cleanly restore original English DOM without residual Google <font> wrappers
      const combo = document.querySelector(
        ".goog-te-combo"
      ) as HTMLSelectElement | null;
      if (combo) {
        combo.value = "";
        combo.dispatchEvent(new Event("change", { bubbles: true }));
      }
      window.location.reload();
      return;
    }

    const combo = document.querySelector(
      ".goog-te-combo"
    ) as HTMLSelectElement | null;
    if (combo) {
      const hasOption = Array.from(combo.options).some(
        (opt) => opt.value === code
      );
      if (hasOption) {
        combo.value = code;
        combo.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
    }

    // Fallback if Google widget hasn't finished mounting yet
    window.location.reload();
  };

  if (isExcludedRoute) return null;

  const shortCode = activeLanguage.code.split("-")[0].toUpperCase();

  return (
    <div
      ref={containerRef}
      className="relative notranslate"
      translate="no"
    >
      {/* Off-screen Google Translate mount (kept rendered so all 100+ options load) */}
      <div
        id="google_translate_element"
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none"
      />

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Translate website language"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-800 text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
      >
        <Globe className="h-4 w-4 text-secondary shrink-0" />
        <span className="lg:hidden font-semibold tracking-wide">
          {shortCode}
        </span>
        <span className="hidden lg:inline max-w-[96px] truncate">
          {activeLanguage.name}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-gray-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 mt-2 w-64 sm:w-72 bg-white rounded-xl border border-gray-200 shadow-xl z-[60] overflow-hidden"
        >
          {/* Search Bar */}
          <div className="p-2.5 border-b border-gray-100 bg-gray-50/70">
            <div className="relative flex items-center">
              <Search className="h-4 w-4 text-gray-400 absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search any language..."
                className="w-full pl-8 pr-7 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Language List */}
          <div className="max-h-72 overflow-y-auto p-1.5">
            {search.trim() ? (
              filteredLanguages.length > 0 ? (
                filteredLanguages.map((lang) => {
                  const isActive = lang.code === currentLang;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-sm transition-colors cursor-pointer ${
                        isActive
                          ? "bg-secondary/10 text-secondary font-semibold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <span className="truncate">
                        {lang.name}
                        {lang.nativeName && lang.nativeName !== lang.name && (
                          <span className="ml-1.5 text-xs text-gray-400 font-normal">
                            {lang.nativeName}
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <Check className="h-4 w-4 text-secondary shrink-0" />
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="py-6 text-center text-xs text-gray-500">
                  No matching language found
                </div>
              )
            ) : (
              <>
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Popular Languages
                </div>
                {POPULAR_LANGUAGES.map((lang) => {
                  const isActive = lang.code === currentLang;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-sm transition-colors cursor-pointer ${
                        isActive
                          ? "bg-secondary/10 text-secondary font-semibold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <span className="truncate">
                        {lang.name}
                        {lang.nativeName && lang.nativeName !== lang.name && (
                          <span className="ml-1.5 text-xs text-gray-400 font-normal">
                            {lang.nativeName}
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <Check className="h-4 w-4 text-secondary shrink-0" />
                      )}
                    </button>
                  );
                })}

                {otherLanguages.length > 0 && (
                  <>
                    <div className="mt-2 pt-2 border-t border-gray-100 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      All Languages ({allLanguages.length})
                    </div>
                    {otherLanguages.map((lang) => {
                      const isActive = lang.code === currentLang;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleSelectLanguage(lang.code)}
                          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-sm transition-colors cursor-pointer ${
                            isActive
                              ? "bg-secondary/10 text-secondary font-semibold"
                              : "text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          <span className="truncate">
                            {lang.name}
                            {lang.nativeName && lang.nativeName !== lang.name && (
                              <span className="ml-1.5 text-xs text-gray-400 font-normal">
                                {lang.nativeName}
                              </span>
                            )}
                          </span>
                          {isActive && (
                            <Check className="h-4 w-4 text-secondary shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </div>

          <div className="px-3 py-1.5 border-t border-gray-100 bg-gray-50/70 text-[10px] text-gray-400 text-center">
            Instant translation powered by Google Translate
          </div>
        </div>
      )}
    </div>
  );
}
