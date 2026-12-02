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

const inter = Inter({ subsets: ["latin"] });
const siteName = "Ozonteck Recife";
const siteTitle = `${siteName} | Produtos e atendimento com Rogério André`;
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
          name: siteName, alternateName: 'Ozonteck Recife — Rogério André',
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
        >
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.82 9.82 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
          </svg>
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
