import type { Metadata, Viewport } from "next";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import "./globals.css";
import { themeScript } from "@/components/layout/ThemeToggle";
import { ServiceWorker } from "@/components/layout/ServiceWorker";

// Alegreya tem desenho caligráfico e humano, com acentos bem resolvidos
// para o português; a versão sem serifa da mesma família fica no texto corrido
const alegreya = Alegreya({
  subsets: ["latin"],
  variable: "--font-alegreya",
});

const alegreyaSans = Alegreya_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  variable: "--font-alegreya-sans",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Portal de Missões Indígenas",
    template: "%s · Missões Indígenas",
  },
  description:
    "Acompanhe missionários, pedidos de oração e atualizações do trabalho entre os povos indígenas.",
  applicationName: "Missões Indígenas",
  keywords: ["missões indígenas", "missionários", "povos indígenas", "pedidos de oração", "evangelho", "missões"],
  icons: { apple: "/icons/180" },
  appleWebApp: { capable: true, title: "Missões Indígenas", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  twitter: { card: "summary_large_image" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Portal de Missões Indígenas",
    title: "Portal de Missões Indígenas",
    description:
      "Acompanhe missionários, pedidos de oração e atualizações do trabalho entre os povos indígenas.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1a2421",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${alegreya.variable} ${alegreyaSans.variable} h-full scroll-smooth`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground antialiased">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
