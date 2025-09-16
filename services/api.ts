import type {
  Product,
  Category,
  Sale,
  Branch,
  Warehouse,
  InventoryMovement,
  CustomOrder,
  DashboardStats,
} from "./types"

// Simulación de delay de red
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Datos fake importados
import categoriesData from "./data/categories.json"
import productsData from "./data/products.json"
import branchesData from "./data/branches.json"
import warehousesData from "./data/warehouses.json"

// Datos generados dinámicamente
const sales: Sale[] = [
  {
    id: "sale-1",
    items: [
      {
        productId: "prod-1",
        productName: "Camiseta Básica Algodón",
        quantity: 2,
        unitPrice: 25000,
        size: "M",
        color: "Blanco",
        total: 50000,
      },
      {
        productId: "prod-2",
        productName: "Jeans Clásico",
        quantity: 1,
        unitPrice: 85000,
        size: "32",
        color: "Azul",
        total: 85000,
      },
    ],
    total: 135000,
    subtotal: 135000,
    tax: 0,
    discount: 0,
    customerName: "Juan Pérez",
    customerEmail: "juan@email.com",
    customerPhone: "+57 300 123 4567",
    branchId: "branch-1",
    paymentMethod: "tarjeta",
    status: "completada",
    createdAt: "2024-01-25T14:30:00Z",
    createdBy: "user-1",
  },
]

const inventoryMovements: InventoryMovement[] = [
  {
    id: "inv-1",
    productId: "prod-1",
    type: "entrada",
    quantity: 100,
    reason: "Compra inicial",
    warehouseId: "warehouse-1",
    createdAt: "2024-01-20T10:00:00Z",
    createdBy: "user-1",
  },
]

const customOrders: CustomOrder[] = [
  {
    id: "order-1",
    customerName: "Empresa ABC",
    customerEmail: "contacto@empresaabc.com",
    customerPhone: "+57 300 987 6543",
    companyName: "Empresa ABC S.A.S",
    orderType: "empresa",
    description: "Uniformes corporativos con logo bordado",
    specifications: [
      { item: "Camisas polo", description: "Polo con logo bordado en pecho", quantity: 50, unitPrice: 45000 },
      { item: "Pantalones", description: "Pantalón de vestir azul marino", quantity: 50, unitPrice: 65000 },
    ],
    quantity: 100,
    estimatedPrice: 5500000,
    status: "cotizacion",
    notes: "Cliente requiere entrega en 3 semanas",
    createdAt: "2024-01-22T09:00:00Z",
    updatedAt: "2024-01-22T09:00:00Z",
  },
]

// API simulada
export const api = {
  // Productos
  async getProducts(): Promise<Product[]> {
    await delay(500)
    return productsData as Product[]
  },

  async getProduct(id: string): Promise<Product | null> {
    await delay(300)
    const product = productsData.find((p) => p.id === id)
    return (product as Product) || null
  },

  async createProduct(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> {
    await delay(800)
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    return newProduct
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    await delay(600)
    const product = productsData.find((p) => p.id === id) as Product
    return { ...product, ...updates, updatedAt: new Date().toISOString() }
  },

  // Categorías
  async getCategories(): Promise<Category[]> {
    await delay(300)
    return categoriesData as Category[]
  },

  async createCategory(category: Omit<Category, "id" | "createdAt">): Promise<Category> {
    await delay(500)
    return {
      ...category,
      id: `cat-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
  },

  // Ventas
  async getSales(): Promise<Sale[]> {
    await delay(600)
    return sales
  },

  async createSale(sale: Omit<Sale, "id" | "createdAt">): Promise<Sale> {
    await delay(800)
    const newSale: Sale = {
      ...sale,
      id: `sale-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    sales.push(newSale)
    return newSale
  },

  // Sucursales
  async getBranches(): Promise<Branch[]> {
    await delay(300)
    return branchesData as Branch[]
  },

  // Almacenes
  async getWarehouses(): Promise<Warehouse[]> {
    await delay(300)
    return warehousesData as Warehouse[]
  },

  // Movimientos de inventario
  async getInventoryMovements(): Promise<InventoryMovement[]> {
    await delay(500)
    return inventoryMovements
  },

  async createInventoryMovement(movement: Omit<InventoryMovement, "id" | "createdAt">): Promise<InventoryMovement> {
    await delay(600)
    const newMovement: InventoryMovement = {
      ...movement,
      id: `inv-${Date.now()}`,
      createdAt: new Date().toISOString(),
    }
    inventoryMovements.push(newMovement)
    return newMovement
  },

  // Órdenes personalizadas
  async getCustomOrders(): Promise<CustomOrder[]> {
    await delay(500)
    return customOrders
  },

  async createCustomOrder(order: Omit<CustomOrder, "id" | "createdAt" | "updatedAt">): Promise<CustomOrder> {
    await delay(800)
    const newOrder: CustomOrder = {
      ...order,
      id: `order-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    customOrders.push(newOrder)
    return newOrder
  },

  async updateCustomOrder(id: string, updates: Partial<CustomOrder>): Promise<CustomOrder> {
    await delay(600)
    const orderIndex = customOrders.findIndex((o) => o.id === id)
    if (orderIndex !== -1) {
      customOrders[orderIndex] = { ...customOrders[orderIndex], ...updates, updatedAt: new Date().toISOString() }
      return customOrders[orderIndex]
    }
    throw new Error("Orden no encontrada")
  },

  // Dashboard y reportes
  async getDashboardStats(): Promise<DashboardStats> {
    await delay(800)
    return {
      totalSales: 2450000,
      totalProducts: 156,
      lowStockProducts: 8,
      pendingOrders: 3,
      salesGrowth: 12.5,
      topSellingProducts: [
        { productId: "prod-1", productName: "Camiseta Básica Algodón", totalSold: 45 },
        { productId: "prod-2", productName: "Jeans Clásico", totalSold: 32 },
        { productId: "prod-3", productName: "Vestido Casual Verano", totalSold: 28 },
      ],
      salesByBranch: [
        { branchId: "branch-1", branchName: "Sucursal Centro", totalSales: 1200000 },
        { branchId: "branch-2", branchName: "Sucursal Norte", totalSales: 850000 },
        { branchId: "branch-3", branchName: "Sucursal Sur", totalSales: 400000 },
      ],
      salesByCategory: [
        { categoryId: "cat-1", categoryName: "Camisetas", totalSales: 980000 },
        { categoryId: "cat-2", categoryName: "Pantalones", totalSales: 750000 },
        { categoryId: "cat-3", categoryName: "Vestidos", totalSales: 520000 },
      ],
    }
  },
}
