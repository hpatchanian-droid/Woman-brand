import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import { InstallPromptBanner } from "@/components/install-prompt-banner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  title: "Lunara — your cycle, your glow",
  description:
    "Track your cycle, get phase-synced beauty, nutrition and self-care tips, and connect anonymously with your Circle.",
  manifest: "/manifest.json",
  applicationName: "Lunara",
  appleWebApp: { capable: true, title: "Lunara", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#ec4899",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <InstallPromptBanner />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
