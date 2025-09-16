"use client";

import { Button } from "@/components/ui/button";
import {
  ShoppingBag,
  Package,
  BarChart3,
  ShoppingCart,
  Warehouse,
  FileText,
  Users,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3, href: "/" },
  { id: "products", label: "Productos", icon: Package, href: "/products" },
  { id: "inventory", label: "Inventario", icon: Warehouse, href: "/inventory" },
  { id: "sales", label: "Ventas", icon: ShoppingCart, href: "/sales" },
  { id: "reports", label: "Reportes", icon: FileText, href: "/reports" },
  {
    id: "orders",
    label: "Órdenes Personalizadas",
    icon: Users,
    href: "/custom-orders",
  },
  { id: "settings", label: "Configuración", icon: Settings, href: "/settings" },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between p-6 border-b border-sidebar-border">
        <div className="flex items-center space-x-2">
          <ShoppingBag className="h-8 w-8 text-sidebar-primary" />
          <div>
            <h1 className="text-lg font-bold text-sidebar-foreground">Invex</h1>
            <p className="text-xs text-sidebar-foreground/70">
              Sistema de Tiendas
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <nav className="p-4 space-y-2">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.id} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="mr-3 h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
