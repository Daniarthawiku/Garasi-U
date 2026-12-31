import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://garasi-u.vercel.app"
).replace(/\/+$/, "");

const GOOGLE_SITE_VERIFICATION = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const viewport = {
  themeColor: "#0A0D12",
  colorScheme: "dark",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "GarasiU",
  title: {
    default: "GarasiU - Built for the garage. Ready for the road",
    template: "%s | GarasiU",
  },
  description:
    "GarasiU helps car and motorcycle owners track service history, calculate fuel consumption using the full-to-full method, monitor component wear, and quickly populate service logs with AI.",
  keywords: [
    "GarasiU",
    "Garasi U",
    "digital garage",
    "car maintenance log",
    "motorcycle service logbook",
    "full-to-full fuel tracker",
    "km per liter calculator",
    "vehicle service history app",
    "aplikasi catatan servis kendaraan",
    "tracker konsumsi BBM",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "GarasiU",
    title: "GarasiU - Built for the garage. Ready for the road",
    description:
      "Log every service visit, track full-to-full km/L fuel efficiency, and monitor component wear for your cars and motorcycles in one cockpit.",
    images: [
      {
        url: "/img/landing/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "GarasiU digital garage for vehicle service history and fuel analytics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GarasiU - Built for the garage. Ready for the road",
    description:
      "Log every service visit, track full-to-full km/L fuel efficiency, and monitor component wear for your cars and motorcycles in one cockpit.",
    images: ["/img/landing/og-cover.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(GOOGLE_SITE_VERIFICATION
    ? { verification: { google: GOOGLE_SITE_VERIFICATION } }
    : {}),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "GarasiU",
      alternateName: ["Garasi U", "Garasi-U"],
      inLanguage: "en",
      description:
        "Digital garage web app for tracking car and motorcycle service history, full-to-full fuel efficiency, and component wear.",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: "GarasiU",
      alternateName: ["Garasi U", "Garasi-U"],
      url: SITE_URL,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      inLanguage: "en",
      description:
        "Track service history, component wear intervals, and full-to-full fuel analytics for cars and motorcycles in one cockpit.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrains.variable} ${jakarta.variable} h-full`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
