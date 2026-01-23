"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Package, Tags, Users, ShoppingCart, Home } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Navigation component for the inventory control system.
 * Provides a responsive header with navigation links to all main sections.
 *
 * This is a client component because it uses usePathname() for active link highlighting.
 *
 * Features:
 * - Active link highlighting
 * - Responsive design (mobile-friendly)
 * - Accessible navigation with proper ARIA labels
 * - Clean, modern design using Tailwind v4 and OKLCH colors
 */

const navigationLinks = [
  {
    href: "/",
    label: "Dashboard",
    icon: Home,
    ariaLabel: "Ir para o dashboard",
  },
  {
    href: "/products",
    label: "Produtos",
    icon: Package,
    ariaLabel: "Gerenciar produtos",
  },
  {
    href: "/categories",
    label: "Categorias",
    icon: Tags,
    ariaLabel: "Gerenciar categorias",
  },
  {
    href: "/users",
    label: "Usuários",
    icon: Users,
    ariaLabel: "Gerenciar usuários",
  },
  {
    href: "/sales",
    label: "Vendas",
    icon: ShoppingCart,
    ariaLabel: "Gerenciar vendas",
  },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-sticky border-b border-neutral-200 bg-white shadow-sm">
      <nav className="container" aria-label="Navegação principal">
        <div className="flex h-16 items-center justify-between">
          {/* Logo/Brand */}
          <Link
            href="/"
            className="flex items-center gap-2 transition-colors hover:text-primary-700"
            aria-label="Página inicial do Controle de Estoque"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600">
              <Package className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-neutral-900">
              Controle de Estoque
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-1 md:flex" role="list">
            {navigationLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-label={link.ariaLabel}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile menu button */}
          {/* TODO: Implement mobile menu with dropdown/sheet */}
          <button
            type="button"
            className="rounded-lg p-2 text-neutral-700 hover:bg-neutral-100 md:hidden"
            aria-label="Abrir menu de navegação"
            aria-expanded="false"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {/* TODO: Implement collapsible mobile navigation menu */}
        <div className="border-t border-neutral-200 py-4 md:hidden">
          <ul className="flex flex-col gap-1" role="list">
            {navigationLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-label={link.ariaLabel}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "inline-flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-700"
                        : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
