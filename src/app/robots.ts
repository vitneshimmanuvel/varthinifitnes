import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://fitroot.in";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/workouts", "/community", "/nutrition", "/membership", "/privacy", "/terms"],
        disallow: ["/dashboard", "/admin", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
