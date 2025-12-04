"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useCart } from "@/modules/cart/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Minus,
  Plus,
  ShoppingCart,
  Heart,
  Share2,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Loader2,
  Check,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  category: string;
  isActive: boolean;
}

interface ProductsResponse {
  data: Product[];
  pagination?: {
    total: number;
    limit: number;
    offset: number;
  };
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addItem, data: cart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showQuantitySelector, setShowQuantitySelector] = useState(false);
  
  // Verificar si el producto ya está en el carrito
  const cartItem = cart?.items?.find(item => item.product.id === params.id);
  const currentCartQuantity = cartItem?.quantity || 0;

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["products", params.id],
    queryFn: () => api.get<Product>(`/api/products/${params.id}`),
  });

  const { data: relatedProductsResponse } = useQuery<ProductsResponse>({
    queryKey: ["products", "related", product?.category],
    queryFn: () => api.get<ProductsResponse>(`/api/products?category=${product?.category}&limit=4`),
    enabled: !!product?.category,
  });

  const relatedProducts = (relatedProductsResponse?.data?.filter((p: Product) => p.id !== product?.id) || []) as Product[];

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para agregar al carrito");
      router.push("/login");
      return;
    }

    if (!product) return;

    setIsAddingToCart(true);
    try {
      await addItem({ productId: product.id, quantity: 1 });
      setShowQuantitySelector(true);
      toast.success("Producto agregado al carrito");
    } catch (error) {
      toast.error("Error al agregar al carrito");
      console.error(error);
    } finally {
      setIsAddingToCart(false);
    }
  };
  
  const handleUpdateCartQuantity = async (newQuantity: number) => {
    if (!product || newQuantity < 1) return;
    
    try {
      await addItem({ productId: product.id, quantity: newQuantity });
    } catch (error) {
      toast.error("Error al actualizar cantidad");
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión");
      router.push("/login");
      return;
    }

    await handleAddToCart();
    router.push("/cart");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">Producto no encontrado</h2>
        <Button onClick={() => router.push("/products")}>
          Ver todos los productos
        </Button>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const lowStock = product.stock < 10;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-gray-600">
          <Link href="/" className="hover:text-red-600">
            Inicio
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-red-600">
            Productos
          </Link>
          <span>/</span>
          <span className="text-gray-900">{product.name}</span>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          {/* Image Gallery */}
          <div>
            <Card className="overflow-hidden bg-white p-4">
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400">
                    Sin imagen
                  </div>
                )}
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="mt-4 flex gap-3">
              <Button variant="outline" size="sm" className="flex-1">
                <Heart className="h-4 w-4 mr-2" />
                Guardar
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                <Share2 className="h-4 w-4 mr-2" />
                Compartir
              </Button>
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-1">
                {product.category}
              </p>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < 4
                          ? "fill-yellow-400 text-yellow-400"
                          : "fill-gray-200 text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">(342 valoraciones)</span>
              </div>
            </div>

            {/* Price */}
            <div className="mb-6 p-6 bg-white rounded-lg border">
              <p className="text-4xl font-bold text-gray-900 mb-2">
                ${Number(product.price).toLocaleString("es-CO")}
              </p>
              <p className="text-green-600 font-medium flex items-center gap-2">
                <Check className="h-4 w-4" />
                Envío gratis a todo el país
              </p>
            </div>

            {/* Stock */}
            <div className="mb-6">
              {inStock ? (
                <div>
                  <p className="text-green-600 font-medium mb-2 flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    Stock disponible ({product.stock} unidades)
                  </p>
                  {lowStock && (
                    <Badge variant="destructive">
                      ¡Últimas {product.stock} unidades!
                    </Badge>
                  )}
                </div>
              ) : (
                <Badge variant="secondary" className="text-base py-2">
                  Sin stock disponible
                </Badge>
              )}
            </div>

            {/* Quantity Selector */}
            {inStock && (
              <div className="mb-6">
                <p className="text-sm font-medium mb-2">Cantidad:</p>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-gray-600">
                    ({product.stock} disponibles)
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {inStock && (
              <div className="space-y-3 mb-8">
                {user?.role === "ADMIN" ? (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                    <p className="text-sm text-yellow-800">
                      Los administradores no pueden realizar compras
                    </p>
                  </div>
                ) : (
                  <>
                    <Button
                      size="lg"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-lg"
                      onClick={handleBuyNow}
                      disabled={isAddingToCart}
                    >
                      Comprar ahora
                    </Button>
                    
                    {/* Botón agregar con contador estilo MercadoLibre */}
                    {currentCartQuantity > 0 || showQuantitySelector ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="lg"
                          variant="outline"
                          className="flex-1 text-lg justify-center"
                          onClick={() => router.push('/cart')}
                        >
                          <ShoppingCart className="h-5 w-5 mr-2" />
                          Ir al carrito
                        </Button>
                        <div className="flex items-center border rounded-lg">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUpdateCartQuantity(currentCartQuantity - 1)}
                            disabled={currentCartQuantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="px-4 font-semibold text-lg min-w-[3rem] text-center">
                            {currentCartQuantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleUpdateCartQuantity(currentCartQuantity + 1)}
                            disabled={currentCartQuantity >= product.stock}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        size="lg"
                        variant="outline"
                        className="w-full text-lg"
                        onClick={handleAddToCart}
                        disabled={isAddingToCart}
                      >
                        {isAddingToCart ? (
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                        ) : (
                          <ShoppingCart className="h-5 w-5 mr-2" />
                        )}
                        Agregar al carrito
                      </Button>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Benefits */}
            <Card className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Truck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Envío gratis</p>
                  <p className="text-sm text-gray-600">
                    Llega en 2-5 días hábiles
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Compra Protegida</p>
                  <p className="text-sm text-gray-600">
                    Garantía de satisfacción
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <RotateCcw className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Devolución gratis</p>
                  <p className="text-sm text-gray-600">
                    Tienes 30 días desde que lo recibes
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Description */}
        <Card className="mt-8 p-6 bg-white">
          <h2 className="text-2xl font-bold mb-4">Descripción</h2>
          <p className="text-gray-700 whitespace-pre-wrap">
            {product.description}
          </p>
        </Card>

        {/* Related Products */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">
              También te puede interesar
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {relatedProducts.slice(0, 4).map((relatedProduct: Product) => (
                <Link key={relatedProduct.id} href={`/products/${relatedProduct.id}`}>
                  <Card className="group overflow-hidden hover:shadow-lg transition-all cursor-pointer">
                    <div className="relative aspect-square bg-gray-100">
                      {relatedProduct.imageUrl ? (
                        <Image
                          src={relatedProduct.imageUrl}
                          alt={relatedProduct.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">
                          Sin imagen
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-sm text-gray-700 mb-2 truncate">
                        {relatedProduct.name}
                      </p>
                      <p className="text-xl font-bold text-gray-900">
                        ${Number(relatedProduct.price).toLocaleString("es-CO")}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
