const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://garasi-u.vercel.app"
).replace(/\/+$/, "");

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/sign-in", "/sign-up"],
      disallow: ["/api/", "/dashboard", "/fuel-log", "/service-log"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
