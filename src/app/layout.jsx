import "./globals.css";
import { Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import TooltipLayer from "@/components/ui/TooltipLayer";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Salida",
  description: "Your place to watch the latest and greatest anime!",
  icons: {
    icon: "/icon.svg",
  },
};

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
              <main className="flex-grow container mx-auto px-4">{children}</main>
              <Footer />
            </div>
          </div>
        <TooltipLayer />
      </body>
    </html>
  );
}
