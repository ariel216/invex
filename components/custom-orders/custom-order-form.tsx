"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash2 } from "lucide-react"
import type { OrderSpecification } from "@/services/types"

interface CustomOrderFormProps {
  onSubmit: (data: any) => void
}

export function CustomOrderForm({ onSubmit }: CustomOrderFormProps) {
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    companyName: "",
    orderType: "empresa" as "empresa" | "institucion" | "particular",
    description: "",
    quantity: "",
    deliveryDate: "",
    notes: "",
  })
  const [specifications, setSpecifications] = useState<OrderSpecification[]>([])
  const [newSpec, setNewSpec] = useState({
    item: "",
    description: "",
    quantity: "",
    unitPrice: "",
  })

  const addSpecification = () => {
    if (newSpec.item && newSpec.quantity && newSpec.unitPrice) {
      const spec: OrderSpecification = {
        item: newSpec.item,
        description: newSpec.description,
        quantity: Number(newSpec.quantity),
        unitPrice: Number(newSpec.unitPrice),
      }
      setSpecifications([...specifications, spec])
      setNewSpec({ item: "", description: "", quantity: "", unitPrice: "" })
    }
  }

  const removeSpecification = (index: number) => {
    setSpecifications(specifications.filter((_, i) => i !== index))
  }

  const estimatedPrice = specifications.reduce((sum, spec) => sum + spec.quantity * spec.unitPrice, 0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (specifications.length === 0) return

    onSubmit({
      ...formData,
      quantity: Number(formData.quantity),
      specifications,
      estimatedPrice,
      status: "cotizacion",
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer info */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Información del Cliente</h3>
          <div>
            <Label htmlFor="customerName">Nombre del Cliente *</Label>
            <Input
              id="customerName"
              value={formData.customerName}
              onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="customerEmail">Email *</Label>
            <Input
              id="customerEmail"
              type="email"
              value={formData.customerEmail}
              onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="customerPhone">Teléfono *</Label>
            <Input
              id="customerPhone"
              value={formData.customerPhone}
              onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="companyName">Nombre de la Empresa/Institución (Opcional)</Label>
            <Input
              id="companyName"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>
        </div>

        {/* Order info */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Información de la Orden</h3>
          <div>
            <Label htmlFor="orderType">Tipo de Cliente *</Label>
            <select
              id="orderType"
              value={formData.orderType}
              onChange={(e) => setFormData({ ...formData, orderType: e.target.value as any })}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
              required
            >
              <option value="empresa">Empresa</option>
              <option value="institucion">Institución</option>
              <option value="particular">Particular</option>
            </select>
          </div>
          <div>
            <Label htmlFor="description">Descripción General *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Ej: Uniformes corporativos con logo bordado"
              rows={3}
              required
            />
          </div>
          <div>
            <Label htmlFor="quantity">Cantidad Total *</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="deliveryDate">Fecha de Entrega Deseada</Label>
            <Input
              id="deliveryDate"
              type="date"
              value={formData.deliveryDate}
              onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Specifications */}
      <Card>
        <CardHeader>
          <CardTitle>Especificaciones del Pedido</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <Label htmlFor="specItem">Artículo</Label>
              <Input
                id="specItem"
                value={newSpec.item}
                onChange={(e) => setNewSpec({ ...newSpec, item: e.target.value })}
                placeholder="Ej: Camisa polo"
              />
            </div>
            <div>
              <Label htmlFor="specDescription">Descripción</Label>
              <Input
                id="specDescription"
                value={newSpec.description}
                onChange={(e) => setNewSpec({ ...newSpec, description: e.target.value })}
                placeholder="Detalles específicos"
              />
            </div>
            <div>
              <Label htmlFor="specQuantity">Cantidad</Label>
              <Input
                id="specQuantity"
                type="number"
                min="1"
                value={newSpec.quantity}
                onChange={(e) => setNewSpec({ ...newSpec, quantity: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="specPrice">Precio Unitario</Label>
              <Input
                id="specPrice"
                type="number"
                min="0"
                value={newSpec.unitPrice}
                onChange={(e) => setNewSpec({ ...newSpec, unitPrice: e.target.value })}
              />
            </div>
            <Button type="button" onClick={addSpecification}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar
            </Button>
          </div>

          {specifications.length > 0 && (
            <div className="mt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Artículo</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Precio Unit.</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {specifications.map((spec, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{spec.item}</TableCell>
                      <TableCell>{spec.description}</TableCell>
                      <TableCell>{spec.quantity}</TableCell>
                      <TableCell>${spec.unitPrice.toLocaleString()}</TableCell>
                      <TableCell>${(spec.quantity * spec.unitPrice).toLocaleString()}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSpecification(index)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-4 text-right">
                <div className="text-lg font-bold">Precio Estimado Total: ${estimatedPrice.toLocaleString()}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notes */}
      <div>
        <Label htmlFor="notes">Notas Adicionales</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Cualquier información adicional relevante para la orden"
          rows={3}
        />
      </div>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={specifications.length === 0}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          Crear Orden
        </Button>
      </div>
    </form>
  )
}
