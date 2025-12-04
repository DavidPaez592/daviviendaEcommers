"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight, 
  Truck, 
  Smartphone,
  Laptop,
  Watch,
  Headphones,
  Camera,
  Gamepad2,
  TrendingUp,
  Star,
  Search,
  ShieldCheck,
  PackageCheck,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useRouter } from "next/navigation";

interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  category: string;
  stock: number;
}

interface ProductsResponse {
  data: Product[];
  pagination?: {
    total: number;
    limit: number;
    offset: number;
  };
}

const categories = [
  { name: "Smartphones", icon: Smartphone, color: "bg-blue-100 text-blue-600", href: "/products?category=electronica" },
  { name: "Laptops", icon: Laptop, color: "bg-purple-100 text-purple-600", href: "/products?category=computadoras" },
  { name: "Relojes", icon: Watch, color: "bg-green-100 text-green-600", href: "/products?category=accesorios" },
  { name: "Audio", icon: Headphones, color: "bg-orange-100 text-orange-600", href: "/products?category=audio" },
  { name: "Cámaras", icon: Camera, color: "bg-pink-100 text-pink-600", href: "/products?category=fotografia" },
  { name: "Gaming", icon: Gamepad2, color: "bg-red-100 text-red-600", href: "/products?category=gaming" },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: productsResponse, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["products", "featured"],
    queryFn: () => api.get<ProductsResponse>("/api/products?limit=8"),
  });

  const products = productsResponse?.data || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner Rojo con Todo */}
      <section className="bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white">
        <div className="container mx-auto px-4 py-12">
          {/* Título Principal */}
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-green-400 text-gray-900 hover:bg-yellow-500 text-sm px-4 py-1 font-semibold">
              ✨ Lo más vendido
            </Badge>
            <h1 className="mb-4 text-4xl font-bold sm:text-5xl md:text-6xl">
              Encuentra todo lo que necesitas
            </h1>
            <p className="mb-6 text-lg text-red-100">
              Miles de productos, envíos gratis y pagos 100% seguros. Tu marketplace de confianza.
            </p>
            
            {/* Buscador */}
            <form onSubmit={handleSearch} className="mb-8 max-w-2xl mx-auto">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12 text-gray-900 bg-white border-0 shadow-lg"
                  />
                </div>
                {/* Botón solo visible en desktop */}
                <Button 
                  type="submit" 
                  size="lg" 
                  className="hidden md:flex bg-white text-red-600 hover:bg-gray-100 px-8 font-semibold h-12"
                >
                  Buscar
                </Button>
              </div>
            </form>
          </div>

          {/* Cards de Confianza dentro del Hero */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-6">
              Compra con la confianza de <span className="text-white-400">Davivienda</span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
              {/* Compra Protegida */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all border border-white/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                    <ShieldCheck className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Compra Protegida</h3>
                    <p className="text-xs text-red-100">Tu dinero 100% seguro</p>
                  </div>
                </div>
              </div>

              {/* Envío Gratis */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all border border-white/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                    <Truck className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Envío Gratis</h3>
                    <p className="text-xs text-red-100">En todas tus compras</p>
                  </div>
                </div>
              </div>

              {/* Calidad Garantizada */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all border border-white/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                    <PackageCheck className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Calidad Garantizada</h3>
                    <p className="text-xs text-red-100">Productos verificados</p>
                  </div>
                </div>
              </div>

              {/* Miles de productos */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all border border-white/20">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
                    <ShoppingCart className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-sm text-white">Miles de productos</h3>
                    <p className="text-xs text-red-100">Lo que buscas está aquí</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Botón CTA */}
          <div className="text-center">
            <Button 
              size="lg" 
              variant="outline"
              className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-red-600 font-semibold"
              onClick={() => router.push('/products')}
            >
              Ver todos los productos <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Grid - Más Compacto */}
      <section className="container mx-auto px-4 py-12 bg-white">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">
          Categorías destacadas
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.name}
                href={category.href}
                className="group"
              >
                <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-red-600 hover:shadow-md transition-all cursor-pointer bg-white">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${category.color} flex-shrink-0`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-gray-700 group-hover:text-red-600">
                    {category.name}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-red-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              Productos destacados
            </h2>
          </div>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              Ver todos <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="p-4">
                <div className="aspect-square bg-gray-200 animate-pulse rounded-lg mb-3" />
                <div className="h-4 bg-gray-200 animate-pulse rounded mb-2" />
                <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {products?.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <Card className="group overflow-hidden hover:shadow-lg transition-all cursor-pointer">
                  <div className="relative aspect-square bg-gray-100">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        Sin imagen
                      </div>
                    )}
                    {product.stock < 10 && (
                      <Badge className="absolute top-2 right-2 bg-orange-500">
                        ¡Últimas unidades!
                      </Badge>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-gray-600 mb-1 truncate">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < 4
                              ? "fill-yellow-400 text-yellow-400"
                              : "fill-gray-200 text-gray-200"
                          }`}
                        />
                      ))}
                      <span className="text-xs text-gray-500 ml-1">(128)</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      ${Number(product.price).toLocaleString("es-CO")}
                    </p>
                    <p className="text-xs text-green-600 font-medium mt-1">
                      Envío gratis
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            ¿Nuevo en Davivienda E-commerce?
          </h2>
          <p className="text-lg mb-6 text-blue-100">
            Regístrate ahora y obtén ofertas exclusivas en tu primera compra
          </p>
          <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
            <Link href="/register">
              Crear cuenta gratis
            </Link>
          </Button>
        </Card>
      </section>
    </div>
  );
}
