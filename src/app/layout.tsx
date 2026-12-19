import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_Ethiopic, Noto_Serif_Ethiopic, Nunito } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Loader, loaderScript } from "@/components/layout/Loader";
import { getSession } from "@/lib/auth";
import { getI18n, getUsdRate } from "@/lib/i18n/server";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT"] });
// Amharic script. Only downloaded when Ethiopic letters are on screen (unicode-range), so English pages stay light.
const ethiopic = Noto_Sans_Ethiopic({ variable: "--font-ethiopic", subsets: ["ethiopic"], preload: false });
const ethiopicSerif = Noto_Serif_Ethiopic({ variable: "--font-ethiopic-serif", subsets: ["ethiopic"], preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "ChaltuCare — Online Doctor & Gynecologist in Ethiopia", template: "%s · ChaltuCare" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "online doctor Ethiopia", "telemedicine Ethiopia", "gynecologist Addis Ababa", "online gynecologist",
    "doctor video call Ethiopia", "pregnancy doctor online", "family planning Ethiopia", "women's health Ethiopia",
    "Dr. Chaltu Regassa", "ChaltuCare", "Telebirr doctor", "consult a doctor from your phone",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  openGraph: {
    type: "website", siteName: SITE_NAME, locale: "en_US",
    title: "ChaltuCare — See a doctor from your phone",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "ChaltuCare — See a doctor from your phone", description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false },
  category: "health",
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#f8f7f3", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [session, { locale, t }, usdRate] = await Promise.all([getSession(), getI18n(), getUsdRate()]);
  return (
    <html lang={locale} className={`${nunito.variable} ${fraunces.variable} ${ethiopic.variable} ${ethiopicSerif.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
        <link rel="preload" as="image" href="/brand/mark-512.webp" type="image/webp" />
      </head>
      <body className="flex min-h-full flex-col">
        <I18nProvider locale={locale} t={t} usdRate={usdRate}>
          <Loader tagline={t.loader.tagline} label={t.loader.label} />
          <SiteHeader />
          <main className={`flex-1 ${session ? "has-tabbar" : ""}`}>{children}</main>
          <SiteFooter />
        </I18nProvider>
      </body>
    </html>
  );
}
