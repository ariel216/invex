"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Product, Warehouse } from "@/services/types"

interface InventoryMovementFormProps {
  products: Product[]
  warehouses: Warehouse[]
  onSubmit: (data: any) => void
}

export function InventoryMovementForm({ products, warehouses, onSubmit }: InventoryMovementFormProps) {
  const [formData, setFormData] = useState({
    productId: "",
    type: "entrada" as "entrada" | "salida",
    quantity: "",
    reason: "",
    warehouseId: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      quantity: Number(formData.quantity),
      createdBy: "user-1", // En un sistema real, esto vendría del usuario autenticado
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="product">Producto *</Label>
        <select
          id="product"
          value={formData.productId}
          onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
          className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
          required
        >
          <option value="">Seleccionar producto</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} (Stock actual: {product.stock})
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="type">Tipo de Movimiento *</Label>
        <select
          id="type"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as "entrada" | "salida" })}
          className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
          required
        >
          <option value="entrada">Entrada (Agregar stock)</option>
          <option value="salida">Salida (Reducir stock)</option>
        </select>
      </div>

      <div>
        <Label htmlFor="quantity">Cantidad *</Label>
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
        <Label htmlFor="warehouse">Almacén *</Label>
        <select
          id="warehouse"
          value={formData.warehouseId}
          onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })}
          className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
          required
        >
          <option value="">Seleccionar almacén</option>
          {warehouses.map((warehouse) => (
            <option key={warehouse.id} value={warehouse.id}>
              {warehouse.name} - {warehouse.location}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="reason">Motivo *</Label>
        <Textarea
          id="reason"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Ej: Compra a proveedor, Venta, Devolución, Ajuste de inventario"
          rows={3}
          required
        />
      </div>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancelar
        </Button>
        <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
          Registrar Movimiento
        </Button>
      </div>
    </form>
  )
}
