import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./mobile.css";
import { Toaster } from "react-hot-toast";

import Navbar from "@/components/Navbar";
import SecondFactorGate from '@/components/SecondFactorGate';
import CartSync from "@/components/CartSync";
import { StorePricing } from '@/components/StorePricing';
import Footer from "@/components/Footer";

import AccessibilityWidget from "@/components/AccessibilityWidget";
import VLibrasWidget from "@/components/VLibrasWidget";
import { getSiteUrl } from "@/lib/site";
import MobileNavigation from '@/components/MobileNavigation';
import AppRuntime from '@/components/AppRuntime';
import BackNavigation from '@/components/BackNavigation';
import WhatsAppIcon from '@/components/WhatsAppIcon';

const inter = Inter({ subsets: ["latin"] });
const siteName = "Ozonteck Recife";
const siteTitle = siteName;
const siteDescription = "Cosméticos, cuidados capilares e produtos ozonizados com atendimento de Rogério André em Recife. Consulte os produtos e as opções de entrega ou retirada.";
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#064e49', interactiveWidget: 'resizes-content' };

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: siteTitle,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  icons: { icon: [{ url: '/brand-icon.png', type: 'image/png', sizes: '192x192' }], apple: '/app-icons/apple-180.png' },
  applicationName: siteName,
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Ozonteck', statusBarStyle: 'default' },
  category: "ecommerce",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName,
    title: siteTitle,
    description: siteDescription,
    images: [{ url: '/brand-share.png', width: 1200, height: 630, alt: 'Ozonteck Recife — produtos e atendimento com Rogério André' }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ['/brand-share.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'WebSite',
          name: siteName, alternateName: ['Ozonteck', 'Ozonteck Recife — Rogério André'],
          url: getSiteUrl().toString(), inLanguage: 'pt-BR',
        }).replace(/</g, '\\u003c') }} />
        <BackNavigation />
        <SecondFactorGate>
        <StorePricing>
        <CartSync />
        <MobileNavigation />
        <Navbar />
        <AppRuntime />
        {process.env.NEXT_PUBLIC_PAYMENT_SANDBOX === 'true' && (
          <div role="status" className="border-b border-amber-300 bg-amber-50 px-5 py-3 text-center text-sm font-semibold text-amber-950">
            Ambiente de teste. Sem compra ou entrega real. Use apenas cartão e dados fictícios de teste. Somente o produto TESTE-001 pode ser pago.
          </div>
        )}

        {children}

        <Footer />


        {/* ========================================= */}
        {/* WIDGETS GLOBAIS DE TELA                   */}
        {/* ========================================= */}

        {/* 1. Novo Painel de Acessibilidade (Fixo à esquerda) */}
        <AccessibilityWidget />

        {/* 2. Plugin VLibras Governamental */}
        <VLibrasWidget />

        {/* 3. WhatsApp Oficial Ozonteck */}
        <a
          href="https://wa.me/5581981472684"
          target="_blank"
          rel="noopener noreferrer"
          className="app-whatsapp fixed bottom-6 right-5 sm:right-6 z-[60] flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#1da851] text-white rounded-full shadow-[0_10px_35px_rgba(37,211,102,0.4)] transition-transform hover:scale-110"
          title="Fale conosco no WhatsApp"
          aria-label="Fale conosco no WhatsApp"
          draggable={false}
        >
          <WhatsAppIcon size={28} />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-200 border-2 border-white rounded-full animate-pulse"></span>
        </a>

        </StorePricing>
        </SecondFactorGate>
        <Toaster
          position="top-center"
          toastOptions={{
            style: { background: '#334155', color: '#fff', fontWeight: 'bold', fontSize: '14px', borderRadius: '100px' },
            success: { style: { background: '#0D9488' } },
            error: { style: { background: '#E11D48' } },
          }}
        />
      </body>
    </html>
  );
}
