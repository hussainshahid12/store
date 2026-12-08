import { Inter } from "next/font/google";
import "./globals.css";
import ReduxProvider from "../../lib/ReduxProvider";
import { AuthProvider } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { QuickViewProvider } from "@/context/QuickViewContext";
import Notifications from "@/components/notify/Notifications";
import BackToTop from "@/components/BackToTop";
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION } from "@/lib/seo";

// One font family for the whole site: Inter (headings, body, prices, numbers).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Quality products, fast delivery`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["online shopping", "Pakistan", "electronics", "fashion", "home", "deals", "Pak Bazar"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_PK",
    url: "/",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/my_logo.png", alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/my_logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, colorScheme: "light" };

// Site-wide structured data: lets Google show the brand + a sitelinks search box.
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/my_logo.png` },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd).replace(/</g, "\\u003c") }}
        />
        <ReduxProvider>
          <AuthProvider>
            <WishlistProvider>
              <QuickViewProvider>{children}</QuickViewProvider>
            </WishlistProvider>
          </AuthProvider>
          <Notifications />
          <BackToTop />
        </ReduxProvider>
    
      </body>
    </html>
  );
}
