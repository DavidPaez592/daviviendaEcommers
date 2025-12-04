"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  DollarSign,
  Package,
  TrendingUp,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface Order {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  orderItems: Array<{
    quantity: number;
    price: number;
    productId?: string;
    product?: {
      id: string;
      name: string;
    };
  }>;
}

interface Product {
  id: string;
  name: string;
  stock: number;
  price: number;
}

export default function MetricsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "ADMIN")) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  const { data: orders } = useQuery<{ orders: Order[] }>({
    queryKey: ["admin-orders"],
    queryFn: () => api.get("/api/orders"),
    enabled: !!user && user.role === "ADMIN",
  });

  const { data: products } = useQuery<{ data: Product[] }>({
    queryKey: ["admin-products"],
    queryFn: () => api.get("/api/products?limit=1000"),
    enabled: !!user && user.role === "ADMIN",
  });

  if (authLoading || !user || user.role !== "ADMIN") {
    return <div>Cargando...</div>;
  }

  const allOrders = orders?.orders || [];
  const allProducts = products?.data || [];

  // Métricas
  const totalRevenue = allOrders.reduce((sum, order) => sum + Number(order.total), 0);
  const totalOrders = allOrders.length;
  const totalProducts = allProducts.length;
  const lowStockProducts = allProducts.filter(p => p.stock < 10).length;

  // Órdenes por estado
  const ordersByStatus = {
    pending: allOrders.filter(o => o.status === "PENDING").length,
    confirmed: allOrders.filter(o => o.status === "CONFIRMED").length,
    processing: allOrders.filter(o => o.status === "PROCESSING").length,
    shipped: allOrders.filter(o => o.status === "SHIPPED").length,
    delivered: allOrders.filter(o => o.status === "DELIVERED").length,
    cancelled: allOrders.filter(o => o.status === "CANCELLED").length,
  };

  // Productos más vendidos
  const productSales: { [key: string]: { name: string; quantity: number; revenue: number } } = {};
  allOrders.forEach(order => {
    order.orderItems.forEach((item) => {
      const productId = item.productId || item.product?.id || 'unknown';
      const productName = item.product?.name || "Producto desconocido";
      if (!productSales[productId]) {
        productSales[productId] = { name: productName, quantity: 0, revenue: 0 };
      }
      productSales[productId].quantity += item.quantity;
      productSales[productId].revenue += Number(item.price) * item.quantity;
    });
  });

  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1].quantity - a[1].quantity)
    .slice(0, 5);

  // Ventas por mes
  const currentMonth = new Date().getMonth();
  const currentMonthOrders = allOrders.filter(o => {
    const orderMonth = new Date(o.createdAt).getMonth();
    return orderMonth === currentMonth;
  });
  const currentMonthRevenue = currentMonthOrders.reduce((sum, order) => sum + Number(order.total), 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Métricas y Reportes</h1>
          <p className="text-gray-600">Panel de análisis del negocio</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Revenue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Ingresos Totales
              </CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                ${totalRevenue.toLocaleString("es-CO")}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Todas las órdenes
              </p>
            </CardContent>
          </Card>

          {/* Total Orders */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Órdenes
              </CardTitle>
              <ShoppingCart className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {totalOrders}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {currentMonthOrders.length} este mes
              </p>
            </CardContent>
          </Card>

          {/* Products */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Productos
              </CardTitle>
              <Package className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {totalProducts}
              </div>
              <p className="text-xs text-orange-600 mt-1 flex items-center gap-1">
                {lowStockProducts > 0 && (
                  <>
                    <ArrowDownRight className="h-3 w-3" />
                    {lowStockProducts} con stock bajo
                  </>
                )}
              </p>
            </CardContent>
          </Card>

          {/* Monthly Revenue */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Mes Actual
              </CardTitle>
              <Calendar className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                ${currentMonthRevenue.toLocaleString("es-CO")}
              </div>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" />
                {currentMonthOrders.length} órdenes
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Orders by Status */}
          <Card>
            <CardHeader>
              <CardTitle>Órdenes por Estado</CardTitle>
              <CardDescription>Distribución de estados de las órdenes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Pendientes</span>
                <Badge variant="secondary">{ordersByStatus.pending}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Confirmadas</span>
                <Badge className="bg-green-600">{ordersByStatus.confirmed}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Procesando</span>
                <Badge className="bg-blue-600">{ordersByStatus.processing}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Enviadas</span>
                <Badge className="bg-purple-600">{ordersByStatus.shipped}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Entregadas</span>
                <Badge className="bg-green-700">{ordersByStatus.delivered}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Canceladas</span>
                <Badge variant="destructive">{ordersByStatus.cancelled}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Productos Más Vendidos</CardTitle>
              <CardDescription>Top 5 por cantidad vendida</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {topProducts.length > 0 ? (
                topProducts.map(([productId, data], index) => (
                  <div key={productId} className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                      <span className="text-sm font-bold text-red-600">#{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {data.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {data.quantity} unidades • ${data.revenue.toLocaleString("es-CO")}
                      </p>
                    </div>
                    <TrendingUp className="h-4 w-4 text-green-600 flex-shrink-0" />
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  No hay ventas registradas aún
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockProducts > 0 && (
          <Card className="mt-6 border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="text-orange-900 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Alerta de Stock Bajo
              </CardTitle>
              <CardDescription className="text-orange-700">
                Hay {lowStockProducts} productos con menos de 10 unidades en stock
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {allProducts
                  .filter(p => p.stock < 10)
                  .slice(0, 6)
                  .map(product => (
                    <div key={product.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">Stock: {product.stock} unidades</p>
                      </div>
                      <Badge variant="destructive">{product.stock}</Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
