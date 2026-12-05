import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import QueryProvider from "@/src/providers/QueryProvider";
import { AuthProvider } from "@/src/contexts/AuthContext";
import AppLayoutProvider from "@/src/components/layout/AppLayoutProvider";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Khandwa News Portal - Local & Regional News from Khandwa & Nearby Regions",
    template: "%s | Khandwa News Portal",
  },
  description:
    "Khandwa News Portal is your trusted digital news platform for local news, events, breaking updates, politics, education, sports, and business across Khandwa, Nimar, and nearby regions.",
  keywords: [
    "Khandwa News",
    "Khandwa News Portal",
    "Nimar News",
    "Omkareshwar News",
    "Madhya Pradesh Local News",
    "Khandwa Breaking News",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Khandwa News Portal",
    title: "Khandwa News Portal - Local & Regional News",
    description:
      "Latest news, events, breaking updates, and civic stories from Khandwa and nearby regions.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased bg-[#F9FAFB]`}>
        <AuthProvider>
          <QueryProvider>
            <AppLayoutProvider >
              {children}
            </AppLayoutProvider>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
