import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import LoadingScreen from "@/components/LoadingScreen";
import MaterialSymbols from "@/components/MaterialSymbols";
import { CartProvider } from "@/lib/context/CartContext";
import { AuthProvider } from "@/lib/context/AuthContext";
import { siteName, siteUrl } from "@/lib/site";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins',
});

const logoUrl = "/images/WhatsApp_Image_2026-07-26_at_23.42.00-removebg-preview.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${siteName} | Effortless Comfort`,
  description: "Premium fabrics. Oversized fit. Everyday wear. Effortless style. That's chill.",
  verification: {
    google: "3UmQuQje82VirNgHXQp6WuP6IZsSuUpcFrd38z--yBg",
  },
  openGraph: {
    siteName,
  },
  icons: {
    icon: logoUrl,
    shortcut: logoUrl,
    apple: logoUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`h-full ${poppins.variable}`}>
      <head>
        <link rel="icon" href={logoUrl} type="image/png" />
        <link rel="apple-touch-icon" href={logoUrl} />
      </head>
      <body className="min-h-full flex flex-col font-body-md text-body-md antialiased overflow-x-hidden selection:bg-primary-container selection:text-white bg-texture">
        <LoadingScreen />
        <MaterialSymbols />
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
