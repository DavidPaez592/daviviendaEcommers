"use client";

import { useCart } from "@/modules/cart/hooks/use-cart";
import { useCreateOrder } from "@/modules/orders/hooks/use-orders";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { Checkout } from "@/components/checkout/checkout";
import { PaymentMethodSelector } from "@/components/checkout/payment-method-selector";
import { PaymentConfirmation } from "@/components/checkout/payment-confirmation";

interface PaymentCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cardType: "VISA" | "MASTERCARD" | "AMEX";
  isDefault: boolean;
}

export default function CartPage() {
  const { data: cart, removeItem, updateItem, isLoading } = useCart();
  const createOrder = useCreateOrder();
  const { user } = useAuth();
  const router = useRouter();
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [showPaymentSelector, setShowPaymentSelector] = useState(false);
  const [selectedCard, setSelectedCard] = useState<PaymentCard | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [orderSummary, setOrderSummary] = useState<{ total: number; itemCount: number } | null>(null);

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingCart className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Inicia sesión para ver tu carrito
        </h2>
        <p className="text-gray-600 mb-6">
          Necesitas iniciar sesión para acceder a tu carrito de compras.
        </p>
        <Button onClick={() => router.push("/login")}>Iniciar Sesión</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const handleUpdateQuantity = async (
    productId: string,
    currentQuantity: number,
    delta: number
  ) => {
    const newQuantity = currentQuantity + delta;
    if (newQuantity < 1) return;

    setUpdatingItemId(productId);
    try {
      await updateItem({ productId, quantity: newQuantity });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error al actualizar cantidad";
      toast.error(message);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemoveItem = async (productId: string, productName: string) => {
    try {
      await removeItem(productId);
      toast.success(`${productName} eliminado del carrito`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error al eliminar producto";
      toast.error(message);
    }
  };

  const handleSelectCard = (card: PaymentCard) => {
    setSelectedCard(card);
    setShowPaymentSelector(false);
    setShowCheckout(true);
  };

  const handleCheckoutSuccess = async () => {
    try {
      // Guardar el resumen ANTES de crear la orden (porque el carrito se limpia después)
      if (cart) {
        setOrderSummary({
          total: Number(cart.total),
          itemCount: cart.itemCount
        });
      }
      
      // Crear la orden en el backend
      const order = await createOrder.mutateAsync();
      setCreatedOrderId(order.id);
      
      // Mostrar confirmación en lugar de redirigir inmediatamente
      setShowCheckout(false);
      setShowConfirmation(true);
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Error al crear la orden. Por favor intenta de nuevo.");
      setShowCheckout(false);
    }
  };
  
  const handleContinueToOrder = () => {
    if (createdOrderId) {
      router.push(`/orders/${createdOrderId}/confirmation`);
    }
  };

  // Show payment confirmation after successful checkout (ANTES del check de carrito vacío)
  if (showConfirmation && orderSummary) {
    return (
      <PaymentConfirmation
        total={orderSummary.total}
        itemCount={orderSummary.itemCount}
        onContinue={handleContinueToOrder}
      />
    );
  }

  // Show payment method selector
  if (showPaymentSelector && cart && user) {
    return (
      <PaymentMethodSelector
        userId={user.id}
        total={Number(cart.total)}
        itemCount={cart.itemCount}
        onSelectCard={handleSelectCard}
        onCancel={() => setShowPaymentSelector(false)}
        onAddCard={() => router.push("/profile")}
      />
    );
  }

  // Show checkout overlay with selected card
  if (showCheckout && cart && selectedCard) {
    return (
      <Checkout
        total={Number(cart.total)}
        itemCount={cart.itemCount}
        selectedCard={selectedCard}
        onSuccess={handleCheckoutSuccess}
        onCancel={() => {
          setShowCheckout(false);
          setSelectedCard(null);
        }}
      />
    );
  }

  // Check carrito vacío DESPUÉS de las verificaciones de confirmación
  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShoppingCart className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Tu carrito está vacío
        </h2>
        <p className="text-gray-600 mb-6">
          Agrega productos a tu carrito para continuar comprando.
        </p>
        <Button onClick={() => router.push("/products")}>
          Ver Productos
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Carrito de Compras
        </h1>
        <p className="text-gray-600">
          {cart.itemCount} {cart.itemCount === 1 ? "producto" : "productos"} en
          tu carrito
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  {/* Product Image */}
                  <div className="relative h-24 w-24 flex-shrink-0 bg-gradient-to-br from-red-500 to-red-700 rounded-lg overflow-hidden">
                    {item.product.imageUrl ? (
                      <Image
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ShoppingCart className="h-8 w-8 text-white opacity-50" />
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">
                      {item.product.name}
                    </h3>
                    <p className="text-2xl font-bold text-red-600 mb-4">
                      ${Number(item.product.price).toLocaleString("es-CO")}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              item.quantity,
                              -1
                            )
                          }
                          disabled={
                            item.quantity <= 1 ||
                            updatingItemId === item.productId
                          }
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              item.quantity,
                              1
                            )
                          }
                          disabled={
                            item.quantity >= item.product.stock ||
                            updatingItemId === item.productId
                          }
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleRemoveItem(item.productId, item.product.name)
                        }
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Eliminar
                      </Button>
                    </div>

                    {item.product.stock < 10 && (
                      <p className="text-sm text-orange-600 mt-2">
                        Solo quedan {item.product.stock} unidades
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Resumen de Orden</CardTitle>
              <CardDescription>
                Revisa tu pedido antes de continuar
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.product.name} x{item.quantity}
                    </span>
                    <span className="font-medium">
                      $
                      {(
                        Number(item.product.price) * item.quantity
                      ).toLocaleString("es-CO")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-red-600">
                    ${Number(cart.total).toLocaleString("es-CO")}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
              {user?.role === "ADMIN" ? (
                <div className="w-full p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                  <p className="text-sm text-yellow-800">
                    Los administradores no pueden realizar compras
                  </p>
                </div>
              ) : (
                <Button 
                  className="w-full bg-red-600 hover:bg-red-700" 
                  size="lg"
                  onClick={() => setShowPaymentSelector(true)}
                >
                  Proceder al Pago
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push("/products")}
              >
                Seguir Comprando
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
