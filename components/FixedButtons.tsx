"use client"
import React from "react"
import { usePathname } from "next/navigation"

export const FixedButtons = () => {
  const pathname = usePathname()
  const [showScrollTop, setShowScrollTop] = React.useState(false)

  React.useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Don't render on /admin or auth pages
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up")
  ) {
    return null
  }

  return (
    <>
      {/* Scroll to Top Button (Bottom Left) */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          style={{
            position: "fixed",
            left: "1.5rem",
            bottom: "1.5rem",
            zIndex: 30,
            background: "#fff",
            borderRadius: "50%",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            width: "48px",
            height: "48px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            cursor: "pointer",
            transition: "box-shadow 0.2s, bottom 0.2s",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.boxShadow =
              "0 4px 16px rgba(0,0,0,0.25)")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.boxShadow =
              "0 2px 8px rgba(0,0,0,0.15)")
          }
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 19V5"
              stroke="#222"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5 12L12 5L19 12"
              stroke="#222"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {/* WhatsApp Chat Button */}
      <a
        href="https://wa.me/94765533874"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed right-5 bottom-5 lg:right-6 lg:bottom-6 z-30 flex items-center justify-center w-14 h-14 lg:w-[60px] lg:h-[60px] rounded-full bg-[#25D366] text-white shadow-lg hover:bg-[#20bd5a] transition-transform duration-200 hover:scale-105 cursor-pointer select-none"
      >
        {/* Subtle pulsing ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#25D366]/45 animate-ping"
          style={{ animationDuration: "2.4s" }}
        />
        {/* WhatsApp SVG Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 32"
          fill="currentColor"
          className="relative z-10 w-8 h-8 lg:w-9 lg:h-9"
        >
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.353.615 4.651 1.784 6.675L2.667 29.333l6.835-1.792A13.27 13.27 0 0 0 16.004 29.333c7.364 0 13.333-5.969 13.333-13.333S23.368 2.667 16.004 2.667Zm0 24.417a11.03 11.03 0 0 1-5.636-1.545l-.404-.24-4.056 1.064 1.083-3.953-.263-.419a11.028 11.028 0 0 1-1.693-5.891c0-6.112 4.972-11.083 11.085-11.083 2.961 0 5.744 1.153 7.837 3.248a11.01 11.01 0 0 1 3.246 7.835c0 6.113-4.972 11.084-11.199 11.084Zm6.077-8.303c-.333-.167-1.971-.972-2.276-1.083-.306-.111-.528-.167-.75.167-.222.333-.861 1.083-1.055 1.306-.195.222-.389.25-.722.083-.333-.167-1.407-.519-2.68-1.654-.99-.883-1.659-1.973-1.853-2.306-.195-.333-.021-.513.146-.68.15-.149.333-.389.5-.583.167-.195.222-.333.333-.556.111-.222.056-.417-.028-.583-.083-.167-.75-1.806-1.028-2.473-.271-.65-.546-.562-.75-.572-.194-.01-.417-.012-.639-.012a1.224 1.224 0 0 0-.889.417c-.306.333-1.167 1.139-1.167 2.778s1.194 3.223 1.361 3.445c.167.222 2.35 3.588 5.694 5.031.795.344 1.416.549 1.9.703.799.254 1.526.218 2.1.132.641-.096 1.971-.806 2.249-1.584.278-.778.278-1.445.194-1.584-.083-.139-.305-.222-.638-.389Z" />
        </svg>
      </a>
    </>
  )
}
