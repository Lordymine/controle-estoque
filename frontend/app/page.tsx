"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Package,
  Users,
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Search,
  Bell,
  Box,
  LayoutGrid,
  Loader2
} from "lucide-react";
import { api } from "@/lib/api";

interface Stats {
  totalProducts: number;
  totalCategories: number;
  totalUsers: number;
  totalSales: number;
  lowStockProducts: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
    totalSales: 0,
    lowStockProducts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        setError(null);

        // Fetch all data in parallel
        const [products, categories, users, sales] = await Promise.all([
          api.products.list(),
          api.categories.list(),
          api.users.list(),
          api.sales.list(),
        ]);

        // Calculate low stock products (stock < 10)
        const lowStockCount = products.filter(p => p.stockQuantity < 10).length;

        setStats({
          totalProducts: products.length,
          totalCategories: categories.length,
          totalUsers: users.length,
          totalSales: sales.length,
          lowStockProducts: lowStockCount,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erro ao carregar estatísticas";
        setError(message);
        console.error("Error loading dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  // Dashboard cards with dynamic counts
  const dashboardCards = [
    {
      title: "Produtos",
      label: "Catálogo Geral",
      description: "Gerencie itens, preços e níveis de reposição.",
      href: "/products",
      icon: Package,
      color: "from-blue-500 to-indigo-600",
      count: stats.totalProducts,
    },
    {
      title: "Categorias",
      label: "Organização",
      description: "Estruture seu estoque por grupos lógicos.",
      href: "/categories",
      icon: LayoutGrid,
      color: "from-purple-500 to-pink-600",
      count: stats.totalCategories,
    },
    {
      title: "Vendas",
      label: "Movimentação",
      description: "Acompanhe pedidos e fluxo de caixa diário.",
      href: "/sales",
      icon: ShoppingCart,
      color: "from-emerald-500 to-teal-600",
      count: stats.totalSales,
    },
    {
      title: "Equipe",
      label: "Permissões",
      description: "Gerencie quem tem acesso ao sistema.",
      href: "/users",
      icon: Users,
      color: "from-orange-500 to-amber-600",
      count: stats.totalUsers,
    },
  ];

  return (
    <div className="relative min-h-screen pb-20">
      {/* Background Decorative Element */}
      <div className="absolute top-0 left-1/2 -z-10 h-[500px] w-full -translate-x-1/2 overflow-hidden opacity-20 blur-[100px]">
        <div className="absolute top-0 left-1/4 h-64 w-64 rounded-full bg-primary-500" />
        <div className="absolute top-20 right-1/4 h-80 w-80 rounded-full bg-accent-500" />
      </div>

      <div className="container pt-8 md:pt-12">
        {/* Header Section */}
        <section className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="animate-slide-in-top">
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 md:text-5xl">
              Boa tarde, <span className="text-gradient">Administrador</span>
            </h1>
            <p className="mt-3 max-w-xl text-lg text-neutral-500">
              Aqui está o panorama geral do seu estoque hoje. Tudo parece estar em ordem.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="flex h-12 items-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-neutral-700 shadow-sm border border-neutral-200 transition-all hover:bg-neutral-50">
              <Search className="h-4 w-4" />
              <span>Buscar</span>
            </button>
            <button className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-neutral-700 shadow-sm border border-neutral-200 transition-all hover:bg-neutral-50">
              <Bell className="h-5 w-5" />
              <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-error ring-2 ring-white" />
            </button>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            <div className="col-span-full flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
              <span className="ml-3 text-neutral-500">Carregando estatísticas...</span>
            </div>
          ) : error ? (
            <div className="col-span-full rounded-2xl bg-error-50 border border-error-200 p-6 text-center">
              <p className="text-error font-medium">{error}</p>
            </div>
          ) : (
            <>
              <CompactStatCard
                title="Itens no Estoque"
                value={stats.totalProducts.toString()}
                trend="Total"
                isPositive={true}
                icon={Box}
              />
              <CompactStatCard
                title="Categorias"
                value={stats.totalCategories.toString()}
                trend="Total"
                isPositive={true}
                icon={LayoutGrid}
              />
              <CompactStatCard
                title="Vendas Realizadas"
                value={stats.totalSales.toString()}
                trend="Total"
                isPositive={true}
                icon={ShoppingCart}
              />
              <CompactStatCard
                title="Alertas Reposição"
                value={stats.lowStockProducts.toString()}
                trend={stats.lowStockProducts > 0 ? "Atenção" : "OK"}
                isPositive={stats.lowStockProducts === 0}
                icon={Package}
                isWarning={stats.lowStockProducts > 0}
              />
            </>
          )}
        </section>

        {/* Main Navigation Modules */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-neutral-900">Módulos do Sistema</h2>
            <Link href="/reports" className="text-sm font-medium text-primary-600 hover:underline">
              Ver relatórios completos
            </Link>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {dashboardCards.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={idx}
                    href={card.href}
                    className="group relative flex flex-col overflow-hidden rounded-3xl bg-white border border-neutral-200 p-6 shadow-premium transition-all duration-300 hover:shadow-premium-hover hover:-translate-y-1"
                  >
                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-lg shadow-indigo-100`}>
                      <Icon className="h-6 w-6" />
                    </div>

                    <div className="absolute top-4 right-6 text-2xl font-black text-neutral-100 group-hover:text-neutral-200 transition-colors">
                      {card.count.toString().padStart(2, '0')}
                    </div>

                    <h3 className="text-lg font-bold text-neutral-900">{card.title}</h3>
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">{card.label}</span>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                      {card.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 text-sm font-bold text-primary-600 opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1">
                      Acessar módulo
                      <Plus className="h-4 w-4" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick Actions Footer */}
        <section className="mt-12 rounded-[2.5rem] bg-neutral-900 p-8 text-white shadow-2xl md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 h-full w-1/3 bg-gradient-to-l from-primary-600/20 to-transparent pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center justify-between gap-8 md:flex-row">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">Precisa listar algo novo?</h2>
              <p className="mt-2 text-neutral-400">Atalhos rápidos para as funções mais utilizadas do sistema.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <QuickActionBtn href="/products/new" label="Novo Produto" isPrimary />
              <QuickActionBtn href="/sales/new" label="Nova Venda" />
              <QuickActionBtn href="/users/new" label="Configurações" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function CompactStatCard({ title, value, trend, isPositive, icon: Icon, isWarning = false }: any) {
  return (
    <div className={cn(
      "rounded-2xl bg-white p-5 shadow-premium border transition-colors",
      isWarning ? "border-warning/30 bg-warning/5" : "border-neutral-100"
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-neutral-900">{value}</p>
        </div>
        <div className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          isWarning ? "bg-warning/20 text-warning" : "bg-neutral-50 text-neutral-400"
        )}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5">
        {isPositive ? (
          <ArrowUpRight className="h-4 w-4 text-success" />
        ) : (
          <ArrowDownRight className="h-4 w-4 text-error" />
        )}
        <span className={cn(
          "text-xs font-bold",
          isPositive ? "text-success" : "text-error"
        )}>
          {trend}
        </span>
        <span className="text-[10px] uppercase font-bold text-neutral-400">vs período anterior</span>
      </div>
    </div>
  );
}

function QuickActionBtn({ href, label, isPrimary = false }: any) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-2xl px-6 py-3 text-sm font-bold transition-all hover:scale-105 active:scale-95",
        isPrimary
          ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30 hover:bg-primary-600"
          : "bg-white/10 text-white hover:bg-white/20 backdrop-blur-md"
      )}
    >
      {label}
    </Link>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
