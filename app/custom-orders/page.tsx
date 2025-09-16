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
import { Plus, Search, Users, Building, User, Clock, CheckCircle, XCircle, FileText } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { api } from "@/services/api"
import type { CustomOrder } from "@/services/types"
import { CustomOrderForm } from "@/components/custom-orders/custom-order-form"
import { OrderDetails } from "@/components/custom-orders/order-details"

export default function CustomOrdersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [orders, setOrders] = useState<CustomOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [orderDialogOpen, setOrderDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<CustomOrder | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const ordersData = await api.getCustomOrders()
        setOrders(ordersData)
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = selectedStatus === "all" || order.status === selectedStatus
    const matchesType = selectedType === "all" || order.orderType === selectedType
    return matchesSearch && matchesStatus && matchesType
  })

  const handleOrderSubmit = async (orderData: any) => {
    try {
      const newOrder = await api.createCustomOrder(orderData)
      setOrders([newOrder, ...orders])
      setOrderDialogOpen(false)
    } catch (error) {
      console.error("Error creating order:", error)
    }
  }

  const handleStatusUpdate = async (orderId: string, newStatus: CustomOrder["status"]) => {
    try {
      const updatedOrder = await api.updateCustomOrder(orderId, { status: newStatus })
      setOrders(orders.map((order) => (order.id === orderId ? updatedOrder : order)))
    } catch (error) {
      console.error("Error updating order:", error)
    }
  }

  const getStatusIcon = (status: CustomOrder["status"]) => {
    switch (status) {
      case "cotizacion":
        return <Clock className="h-4 w-4" />
      case "aprobada":
        return <CheckCircle className="h-4 w-4" />
      case "en_produccion":
        return <Users className="h-4 w-4" />
      case "completada":
        return <CheckCircle className="h-4 w-4" />
      case "cancelada":
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: CustomOrder["status"]) => {
    switch (status) {
      case "cotizacion":
        return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
      case "aprobada":
        return "bg-blue-100 text-blue-800 hover:bg-blue-100"
      case "en_produccion":
        return "bg-purple-100 text-purple-800 hover:bg-purple-100"
      case "completada":
        return "bg-green-100 text-green-800 hover:bg-green-100"
      case "cancelada":
        return "bg-red-100 text-red-800 hover:bg-red-100"
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-100"
    }
  }

  const getStatusLabel = (status: CustomOrder["status"]) => {
    switch (status) {
      case "cotizacion":
        return "Cotización"
      case "aprobada":
        return "Aprobada"
      case "en_produccion":
        return "En Producción"
      case "completada":
        return "Completada"
      case "cancelada":
        return "Cancelada"
      default:
        return status
    }
  }

  const getTypeIcon = (type: CustomOrder["orderType"]) => {
    switch (type) {
      case "empresa":
        return <Building className="h-4 w-4" />
      case "institucion":
        return <Users className="h-4 w-4" />
      case "particular":
        return <User className="h-4 w-4" />
      default:
        return <User className="h-4 w-4" />
    }
  }

  const orderStats = {
    total: orders.length,
    cotizaciones: orders.filter((o) => o.status === "cotizacion").length,
    enProduccion: orders.filter((o) => o.status === "en_produccion").length,
    completadas: orders.filter((o) => o.status === "completada").length,
    totalValue: orders.reduce((sum, order) => sum + order.estimatedPrice, 0),
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando órdenes...</p>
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
          title="Órdenes Personalizadas"
          description="Gestiona pedidos de confección a medida"
          setSidebarOpen={setSidebarOpen}
        />

        <main className="p-4 lg:p-6 space-y-6">
          {/* Orders stats */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Órdenes</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orderStats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cotizaciones</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{orderStats.cotizaciones}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En Producción</CardTitle>
                <Users className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{orderStats.enProduccion}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completadas</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{orderStats.completadas}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${orderStats.totalValue.toLocaleString()}</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="all" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
              <TabsTrigger value="all">Todas</TabsTrigger>
              <TabsTrigger value="empresa">Empresas</TabsTrigger>
              <TabsTrigger value="institucion">Instituciones</TabsTrigger>
              <TabsTrigger value="particular">Particulares</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-6">
              {/* Orders header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Buscar órdenes..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="cotizacion">Cotización</option>
                    <option value="aprobada">Aprobada</option>
                    <option value="en_produccion">En Producción</option>
                    <option value="completada">Completada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="px-3 py-2 border border-input bg-background rounded-md text-sm"
                  >
                    <option value="all">Todos los tipos</option>
                    <option value="empresa">Empresa</option>
                    <option value="institucion">Institución</option>
                    <option value="particular">Particular</option>
                  </select>
                </div>
                <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="mr-2 h-4 w-4" />
                      Nueva Orden
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Crear Nueva Orden Personalizada</DialogTitle>
                      <DialogDescription>
                        Registra una nueva orden de confección a medida con especificaciones detalladas.
                      </DialogDescription>
                    </DialogHeader>
                    <CustomOrderForm onSubmit={handleOrderSubmit} />
                  </DialogContent>
                </Dialog>
              </div>

              {/* Orders table */}
              <Card>
                <CardHeader>
                  <CardTitle>Lista de Órdenes</CardTitle>
                  <CardDescription>{filteredOrders.length} órdenes encontradas</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Cantidad</TableHead>
                        <TableHead>Valor Estimado</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Fecha</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{order.customerName}</div>
                              {order.companyName && (
                                <div className="text-sm text-muted-foreground">{order.companyName}</div>
                              )}
                              <div className="text-sm text-muted-foreground">{order.customerEmail}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="flex items-center w-fit">
                              {getTypeIcon(order.orderType)}
                              <span className="ml-1 capitalize">{order.orderType}</span>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-xs">
                              <div className="font-medium truncate">{order.description}</div>
                              <div className="text-sm text-muted-foreground">
                                {order.specifications.length} especificaciones
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">{order.quantity}</div>
                          </TableCell>
                          <TableCell>
                            <div className="font-medium">${order.estimatedPrice.toLocaleString()}</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className={getStatusColor(order.status)}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1">{getStatusLabel(order.status)}</span>
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(order.createdAt).toLocaleDateString("es-ES", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedOrder(order)
                                  setDetailsDialogOpen(true)
                                }}
                              >
                                Ver Detalles
                              </Button>
                              {order.status === "cotizacion" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusUpdate(order.id, "aprobada")}
                                >
                                  Aprobar
                                </Button>
                              )}
                              {order.status === "aprobada" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusUpdate(order.id, "en_produccion")}
                                >
                                  Iniciar
                                </Button>
                              )}
                              {order.status === "en_produccion" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusUpdate(order.id, "completada")}
                                >
                                  Completar
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {["empresa", "institucion", "particular"].map((type) => (
              <TabsContent key={type} value={type} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      {getTypeIcon(type as CustomOrder["orderType"])}
                      <span className="ml-2 capitalize">{type}s</span>
                    </CardTitle>
                    <CardDescription>
                      Órdenes de {type}s - {orders.filter((o) => o.orderType === type).length} órdenes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {orders
                        .filter((order) => order.orderType === type)
                        .map((order) => (
                          <Card key={order.id} className="cursor-pointer hover:shadow-md transition-shadow">
                            <CardHeader>
                              <div className="flex items-center justify-between">
                                <Badge variant="secondary" className={getStatusColor(order.status)}>
                                  {getStatusIcon(order.status)}
                                  <span className="ml-1">{getStatusLabel(order.status)}</span>
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {new Date(order.createdAt).toLocaleDateString("es-ES")}
                                </span>
                              </div>
                              <CardTitle className="text-lg">{order.customerName}</CardTitle>
                              {order.companyName && (
                                <CardDescription className="font-medium">{order.companyName}</CardDescription>
                              )}
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-2">
                                <p className="text-sm text-muted-foreground line-clamp-2">{order.description}</p>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-muted-foreground">Cantidad: {order.quantity}</span>
                                  <span className="font-bold text-primary">
                                    ${order.estimatedPrice.toLocaleString()}
                                  </span>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="w-full bg-transparent"
                                  onClick={() => {
                                    setSelectedOrder(order)
                                    setDetailsDialogOpen(true)
                                  }}
                                >
                                  Ver Detalles
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>

          {/* Order details dialog */}
          <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Detalles de la Orden</DialogTitle>
                <DialogDescription>Información completa de la orden personalizada</DialogDescription>
              </DialogHeader>
              {selectedOrder && <OrderDetails order={selectedOrder} onStatusUpdate={handleStatusUpdate} />}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  )
}
