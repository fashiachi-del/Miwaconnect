import type { Metadata } from "next";
import { Bodoni_Moda } from "next/font/google";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  siteJsonLd,
} from "@/lib/seo";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// `metadataBase` turns the relative canonical and image paths on every page into
// absolute URLs, so the same code is correct on localhost, a preview and the
// cPanel host. Page titles are templated, so a page only names itself.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  category: "agriculture",
  alternates: { canonical: "/" },
  // Search Console URL-prefix property for https://miwaconnect.atihhub.com/.
  // Google renders this as <meta name="google-site-verification" ...>.
  verification: { google: "I2vqmpYpbIr-KXHQ_rUWfTtldaghkaqewESCF72PZx0" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_KE",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/logo.webp",
        width: 1024,
        height: 1024,
        alt: `${SITE_NAME} — cane prices, lorry bookings and weighbridge payouts`,
      },
    ],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/logo.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bodoni.variable} h-full antialiased`}
    >
      <head>
        {/* Applies the saved theme before first paint so dark mode never flashes white. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {/* Site-wide identity for search engines. JSON.stringify escapes the
            payload, and `<` is escaped again so a future string can never close
            the script tag (see node_modules/next/dist/docs .../json-ld.md). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
