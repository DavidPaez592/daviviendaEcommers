"use client";

import { useProducts } from "@/modules/products/hooks/use-products";
import { useCart } from "@/modules/cart/hooks/use-cart";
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
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package, Star, Eye, Truck, ShieldCheck, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ProductsPage() {
  const { data: productsResponse, isLoading } = useProducts();
  const { addItem, updateItem, data: cart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [addedProducts, setAddedProducts] = useState<Set<string>>(new Set());

  const products = productsResponse?.data || [];

  const handleAddToCart = async (productId: string, productName: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevenir navegación al hacer click en el botón
    
    if (!user) {
      toast.error("Debes iniciar sesión para agregar al carrito");
      return;
    }

    setAddingProductId(productId);
    try {
      await addItem({ productId, quantity: 1 });
      toast.success(`${productName} agregado al carrito`, {
        duration: 2000,
        icon: "🛒",
      });
      
      // Marcar como agregado temporalmente para animación
      setAddedProducts(prev => new Set(prev).add(productId));
      setTimeout(() => {
        setAddedProducts(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
      }, 2000);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error al agregar al carrito";
      toast.error(message);
    } finally {
      setAddingProductId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-full mt-2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-32 bg-gray-200 rounded"></div>
              </CardContent>
              <CardFooter>
                <div className="h-10 bg-gray-200 rounded w-full"></div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          No hay productos disponibles
        </h2>
        <p className="text-gray-600">
          Vuelve pronto para ver nuestros productos.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Catálogo de Productos
        </h1>
        <p className="text-lg text-gray-600">
          Descubre nuestros productos con envío gratis y garantía extendida
        </p>
      </div>

      {/* Benefits Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg"
        >
          <Truck className="h-6 w-6 text-blue-600" />
          <div>
            <p className="font-semibold text-gray-900">Envío gratis</p>
            <p className="text-sm text-gray-600">En compras mayores a $50.000</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-3 p-4 bg-green-50 rounded-lg"
        >
          <ShieldCheck className="h-6 w-6 text-green-600" />
          <div>
            <p className="font-semibold text-gray-900">Compra protegida</p>
            <p className="text-sm text-gray-600">Garantía de 30 días</p>
          </div>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg"
        >
          <Star className="h-6 w-6 text-purple-600" />
          <div>
            <p className="font-semibold text-gray-900">Productos verificados</p>
            <p className="text-sm text-gray-600">Calidad garantizada</p>
          </div>
        </motion.div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card
              className="group hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-red-200 relative overflow-hidden"
              onClick={() => router.push(`/products/${product.id}`)}
            >
              {/* Badge absoluto para stock */}
              <div className="absolute top-4 right-4 z-10">
                {product.stock > 0 ? (
                  <Badge className="bg-green-500 hover:bg-green-600 shadow-lg">
                    Disponible
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="shadow-lg">Agotado</Badge>
                )}
              </div>

              {/* Indicador de "Agregado" */}
              <AnimatePresence>
                {addedProducts.has(product.id) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    className="absolute top-4 left-4 z-10 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium shadow-lg"
                  >
                    ✓ Agregado
                  </motion.div>
                )}
              </AnimatePresence>

              <CardHeader className="pb-3">
                <CardTitle className="text-xl line-clamp-2 group-hover:text-red-600 transition-colors">
                  {product.name}
                </CardTitle>
                <CardDescription className="line-clamp-3 text-gray-600 mt-2">
                  {product.description || "Producto de alta calidad disponible para entrega inmediata. Incluye garantía del fabricante y soporte técnico especializado."}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Image */}
                <div className="relative bg-gradient-to-br from-red-500 to-red-700 rounded-xl h-48 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Package className="h-16 w-16 text-white opacity-50" />
                    </div>
                  )}
                  
                  {/* Overlay con botón Ver Detalle */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/products/${product.id}`);
                      }}
                    >
                      <Eye className="h-5 w-5" />
                      Ver Detalle
                    </Button>
                  </div>
                </div>

                {/* Price and Rating */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < 4 ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">(4.0)</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-500 line-through">
                        ${(Number(product.price) * 1.2).toLocaleString("es-CO")}
                      </p>
                      <span className="text-3xl font-bold text-red-600">
                        ${Number(product.price).toLocaleString("es-CO")}
                      </span>
                    </div>
                    <Badge variant="outline" className="bg-red-50 text-red-600 border-red-200">
                      -20% OFF
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {product.stock > 10 ? (
                        <span className="text-green-600 font-medium">✓ Stock disponible</span>
                      ) : product.stock > 0 ? (
                        <span className="text-orange-600 font-medium">⚠ Últimas {product.stock} unidades</span>
                      ) : (
                        <span className="text-red-600 font-medium">✗ Sin stock</span>
                      )}
                    </span>
                    {product.category && (
                      <Badge variant="outline" className="text-xs">
                        {product.category}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2 pt-4">
                {(() => {
                  const cartItem = cart?.items?.find(item => item.product.id === product.id);
                  const currentCartQuantity = cartItem?.quantity || 0;
                  
                  if (currentCartQuantity > 0) {
                    return (
                      <>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push('/cart');
                          }}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Ir al carrito
                        </Button>
                        <div className="flex items-center border rounded-lg" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (currentCartQuantity > 1) {
                                await updateItem({ productId: product.id, quantity: currentCartQuantity - 1 });
                              }
                            }}
                            disabled={currentCartQuantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="px-3 font-semibold min-w-[2.5rem] text-center">
                            {currentCartQuantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10"
                            onClick={async (e) => {
                              e.stopPropagation();
                              if (currentCartQuantity < product.stock) {
                                await updateItem({ productId: product.id, quantity: currentCartQuantity + 1 });
                              }
                            }}
                            disabled={currentCartQuantity >= product.stock}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    );
                  }
                  
                  return (
                    <>
                      <Button
                        className="flex-1 bg-red-600 hover:bg-red-700 group-hover:scale-105 transition-transform"
                        onClick={(e) => handleAddToCart(product.id, product.name, e)}
                        disabled={product.stock === 0 || addingProductId === product.id}
                      >
                        {addingProductId === product.id ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          >
                            <ShoppingCart className="h-4 w-4" />
                          </motion.div>
                        ) : (
                          <ShoppingCart className="mr-2 h-4 w-4" />
                        )}
                        {product.stock === 0
                          ? "Agotado"
                          : addingProductId === product.id
                          ? "Agregando..."
                          : "Agregar"}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="hover:bg-red-50 hover:border-red-600 hover:text-red-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/products/${product.id}`);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </>
                  );
                })()}
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
