import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import Navigation from "@/components/navigation";

/**
 * Root layout component for the Next.js 16 App Router.
 * This layout wraps all pages in the application and provides:
 * - HTML structure and metadata
 * - Global font configuration
 * - Navigation header
 * - Main content area
 *
 * @see https://nextjs.org/docs/app/building-your-application/routing/pages-and-layouts
 */

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Controle de Estoque",
    template: "%s | Controle de Estoque",
  },
  description: "Sistema completo de controle de estoque com gerenciamento de produtos, categorias, usuários e vendas",
  keywords: ["estoque", "inventário", "produtos", "vendas", "categorias", "controle"],
  authors: [{ name: "Controle de Estoque Team" }],
  applicationName: "Controle de Estoque",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="min-h-screen bg-neutral-50 font-sans antialiased">
        <div className="flex min-h-screen flex-col">
          {/* Navigation header */}
          <Navigation />

          {/* Main content area */}
          <main className="flex-1">
            {children}
          </main>

          {/* Optional footer */}
          <footer className="border-t border-neutral-200 bg-white py-6 mt-auto">
            <div className="container">
              <p className="text-center text-sm text-neutral-600">
                © {new Date().getFullYear()} Controle de Estoque. Todos os direitos reservados.
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
