export interface Product {
  id: string
  name: string
  description: string
  price: number
  categoryId: string
  images: string[]
  sizes?: string[]
  colors?: string[]
  stock: number
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  description: string
  createdAt: string
}

export interface InventoryMovement {
  id: string
  productId: string
  type: "entrada" | "salida"
  quantity: number
  reason: string
  warehouseId: string
  createdAt: string
  createdBy: string
}

export interface Warehouse {
  id: string
  name: string
  location: string
  manager: string
}

export interface Sale {
  id: string
  items: SaleItem[]
  total: number
  subtotal: number
  tax: number
  discount: number
  customerId?: string
  customerName: string
  customerEmail?: string
  customerPhone?: string
  branchId: string
  paymentMethod: "efectivo" | "tarjeta" | "transferencia"
  status: "completada" | "pendiente" | "cancelada"
  createdAt: string
  createdBy: string
}

export interface SaleItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  size?: string
  color?: string
  total: number
}

export interface Branch {
  id: string
  name: string
  address: string
  manager: string
  phone: string
}

export interface CustomOrder {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  companyName?: string
  orderType: "empresa" | "institucion" | "particular"
  description: string
  specifications: OrderSpecification[]
  quantity: number
  estimatedPrice: number
  status: "cotizacion" | "aprobada" | "en_produccion" | "completada" | "cancelada"
  deliveryDate?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface OrderSpecification {
  item: string
  description: string
  quantity: number
  unitPrice: number
}

export interface DashboardStats {
  totalSales: number
  totalProducts: number
  lowStockProducts: number
  pendingOrders: number
  salesGrowth: number
  topSellingProducts: Array<{
    productId: string
    productName: string
    totalSold: number
  }>
  salesByBranch: Array<{
    branchId: string
    branchName: string
    totalSales: number
  }>
  salesByCategory: Array<{
    categoryId: string
    categoryName: string
    totalSales: number
  }>
}
