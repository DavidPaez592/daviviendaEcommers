"use client";

import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useOrders } from "@/modules/orders/hooks/use-orders";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingBag, Loader2, Calendar, CreditCard, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

const statusLabels = {
  PENDING: { label: "Pendiente", variant: "secondary" as const },
  CONFIRMED: { label: "Confirmada", variant: "default" as const },
  PROCESSING: { label: "Procesando", variant: "default" as const },
  SHIPPED: { label: "Enviada", variant: "default" as const },
  DELIVERED: { label: "Entregada", variant: "default" as const },
  CANCELLED: { label: "Cancelada", variant: "destructive" as const },
};

export default function OrdersPage() {
  const { user } = useAuth();
  const { data: ordersResponse, isLoading } = useOrders();
  const router = useRouter();
  
  const orders = ordersResponse?.orders || [];

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Inicia sesión para ver tus órdenes
        </h2>
        <p className="text-gray-600 mb-6">
          Necesitas iniciar sesión para ver el historial de tus órdenes.
        </p>
        <Button onClick={() => router.push("/login")}>Iniciar Sesión</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          No tienes órdenes todavía
        </h2>
        <p className="text-gray-600 mb-6">
          Comienza a comprar para ver tus órdenes aquí.
        </p>
        <Button onClick={() => router.push("/products")}>
          Explorar Productos
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mis Órdenes</h1>
        <p className="text-gray-600">
          Historial de tus compras y estado de entregas
        </p>
      </div>

      <div className="space-y-6">
        {orders.map((order) => {
          const statusInfo = statusLabels[order.status];
          const orderDate = new Date(order.createdAt).toLocaleDateString("es-CO", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });

          return (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="h-5 w-5 text-red-600" />
                      <CardTitle className="text-lg">
                        Orden #{order.id.slice(0, 8).toUpperCase()}
                      </CardTitle>
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5" />
                      {orderDate}
                    </CardDescription>
                  </div>

                  <div className="text-right space-y-2">
                    <Badge variant={statusInfo.variant}>
                      {statusInfo.label}
                    </Badge>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CreditCard className="h-4 w-4" />
                      <span className="font-semibold text-lg text-red-600">
                        ${Number(order.total).toLocaleString("es-CO")}
                      </span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-gray-700">
                    Productos ({order.orderItems.length})
                  </p>
                  
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 py-3 border-b last:border-0">
                      {item.product.imageUrl && (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          <Image
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {item.product.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          Cantidad: {item.quantity}
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-semibold">
                          ${(Number(item.price) * item.quantity).toLocaleString("es-CO")}
                        </p>
                        <p className="text-xs text-gray-500">
                          ${Number(item.price).toLocaleString("es-CO")} c/u
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm text-gray-600 font-medium">Total pagado</span>
                    <span className="text-xl font-bold text-red-600">
                      ${Number(order.total).toLocaleString("es-CO")}
                    </span>
                  </div>
                  
                  <Link href={`/orders/${order.id}/confirmation`}>
                    <Button className="w-full" variant="outline">
                      <FileText className="h-4 w-4 mr-2" />
                      Ver Comprobante
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
