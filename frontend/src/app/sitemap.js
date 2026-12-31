const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://garasi-u.vercel.app"
).replace(/\/+$/, "");

export default function sitemap() {
  const lastModified = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/sign-in`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/sign-up`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
