"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ShoppingBag,
  Package,
  AlertTriangle,
  Users,
  DollarSign,
  BarChart3,
  ShoppingCart,
  Warehouse,
  FileText,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { api } from "@/services/api";
import type { DashboardStats } from "@/services/types";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/layout/sidebar";

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-card border-b border-border p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-card-foreground">
                  Dashboard
                </h1>
                <p className="text-muted-foreground">
                  Resumen general del negocio
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge
                variant="secondary"
                className="bg-secondary text-secondary-foreground"
              >
                En línea
              </Badge>
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <main className="p-4 lg:p-6 space-y-6">
          {/* Stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">
                  Ventas Totales
                </CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  ${stats?.totalSales.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+{stats?.salesGrowth}%</span>{" "}
                  desde el mes pasado
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">
                  Productos Totales
                </CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {stats?.totalProducts}
                </div>
                <p className="text-xs text-muted-foreground">
                  Productos en catálogo
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">
                  Stock Bajo
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">
                  {stats?.lowStockProducts}
                </div>
                <p className="text-xs text-muted-foreground">
                  Productos con stock bajo
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-card-foreground">
                  Órdenes Pendientes
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-card-foreground">
                  {stats?.pendingOrders}
                </div>
                <p className="text-xs text-muted-foreground">
                  Órdenes personalizadas
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts and tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top selling products */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">
                  Productos Más Vendidos
                </CardTitle>
                <CardDescription>Top 3 productos este mes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats?.topSellingProducts.map((product, index) => (
                  <div
                    key={product.productId}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          #{index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-card-foreground">
                          {product.productName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {product.totalSold} vendidos
                        </p>
                      </div>
                    </div>
                    <Progress
                      value={(product.totalSold / 50) * 100}
                      className="w-20"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Sales by branch */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground">
                  Ventas por Sucursal
                </CardTitle>
                <CardDescription>Rendimiento de cada sucursal</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats?.salesByBranch.map((branch) => (
                  <div
                    key={branch.branchId}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-card-foreground">
                        {branch.branchName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ${branch.totalSales.toLocaleString()}
                      </p>
                    </div>
                    <Progress
                      value={
                        (branch.totalSales / (stats?.totalSales || 1)) * 100
                      }
                      className="w-20"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sales by category */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">
                Ventas por Categoría
              </CardTitle>
              <CardDescription>
                Rendimiento de cada categoría de productos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {stats?.salesByCategory.map((category) => (
                  <div
                    key={category.categoryId}
                    className="text-center p-4 bg-muted rounded-lg"
                  >
                    <h3 className="font-medium text-card-foreground">
                      {category.categoryName}
                    </h3>
                    <p className="text-2xl font-bold text-primary mt-2">
                      ${category.totalSales.toLocaleString()}
                    </p>
                    <Progress
                      value={
                        (category.totalSales / (stats?.totalSales || 1)) * 100
                      }
                      className="mt-2"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground">
                Acciones Rápidas
              </CardTitle>
              <CardDescription>
                Accesos directos a funciones principales
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button className="h-20 flex-col space-y-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Package className="h-6 w-6" />
                  <span>Nuevo Producto</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col space-y-2 bg-transparent"
                >
                  <ShoppingCart className="h-6 w-6" />
                  <span>Nueva Venta</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col space-y-2 bg-transparent"
                >
                  <Warehouse className="h-6 w-6" />
                  <span>Entrada Inventario</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex-col space-y-2 bg-transparent"
                >
                  <Users className="h-6 w-6" />
                  <span>Nueva Orden</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
