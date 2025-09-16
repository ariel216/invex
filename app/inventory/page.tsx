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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Search, TrendingUp, TrendingDown, Package, Warehouse, AlertTriangle } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { api } from "@/services/api"
import type { Product, InventoryMovement, Warehouse as WarehouseType } from "@/services/types"
import { InventoryMovementForm } from "@/components/inventory/inventory-movement-form"

export default function InventoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [movementDialogOpen, setMovementDialogOpen] = useState(false)
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("all")

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productsData, movementsData, warehousesData] = await Promise.all([
          api.getProducts(),
          api.getInventoryMovements(),
          api.getWarehouses(),
        ])
        setProducts(productsData)
        setMovements(movementsData)
        setWarehouses(warehousesData)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredProducts = products.filter((product) => product.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const filteredMovements = movements.filter((movement) => {
    const product = products.find((p) => p.id === movement.productId)
    const matchesSearch = product?.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesWarehouse = selectedWarehouse === "all" || movement.warehouseId === selectedWarehouse
    return matchesSearch && matchesWarehouse
  })

  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    return product?.name || "Producto no encontrado"
  }

  const getWarehouseName = (warehouseId: string) => {
    const warehouse = warehouses.find((w) => w.id === warehouseId)
    return warehouse?.name || "Almacén no encontrado"
  }

  const handleMovementSubmit = async (movementData: any) => {
    try {
      const newMovement = await api.createInventoryMovement(movementData)
      setMovements([newMovement, ...movements])
      setMovementDialogOpen(false)
    } catch (error) {
      console.error("Error creating movement:", error)
    }
  }

  const lowStockProducts = products.filter((p) => p.stock < 10)
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
  const totalEntries = movements.filter((m) => m.type === "entrada").reduce((sum, m) => sum + m.quantity, 0)
  const totalExits = movements.filter((m) => m.type === "salida").reduce((sum, m) => sum + m.quantity, 0)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando inventario...</p>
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
          title="Gestión de Inventario"
          description="Controla el stock y movimientos de tus productos"
          setSidebarOpen={setSidebarOpen}
        />

        <main className="p-4 lg:p-6 space-y-6">
          <Tabs defaultValue="stock" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 lg:w-[600px]">
              <TabsTrigger value="stock" className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>Stock Actual</span>
              </TabsTrigger>
              <TabsTrigger value="movements" className="flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>Movimientos</span>
              </TabsTrigger>
              <TabsTrigger value="warehouses" className="flex items-center space-x-2">
                <Warehouse className="h-4 w-4" />
                <span>Almacenes</span>
              </TabsTrigger>
            </TabsList>

            {/* Inventory stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Stock Total</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalStock}</div>
                  <p className="text-xs text-muted-foreground">Unidades en inventario</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Entradas</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{totalEntries}</div>
                  <p className="text-xs text-muted-foreground">Este mes</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Salidas</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{totalExits}</div>
                  <p className="text-xs text-muted-foreground">Este mes</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">{lowStockProducts.length}</div>
                  <p className="text-xs text-muted-foreground">Productos críticos</p>
                </CardContent>
              </Card>
            </div>

            <TabsContent value="stock" className="space-y-6">
              {/* Stock header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Buscar productos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Dialog open={movementDialogOpen} onOpenChange={setMovementDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="mr-2 h-4 w-4" />
                      Registrar Movimiento
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Registrar Movimiento de Inventario</DialogTitle>
                      <DialogDescription>Registra una entrada o salida de productos del almacén.</DialogDescription>
                    </DialogHeader>
                    <InventoryMovementForm
                      products={products}
                      warehouses={warehouses}
                      onSubmit={handleMovementSubmit}
                    />
                  </DialogContent>
                </Dialog>
              </div>

              {/* Low stock alert */}
              {lowStockProducts.length > 0 && (
                <Card className="border-destructive/50 bg-destructive/5">
                  <CardHeader>
                    <CardTitle className="text-destructive flex items-center">
                      <AlertTriangle className="mr-2 h-5 w-5" />
                      Productos con Stock Bajo
                    </CardTitle>
                    <CardDescription>Los siguientes productos necesitan reabastecimiento</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {lowStockProducts.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between p-3 bg-background rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">Stock: {product.stock}</p>
                          </div>
                          <Badge variant="destructive">{product.stock}</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Stock table */}
              <Card>
                <CardHeader>
                  <CardTitle>Stock de Productos</CardTitle>
                  <CardDescription>{filteredProducts.length} productos encontrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead>Stock Actual</TableHead>
                        <TableHead>Precio</TableHead>
                        <TableHead>Valor Total</TableHead>
                        <TableHead>Estado</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center">
                                <Package className="h-5 w-5 text-muted-foreground" />
                              </div>
                              <div>
                                <div className="font-medium">{product.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {product.description.substring(0, 30)}...
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className={product.stock < 10 ? "text-destructive font-medium" : "font-medium"}>
                              {product.stock}
                            </span>
                          </TableCell>
                          <TableCell>${product.price.toLocaleString()}</TableCell>
                          <TableCell>${(product.stock * product.price).toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                product.stock === 0 ? "destructive" : product.stock < 10 ? "secondary" : "default"
                              }
                            >
                              {product.stock === 0 ? "Agotado" : product.stock < 10 ? "Stock Bajo" : "Disponible"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movements" className="space-y-6">
              {/* Movements header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Buscar movimientos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <select
                    value={selectedWarehouse}
                    onChange={(e) => setSelectedWarehouse(e.target.value)}
                    className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                  >
                    <option value="all">Todos los almacenes</option>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Movements table */}
              <Card>
                <CardHeader>
                  <CardTitle>Historial de Movimientos</CardTitle>
                  <CardDescription>{filteredMovements.length} movimientos encontrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Producto</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Cantidad</TableHead>
                        <TableHead>Almacén</TableHead>
                        <TableHead>Motivo</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMovements.map((movement) => (
                        <TableRow key={movement.id}>
                          <TableCell>
                            {new Date(movement.createdAt).toLocaleDateString("es-ES", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{getProductName(movement.productId)}</div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={movement.type === "entrada" ? "default" : "secondary"}
                              className={
                                movement.type === "entrada"
                                  ? "bg-green-100 text-green-800 hover:bg-green-100"
                                  : "bg-red-100 text-red-800 hover:bg-red-100"
                              }
                            >
                              {movement.type === "entrada" ? (
                                <TrendingUp className="mr-1 h-3 w-3" />
                              ) : (
                                <TrendingDown className="mr-1 h-3 w-3" />
                              )}
                              {movement.type === "entrada" ? "Entrada" : "Salida"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span
                              className={
                                movement.type === "entrada" ? "text-green-600 font-medium" : "text-red-600 font-medium"
                              }
                            >
                              {movement.type === "entrada" ? "+" : "-"}
                              {movement.quantity}
                            </span>
                          </TableCell>
                          <TableCell>{getWarehouseName(movement.warehouseId)}</TableCell>
                          <TableCell className="max-w-xs truncate">{movement.reason}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="warehouses" className="space-y-6">
              {/* Warehouses grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {warehouses.map((warehouse) => {
                  const warehouseMovements = movements.filter((m) => m.warehouseId === warehouse.id)
                  const totalEntries = warehouseMovements
                    .filter((m) => m.type === "entrada")
                    .reduce((sum, m) => sum + m.quantity, 0)
                  const totalExits = warehouseMovements
                    .filter((m) => m.type === "salida")
                    .reduce((sum, m) => sum + m.quantity, 0)

                  return (
                    <Card key={warehouse.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Warehouse className="h-6 w-6 text-primary" />
                          </div>
                        </div>
                        <CardTitle>{warehouse.name}</CardTitle>
                        <CardDescription>{warehouse.location}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Encargado</p>
                          <p className="font-medium">{warehouse.manager}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Entradas</p>
                            <p className="text-lg font-bold text-green-600">{totalEntries}</p>
                          </div>
                          <div className="text-center p-3 bg-red-50 rounded-lg">
                            <p className="text-sm text-muted-foreground">Salidas</p>
                            <p className="text-lg font-bold text-red-600">{totalExits}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
