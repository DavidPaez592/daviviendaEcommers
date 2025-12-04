"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useOrder, useUpdateOrderStatus } from "@/modules/orders/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Download,
  Printer,
  Mail,
  Calendar,
  CreditCard,
  Package,
  Home,
  ShoppingBag,
  Loader2,
  ArrowLeft,
  Store,
} from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import jsPDF from "jspdf";

export default function OrderConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const { data: order, isLoading } = useOrder(orderId);
  const updateOrderStatus = useUpdateOrderStatus(orderId);
  const [statusUpdated, setStatusUpdated] = useState(false);

  // Actualizar estado a CONFIRMED después de 1 segundo
  useEffect(() => {
    if (order && order.status === "PENDING" && !statusUpdated) {
      const timer = setTimeout(() => {
        updateOrderStatus.mutate("CONFIRMED", {
          onSuccess: () => {
            setStatusUpdated(true);
          }
        });
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [order, statusUpdated, updateOrderStatus]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Package className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Orden no encontrada</h2>
        <p className="text-gray-600 mb-6">
          No pudimos encontrar esta orden
        </p>
        <Button onClick={() => router.push("/orders")}>
          Ver mis órdenes
        </Button>
      </div>
    );
  }

  const orderDate = new Date(order.createdAt);
  const formattedDate = orderDate.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const formattedTime = orderDate.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Generar número de comprobante ficticio
  const receiptNumber = `DV-${orderDate.getFullYear()}${String(
    orderDate.getMonth() + 1
  ).padStart(2, "0")}-${order.id.slice(0, 8).toUpperCase()}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    const doc = new jsPDF();
    
    // Cargar imagen de fondo desde assets
    try {
      const imgData = '/assets/1.webp';
      doc.addImage(imgData, 'WEBP', 0, 0, 210, 297, undefined, 'FAST');
    } catch (error) {
      console.log('Error loading background image, using fallback');
      doc.setFillColor(220, 38, 38);
      doc.rect(0, 0, 210, 60, 'F');
    }
    
    // Título del certificado (centrado)
    doc.setFontSize(20);
    doc.setTextColor(0, 0, 0);
    doc.text("CERTIFICADO DE COMPRA", 105, 75, { align: "center" });
    
    // Fecha y ubicación (más a la izquierda)
    doc.setFontSize(10);
    doc.text("BOGOTA D.C.,", 20, 103);
    doc.text("DISTRITO", 20, 108);
    doc.text("CAPITAL,", 20, 113);
    doc.text("COLOMBIA,", 20, 118);
    
    // Fecha de emisión (esquina superior derecha)
    const today = new Date();
    const dateStr = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}/${today.getFullYear()}`;
    doc.text(dateStr, 190, 103, { align: "right" });
    
    // Texto del certificado
    doc.setFontSize(10);
    const customerName = order.user?.name || order.user?.email || 'Cliente';
    const customerNameUpper = customerName.toUpperCase();
    
    let yPos = 135;
    doc.text(`Por medio de la presente hacemos constar que el señor ${customerNameUpper}`, 20, yPos);
    yPos += 5;
    doc.text(`con Cédula de Ciudadanía número ${order.user?.email || 'N/A'}`, 20, yPos);
    yPos += 5;
    doc.text(`De ${receiptNumber}`, 20, yPos);
    
    yPos += 10;
    doc.text(`Realizo la siguiente compra en el comercio:`, 20, yPos);
    
    // Sección de detalle de compra
    yPos += 10;
    doc.text(`COMPRA EN E-COMMERCE`, 20, yPos);
    yPos += 5;
    doc.text(`Número`, 20, yPos);
    doc.text(receiptNumber, 80, yPos);
    yPos += 5;
    doc.text(`Fecha de compra`, 20, yPos);
    doc.text(formattedDate, 80, yPos);
    yPos += 5;
    doc.text(`Total`, 20, yPos);
    doc.text(`$${Number(order.total).toLocaleString("es-CO")} Pesos`, 80, yPos);
    yPos += 5;
    
    yPos += 10;
    doc.text("Cordialmente,", 20, yPos);
    
    yPos += 15;
    doc.text("BANCO DAVIVIENDA", 20, yPos);
    
    // Tabla de productos SIN fondo rojo
    yPos += 15;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(15, yPos, 195, yPos);
    
    yPos += 5;
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text("PRODUCTO", 20, yPos);
    doc.text("CANT.", 140, yPos);
    doc.text("PRECIO", 170, yPos);
    
    yPos += 5;
    doc.line(15, yPos, 195, yPos);
    yPos += 7;
    
    // Items
    doc.setFontSize(10);
    order.orderItems.forEach((item: any) => {
      const productName = item.product.name.length > 45 
        ? item.product.name.substring(0, 42) + "..." 
        : item.product.name;
      
      doc.text(productName, 20, yPos);
      doc.text(`${item.quantity}`, 145, yPos, { align: "center" });
      doc.text(`$${(Number(item.price) * item.quantity).toLocaleString("es-CO")}`, 190, yPos, { align: "right" });
      yPos += 7;
      
      if (yPos > 270) {
        doc.addPage();
        yPos = 20;
      }
    });
    
    // Línea divisoria antes del total
    doc.setDrawColor(200, 200, 200);
    doc.line(15, yPos, 195, yPos);
    
    // Total con estilo simple
    yPos += 8;
    doc.setFontSize(14);
    doc.text("TOTAL:", 140, yPos);
    doc.text(`$${Number(order.total).toLocaleString("es-CO")}`, 190, yPos, { align: "right" });
    
    // Footer al estilo Davivienda
    const footerY = 280;
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    
    // Texto vertical en el margen izquierdo (simulando marca de agua)
    doc.text("Banco Davivienda S.A.", 8, footerY, { angle: 90 });
    
    // Descargar PDF
    doc.save(`Comprobante-${receiptNumber}.pdf`);
  };

  const handleEmailReceipt = () => {
    alert("Se enviará el comprobante a tu correo registrado");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8 print:bg-white">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Layout de dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-1">
          {/* Columna Izquierda - Información y Acciones */}
          <div className="space-y-6 print:hidden">
            {/* Success Header */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="text-center lg:text-left"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                <CheckCircle2 className="h-12 w-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                ¡Compra Exitosa!
              </h1>
              <p className="text-lg text-gray-600">
                Tu orden ha sido confirmada y está siendo procesada
              </p>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <Button
                variant="outline"
                onClick={handlePrint}
                className="gap-2 w-full justify-start"
                size="lg"
              >
                <Printer className="h-5 w-5" />
                Imprimir
              </Button>
              <Button
                variant="outline"
                onClick={handleDownload}
                className="gap-2 w-full justify-start"
                size="lg"
              >
                <Download className="h-5 w-5" />
                Descargar PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleEmailReceipt}
                className="gap-2 w-full justify-start"
                size="lg"
              >
                <Mail className="h-5 w-5" />
                Enviar por Email
              </Button>
            </div>

            {/* Footer Message */}
            <div className="mt-8 text-sm text-gray-600 space-y-3">
              <p>
                Recibirás un correo de confirmación con los detalles de tu compra.
              </p>
              <p>
                Para cualquier consulta sobre tu orden, contáctanos con el número de comprobante{" "}
                <span className="font-mono font-semibold">{receiptNumber}</span>
              </p>
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col gap-3 pt-4">
              <Button
                onClick={() => router.push("/")}
                variant="outline"
                className="gap-2 w-full justify-start"
              >
                <Home className="h-4 w-4" />
                Inicio
              </Button>
              <Button
                onClick={() => router.push("/orders")}
                className="gap-2 bg-red-600 hover:bg-red-700 w-full justify-start"
              >
                <Package className="h-4 w-4" />
                Mis Órdenes
              </Button>
              <Button
                onClick={() => router.push("/products")}
                variant="outline"
                className="gap-2 w-full justify-start"
              >
                <Store className="h-4 w-4" />
                Seguir Comprando
              </Button>
            </div>
          </div>

          {/* Columna Derecha - Comprobante */}
          <div>
            {/* Receipt Card */}
            <Card className="shadow-lg print:shadow-none">
          <CardHeader className="border-b bg-gradient-to-r from-red-600 to-red-700 text-white print:bg-red-600">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-white p-2 rounded">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 12L14 6L24 12V22C24 22.5523 23.5523 23 23 23H5C4.44772 23 4 22.5523 4 22V12Z" fill="#DC2626"/>
                      <path d="M10 23V16H18V23" fill="white"/>
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">DAVIVIENDA</h2>
                    <p className="text-sm text-red-100">Store</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-red-100">Comprobante de Pago</p>
                <p className="font-mono text-lg font-bold">{receiptNumber}</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {/* Order Details */}
            <div className="grid grid-cols-2 gap-6 pb-6 border-b">
              <div>
                <p className="text-sm text-gray-600 mb-1">Número de Orden</p>
                <p className="font-mono font-semibold text-lg">
                  #{order.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Estado</p>
                <Badge 
                  variant={order.status === "CONFIRMED" ? "default" : "secondary"} 
                  className={order.status === "CONFIRMED" ? "bg-green-600 text-sm" : "text-sm"}
                >
                  {order.status === "PENDING" && "⏳ Pendiente"}
                  {order.status === "CONFIRMED" && "✓ Confirmada"}
                  {order.status === "PROCESSING" && "🔄 Procesando"}
                  {order.status === "SHIPPED" && "📦 Enviada"}
                  {order.status === "DELIVERED" && "✅ Entregada"}
                  {order.status === "CANCELLED" && "✗ Cancelada"}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Fecha</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <p className="font-medium">{formattedDate}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Hora</p>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <p className="font-medium">{formattedTime}</p>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="pb-6 border-b">
              <h3 className="font-semibold text-lg mb-3">Información del Cliente</h3>
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="text-gray-600">Email:</span>{" "}
                  <span className="font-medium">{order.user?.email}</span>
                </p>
                {order.user?.name && (
                  <p className="text-sm">
                    <span className="text-gray-600">Nombre:</span>{" "}
                    <span className="font-medium">{order.user.name}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Products */}
            <div className="pb-6 border-b">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Detalle de Productos
              </h3>
              
              <div className="space-y-4">
                {order.orderItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 py-3 border-b last:border-0"
                  >
                    <div className="text-gray-500 font-medium w-8">
                      {index + 1}.
                    </div>
                    
                    {item.product.imageUrl && (
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0 print:w-12 print:h-12">
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{item.product.name}</p>
                      <p className="text-sm text-gray-600">
                        Cantidad: {item.quantity} × $
                        {Number(item.price).toLocaleString("es-CO")}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold text-lg">
                        ${(Number(item.price) * item.quantity).toLocaleString("es-CO")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">
                  ${Number(order.total).toLocaleString("es-CO")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">IVA (incluido)</span>
                <span className="font-medium">$0</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Envío</span>
                <span className="font-medium text-green-600">GRATIS</span>
              </div>
              
              <div className="pt-3 border-t-2 border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total Pagado</span>
                  <span className="text-2xl font-bold text-red-600">
                    ${Number(order.total).toLocaleString("es-CO")}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="pt-6 border-t bg-gray-50 -mx-6 px-6 py-4 rounded-b-lg print:bg-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <CreditCard className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Método de Pago</p>
                    <p className="font-semibold">Pago Electrónico</p>
                  </div>
                </div>
                <Badge variant="default" className="bg-green-600">
                  Pagado
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Print Footer - solo visible al imprimir */}
        <div className="hidden print:block mt-8 pt-4 border-t text-center text-xs text-gray-500">
          <p>Davivienda E-commerce | www.davivienda.com</p>
          <p>Comprobante generado el {new Date().toLocaleDateString("es-CO")}</p>
        </div>
      </div>
    </div>

    {/* Success Header para impresión - solo visible al imprimir */}
    <div className="hidden print:block text-center mb-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        ¡Compra Exitosa!
      </h1>
      <p className="text-lg text-gray-600">
        Tu orden ha sido confirmada y está siendo procesada
      </p>
    </div>
  </div>
</div>
  );
}
