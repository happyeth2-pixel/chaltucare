import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Loader, loaderScript } from "@/components/layout/Loader";
import { getSession } from "@/lib/auth";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["400", "600", "700", "800"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz", "SOFT"] });

export const metadata: Metadata = {
  title: { default: "ChaltuCare — See a doctor from your phone", template: "%s · ChaltuCare" },
  description: "Talk privately with Dr. Chaltu Regassa, gynecologist with 15+ years of experience — by chat, voice or video, from your phone.",
  applicationName: "ChaltuCare",
  appleWebApp: { capable: true, title: "ChaltuCare", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#f8f7f3", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    <html lang="en" className={`${nunito.variable} ${fraunces.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loaderScript }} />
        <link rel="preload" as="image" href="/brand/mark-512.webp" type="image/webp" />
      </head>
      <body className="flex min-h-full flex-col">
        <Loader />
        <SiteHeader />
        <main className={`flex-1 ${session ? "has-tabbar" : ""}`}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
