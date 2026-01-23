import Link from "next/link";
import { Package, Tags, Users, ShoppingCart, TrendingUp, TrendingDown } from "lucide-react";

/**
 * Dashboard home page for the inventory control system.
 * Displays quick links to main sections and overview statistics.
 *
 * This is a server component by default (Next.js 16 App Router).
 * Data fetching should be done here or in a separate server component.
 */

export default function HomePage() {
  // TODO: Fetch real statistics from API
  // const stats = await getDashboardStats();

  const stats = {
    totalProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
    totalSales: 0,
    lowStockProducts: 0,
  };

  const navigationLinks = [
    {
      title: "Produtos",
      description: "Gerenciar catálogo de produtos com preços de compra e venda",
      href: "/products",
      icon: Package,
      color: "bg-primary-50 text-primary-700 border-primary-200",
      stats: `${stats.totalProducts} produtos`,
    },
    {
      title: "Categorias",
      description: "Organizar produtos em categorias",
      href: "/categories",
      icon: Tags,
      color: "bg-secondary-50 text-secondary-700 border-secondary-200",
      stats: `${stats.totalCategories} categorias`,
    },
    {
      title: "Usuários",
      description: "Gerenciar usuários do sistema",
      href: "/users",
      icon: Users,
      color: "bg-info-50 text-info-700 border-info-200",
      stats: `${stats.totalUsers} usuários`,
    },
    {
      title: "Vendas",
      description: "Registrar e acompanhar vendas",
      href: "/sales",
      icon: ShoppingCart,
      color: "bg-success-50 text-success-700 border-success-200",
      stats: `${stats.totalSales} vendas`,
    },
  ];

  return (
    <div className="container py-8">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-neutral-900">
          Controle de Estoque
        </h1>
        <p className="mt-2 text-lg text-neutral-600">
          Sistema completo de gerenciamento de inventário
        </p>
      </div>

      {/* Quick stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total de Produtos"
          value={stats.totalProducts}
          icon={Package}
          trend={null}
        />
        <StatCard
          title="Categorias"
          value={stats.totalCategories}
          icon={Tags}
          trend={null}
        />
        <StatCard
          title="Usuários"
          value={stats.totalUsers}
          icon={Users}
          trend={null}
        />
        <StatCard
          title="Vendas"
          value={stats.totalSales}
          icon={ShoppingCart}
          trend={null}
        />
      </div>

      {/* Low stock alert */}
      {stats.lowStockProducts > 0 && (
        <div className="mb-8 rounded-lg border-2 border-warning-200 bg-warning-50 p-4">
          <div className="flex items-center gap-3">
            <TrendingDown className="h-5 w-5 text-warning-700" />
            <div>
              <h3 className="font-semibold text-warning-900">
                Alerta de Estoque Baixo
              </h3>
              <p className="text-sm text-warning-700">
                {stats.lowStockProducts} produtos com estoque abaixo do mínimo
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation cards */}
      <div className="grid gap-6 sm:grid-cols-2">
        {navigationLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group block rounded-lg border-2 border-neutral-200 bg-white p-6 transition-all hover:border-primary-300 hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <div className={`rounded-lg border p-3 ${link.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-neutral-900 group-hover:text-primary-700">
                    {link.title}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    {link.description}
                  </p>
                  <p className="mt-2 text-xs font-medium text-neutral-500">
                    {link.stats}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick actions */}
      <div className="mt-8 rounded-lg bg-neutral-100 p-6">
        <h2 className="text-lg font-semibold text-neutral-900">Ações Rápidas</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <QuickActionButton href="/products/new" label="Novo Produto" />
          <QuickActionButton href="/categories/new" label="Nova Categoria" />
          <QuickActionButton href="/users/new" label="Novo Usuário" />
          <QuickActionButton href="/sales/new" label="Nova Venda" />
        </div>
      </div>
    </div>
  );
}

/**
 * Stat card component for dashboard statistics.
 */
function StatCard({
  title,
  value,
  icon: Icon,
  trend,
}: {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  trend: "up" | "down" | null;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-neutral-900">{value}</p>
        </div>
        <div className="rounded-lg bg-neutral-100 p-3">
          <Icon className="h-6 w-6 text-neutral-600" />
        </div>
      </div>
      {trend && (
        <div className="mt-3 flex items-center gap-1 text-sm">
          {trend === "up" ? (
            <TrendingUp className="h-4 w-4 text-success-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-error-600" />
          )}
          <span className={trend === "up" ? "text-success-600" : "text-error-600"}>
            {trend === "up" ? "+12%" : "-5%"}
          </span>
          <span className="text-neutral-600">vs mês anterior</span>
        </div>
      )}
    </div>
  );
}

/**
 * Quick action button component.
 */
function QuickActionButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
    >
      {label}
    </Link>
  );
}
