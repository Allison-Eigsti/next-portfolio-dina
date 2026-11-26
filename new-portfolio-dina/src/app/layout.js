import { Inter } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/public-data";
import { absoluteUrl, getDefaultDescription } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata() {
  const settings = await getSettings();
  const siteTitle = settings?.siteTitle || "Portfolio";

  return {
    metadataBase: absoluteUrl("/"),
    title: {
      default: siteTitle,
      template: `%s | ${siteTitle}`,
    },
    description: getDefaultDescription(settings),
    applicationName: siteTitle,
    openGraph: {
      type: "website",
      siteName: siteTitle,
      locale: "en_US",
      url: absoluteUrl("/"),
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">{children}</body>
    </html>
  );
}
