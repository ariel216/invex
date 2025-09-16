"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Building, User, Users, Mail, Phone, Calendar, FileText, DollarSign } from "lucide-react"
import type { CustomOrder } from "@/services/types"

interface OrderDetailsProps {
  order: CustomOrder
  onStatusUpdate: (orderId: string, newStatus: CustomOrder["status"]) => void
}

export function OrderDetails({ order, onStatusUpdate }: OrderDetailsProps) {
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

  const getNextStatus = (currentStatus: CustomOrder["status"]) => {
    switch (currentStatus) {
      case "cotizacion":
        return "aprobada"
      case "aprobada":
        return "en_produccion"
      case "en_produccion":
        return "completada"
      default:
        return null
    }
  }

  const getNextStatusLabel = (currentStatus: CustomOrder["status"]) => {
    switch (currentStatus) {
      case "cotizacion":
        return "Aprobar Orden"
      case "aprobada":
        return "Iniciar Producción"
      case "en_produccion":
        return "Marcar como Completada"
      default:
        return null
    }
  }

  const nextStatus = getNextStatus(order.status)
  const nextStatusLabel = getNextStatusLabel(order.status)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{order.customerName}</h2>
          {order.companyName && <p className="text-lg text-muted-foreground">{order.companyName}</p>}
        </div>
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="flex items-center">
            {getTypeIcon(order.orderType)}
            <span className="ml-1 capitalize">{order.orderType}</span>
          </Badge>
          <Badge variant="secondary" className={getStatusColor(order.status)}>
            {getStatusLabel(order.status)}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Información del Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>{order.customerEmail}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{order.customerPhone}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Creado: {new Date(order.createdAt).toLocaleDateString("es-ES", { dateStyle: "full" })}</span>
            </div>
            {order.deliveryDate && (
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  Entrega deseada: {new Date(order.deliveryDate).toLocaleDateString("es-ES", { dateStyle: "full" })}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Resumen de la Orden
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Descripción</p>
              <p className="font-medium">{order.description}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cantidad Total</p>
              <p className="font-medium">{order.quantity} unidades</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Especificaciones</p>
              <p className="font-medium">{order.specifications.length} artículos diferentes</p>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Precio Estimado</span>
              </div>
              <span className="text-xl font-bold text-primary">${order.estimatedPrice.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Specifications */}
      <Card>
        <CardHeader>
          <CardTitle>Especificaciones Detalladas</CardTitle>
          <CardDescription>Desglose de todos los artículos incluidos en la orden</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Artículo</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Cantidad</TableHead>
                <TableHead>Precio Unitario</TableHead>
                <TableHead>Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.specifications.map((spec, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{spec.item}</TableCell>
                  <TableCell>{spec.description}</TableCell>
                  <TableCell>{spec.quantity}</TableCell>
                  <TableCell>${spec.unitPrice.toLocaleString()}</TableCell>
                  <TableCell>${(spec.quantity * spec.unitPrice).toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 text-right">
            <div className="text-lg font-bold">Total: ${order.estimatedPrice.toLocaleString()}</div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle>Notas Adicionales</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{order.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline">Generar Cotización PDF</Button>
        {nextStatus && nextStatusLabel && (
          <Button
            onClick={() => onStatusUpdate(order.id, nextStatus)}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {nextStatusLabel}
          </Button>
        )}
        {order.status !== "cancelada" && order.status !== "completada" && (
          <Button variant="destructive" onClick={() => onStatusUpdate(order.id, "cancelada")}>
            Cancelar Orden
          </Button>
        )}
      </div>
    </div>
  )
}
