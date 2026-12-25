import "./globals.css";
import { Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import TooltipLayer from "@/components/ui/TooltipLayer";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: Find Your Next Anime`, template: `%s | ${SITE_NAME}` },
  description: "Browse trending, popular and upcoming anime, read reviews and keep your own list.",
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  openGraph: { siteName: SITE_NAME, type: "website", url: "/" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: SITE_NAME, statusBarStyle: "black" },
};

export const viewport = { themeColor: "#000000" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://media.kitsu.app" />
      </head>
      <body className={`${inter.className} bg-gray-900 text-white`}>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <Sidebar />
            <div className="flex flex-grow flex-col md:pl-20">
              {/* At least a screen tall, so the footer never shows first while a page loads */}
              <main className="container mx-auto min-h-dvh flex-grow px-4">{children}</main>
              <Footer />
            </div>
          </div>
        <TooltipLayer />
      </body>
    </html>
  );
}
