"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, ShoppingCart, DollarSign, CreditCard, Receipt } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { api } from "@/services/api"
import type { Sale, Product, Branch } from "@/services/types"
import { SaleForm } from "@/components/sales/sale-form"

export default function SalesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sales, setSales] = useState<Sale[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedBranch, setSelectedBranch] = useState<string>("all")
  const [saleDialogOpen, setSaleDialogOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [salesData, productsData, branchesData] = await Promise.all([
          api.getSales(),
          api.getProducts(),
          api.getBranches(),
        ])
        setSales(salesData)
        setProducts(productsData)
        setBranches(branchesData)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredSales = sales.filter((sale) => {
    const matchesSearch = sale.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesBranch = selectedBranch === "all" || sale.branchId === selectedBranch
    return matchesSearch && matchesBranch
  })

  const getBranchName = (branchId: string) => {
    const branch = branches.find((b) => b.id === branchId)
    return branch?.name || "Sucursal no encontrada"
  }

  const handleSaleSubmit = async (saleData: any) => {
    try {
      const newSale = await api.createSale(saleData)
      setSales([newSale, ...sales])
      setSaleDialogOpen(false)
    } catch (error) {
      console.error("Error creating sale:", error)
    }
  }

  const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0)
  const todaySales = sales.filter((sale) => {
    const today = new Date().toDateString()
    const saleDate = new Date(sale.createdAt).toDateString()
    return today === saleDate
  })
  const todayTotal = todaySales.reduce((sum, sale) => sum + sale.total, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando ventas...</p>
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
          title="Gestión de Ventas"
          description="Registra ventas y consulta el historial"
          setSidebarOpen={setSidebarOpen}
        />

        <main className="p-4 lg:p-6 space-y-6">
          {/* Sales stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ventas Totales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${totalSales.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">{sales.length} ventas registradas</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ventas Hoy</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${todayTotal.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">{todaySales.length} ventas hoy</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
                <Receipt className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${sales.length > 0 ? Math.round(totalSales / sales.length).toLocaleString() : 0}
                </div>
                <p className="text-xs text-muted-foreground">Por venta</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Método Preferido</CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Tarjeta</div>
                <p className="text-xs text-muted-foreground">Más usado</p>
              </CardContent>
            </Card>
          </div>

          {/* Sales header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Buscar por cliente..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">Todas las sucursales</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
            <Dialog open={saleDialogOpen} onOpenChange={setSaleDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Nueva Venta
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Registrar Nueva Venta</DialogTitle>
                  <DialogDescription>Completa la información de la venta y los productos vendidos.</DialogDescription>
                </DialogHeader>
                <SaleForm products={products} branches={branches} onSubmit={handleSaleSubmit} />
              </DialogContent>
            </Dialog>
          </div>

          {/* Sales table */}
          <Card>
            <CardHeader>
              <CardTitle>Historial de Ventas</CardTitle>
              <CardDescription>{filteredSales.length} ventas encontradas</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Sucursal</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Pago</TableHead>
                    <TableHead>Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.map((sale) => (
                    <TableRow key={sale.id}>
                      <TableCell>
                        {new Date(sale.createdAt).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{sale.customerName}</div>
                          {sale.customerEmail && (
                            <div className="text-sm text-muted-foreground">{sale.customerEmail}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{getBranchName(sale.branchId)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {sale.items.length} producto{sale.items.length !== 1 ? "s" : ""}
                          <div className="text-xs text-muted-foreground">
                            {sale.items.reduce((sum, item) => sum + item.quantity, 0)} unidades
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">${sale.total.toLocaleString()}</div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            sale.paymentMethod === "efectivo"
                              ? "border-green-200 text-green-800"
                              : sale.paymentMethod === "tarjeta"
                                ? "border-blue-200 text-blue-800"
                                : "border-purple-200 text-purple-800"
                          }
                        >
                          {sale.paymentMethod === "efectivo"
                            ? "Efectivo"
                            : sale.paymentMethod === "tarjeta"
                              ? "Tarjeta"
                              : "Transferencia"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            sale.status === "completada"
                              ? "default"
                              : sale.status === "pendiente"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {sale.status === "completada"
                            ? "Completada"
                            : sale.status === "pendiente"
                              ? "Pendiente"
                              : "Cancelada"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
