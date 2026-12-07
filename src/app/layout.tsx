import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { Providers } from "@/app/providers";
import { ServiceWorker } from "@/components/ServiceWorker";
import { ViewportLock } from "@/components/ViewportLock";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Keveky App",
  title: {
    default: "Keveky App — Las películas que te recomiendan",
    template: "%s · Keveky App",
  },
  description:
    "Guarda las películas que te recomiendan, marca las que ya viste y deja que Keveky elija una al azar cuando no sepas qué ver.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Keveky",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#14181c",
};

const themeScript = `(function(){try{var p=localStorage.getItem("keveky.theme")||"system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.lang=localStorage.getItem("keveky.locale")==="en"?"en":"es";var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute("content",d?"#14181c":"#f7f5f0")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${sourceSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Providers>{children}</Providers>
        <ViewportLock />
        <ServiceWorker />
      </body>
    </html>
  );
}
