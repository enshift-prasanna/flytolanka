import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/my-bookings", "/sign-in", "/sign-up"],
      },
    ],
    sitemap: "https://flytolanka.com/sitemap.xml",
    host: "https://flytolanka.com",
  };
}
