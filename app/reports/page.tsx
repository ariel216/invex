"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CalendarDays, Download, BarChart3, TrendingUp, Building, Package } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { api } from "@/services/api"
import type { Sale, Product, Branch, Category, DashboardStats } from "@/services/types"

export default function ReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, salesData, productsData, branchesData, categoriesData] = await Promise.all([
          api.getDashboardStats(),
          api.getSales(),
          api.getProducts(),
          api.getBranches(),
          api.getCategories(),
        ])
        setStats(statsData)
        setSales(salesData)
        setProducts(productsData)
        setBranches(branchesData)
        setCategories(categoriesData)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredSales = sales.filter((sale) => {
    if (!dateFrom && !dateTo) return true
    const saleDate = new Date(sale.createdAt)
    const fromDate = dateFrom ? new Date(dateFrom) : null
    const toDate = dateTo ? new Date(dateTo) : null

    if (fromDate && saleDate < fromDate) return false
    if (toDate && saleDate > toDate) return false
    return true
  })

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId)
    return category?.name || "Sin categoría"
  }

  const getBranchName = (branchId: string) => {
    const branch = branches.find((b) => b.id === branchId)
    return branch?.name || "Sucursal no encontrada"
  }

  // Calcular productos más vendidos basado en ventas reales
  const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()
  filteredSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const current = productSales.get(item.productId) || { name: item.productName, quantity: 0, revenue: 0 }
      current.quantity += item.quantity
      current.revenue += item.total
      productSales.set(item.productId, current)
    })
  })

  const topProducts = Array.from(productSales.entries())
    .map(([id, data]) => ({ productId: id, ...data }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)

  // Calcular ventas por sucursal
  const branchSales = new Map<string, number>()
  filteredSales.forEach((sale) => {
    const current = branchSales.get(sale.branchId) || 0
    branchSales.set(sale.branchId, current + sale.total)
  })

  const salesByBranch = Array.from(branchSales.entries()).map(([branchId, total]) => ({
    branchId,
    branchName: getBranchName(branchId),
    totalSales: total,
  }))

  // Calcular ventas por categoría
  const categorySales = new Map<string, number>()
  filteredSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (product) {
        const current = categorySales.get(product.categoryId) || 0
        categorySales.set(product.categoryId, current + item.total)
      }
    })
  })

  const salesByCategory = Array.from(categorySales.entries()).map(([categoryId, total]) => ({
    categoryId,
    categoryName: getCategoryName(categoryId),
    totalSales: total,
  }))

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando reportes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="lg:ml-64">
        <Header
          title="Reportes y Análisis"
          description="Analiza el rendimiento de tu negocio"
          setSidebarOpen={setSidebarOpen}
        />

        <main className="p-4 lg:p-6 space-y-6">
          {/* Date filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CalendarDays className="mr-2 h-5 w-5" />
                Filtro por Fechas
              </CardTitle>
              <CardDescription>Selecciona un rango de fechas para generar reportes específicos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <Label htmlFor="dateFrom">Fecha Desde</Label>
                  <Input id="dateFrom" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                </div>
                <div className="flex-1">
                  <Label htmlFor="dateTo">Fecha Hasta</Label>
                  <Input id="dateTo" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDateFrom("")
                      setDateTo("")
                    }}
                  >
                    Limpiar
                  </Button>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Download className="mr-2 h-4 w-4" />
                    Exportar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-[800px]">
              <TabsTrigger value="overview" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Resumen</span>
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>Productos</span>
              </TabsTrigger>
              <TabsTrigger value="branches" className="flex items-center space-x-2">
                <Building className="h-4 w-4" />
                <span>Sucursales</span>
              </TabsTrigger>
              <TabsTrigger value="categories" className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>Categorías</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Overview stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ventas del Período</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${filteredSales.reduce((sum, sale) => sum + sale.total, 0).toLocaleString()}
                    </div>
                    <p className="text-xs text-muted-foreground">{filteredSales.length} ventas</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Productos Vendidos</CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {filteredSales.reduce(
                        (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
                        0,
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">Unidades</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      $
                      {filteredSales.length > 0
                        ? Math.round(
                            filteredSales.reduce((sum, sale) => sum + sale.total, 0) / filteredSales.length,
                          ).toLocaleString()
                        : 0}
                    </div>
                    <p className="text-xs text-muted-foreground">Por venta</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Clientes Únicos</CardTitle>
                    <Building className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {new Set(filteredSales.map((sale) => sale.customerEmail || sale.customerName)).size}
                    </div>
                    <p className="text-xs text-muted-foreground">Diferentes clientes</p>
                  </CardContent>
                </Card>
              </div>

              {/* Payment methods */}
              <Card>
                <CardHeader>
                  <CardTitle>Métodos de Pago</CardTitle>
                  <CardDescription>Distribución de métodos de pago utilizados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {["efectivo", "tarjeta", "transferencia"].map((method) => {
                      const methodSales = filteredSales.filter((sale) => sale.paymentMethod === method)
                      const methodTotal = methodSales.reduce((sum, sale) => sum + sale.total, 0)
                      const percentage =
                        filteredSales.length > 0 ? (methodSales.length / filteredSales.length) * 100 : 0

                      return (
                        <div key={method} className="text-center p-4 bg-muted rounded-lg">
                          <h3 className="font-medium capitalize">{method}</h3>
                          <p className="text-2xl font-bold text-primary mt-2">${methodTotal.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">
                            {methodSales.length} ventas ({percentage.toFixed(1)}%)
                          </p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="products" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Productos Más Vendidos</CardTitle>
                  <CardDescription>
                    Ranking de productos por cantidad vendida en el período seleccionado
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Posición</TableHead>
                        <TableHead>Producto</TableHead>
                        <TableHead>Cantidad Vendida</TableHead>
                        <TableHead>Ingresos</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {topProducts.map((product, index) => (
                        <TableRow key={product.productId}>
                          <TableCell>
                            <Badge variant={index < 3 ? "default" : "secondary"}>#{index + 1}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{product.name}</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{product.quantity} unidades</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">${product.revenue.toLocaleString()}</div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="branches" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ventas por Sucursal</CardTitle>
                  <CardDescription>Rendimiento de cada sucursal en el período seleccionado</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {salesByBranch.map((branch) => {
                      const branchSalesCount = filteredSales.filter((sale) => sale.branchId === branch.branchId).length
                      const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0)
                      const percentage = totalSales > 0 ? (branch.totalSales / totalSales) * 100 : 0

                      return (
                        <div
                          key={branch.branchId}
                          className="flex items-center justify-between p-4 bg-muted rounded-lg"
                        >
                          <div>
                            <h3 className="font-medium">{branch.branchName}</h3>
                            <p className="text-sm text-muted-foreground">{branchSalesCount} ventas</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">${branch.totalSales.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% del total</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="categories" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ventas por Categoría</CardTitle>
                  <CardDescription>Rendimiento de cada categoría de productos</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {salesByCategory.map((category) => {
                      const totalSales = filteredSales.reduce(
                        (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.total, 0),
                        0,
                      )
                      const percentage = totalSales > 0 ? (category.totalSales / totalSales) * 100 : 0

                      return (
                        <div
                          key={category.categoryId}
                          className="flex items-center justify-between p-4 bg-muted rounded-lg"
                        >
                          <div>
                            <h3 className="font-medium">{category.categoryName}</h3>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">${category.totalSales.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% del total</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
