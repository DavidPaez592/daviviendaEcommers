"use client";

/**
 * Navigation Header
 * Barra de navegación con autenticación y carrito
 */

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, User, LogOut, Package, Settings, CreditCard, Search } from "lucide-react";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useCart } from "@/modules/cart/hooks/use-cart";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function NavHeader() {
  const { user, logout, isLoading } = useAuth();
  const { data: cart } = useCart();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Sesión cerrada exitosamente");
      router.push("/");
    } catch {
      toast.error("Error al cerrar sesión");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    } else {
      router.push('/products');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      {/* Top bar reorganizado */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-6">
            {/* Logo a la izquierda */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="flex flex-col items-center">
                <div className="h-10 w-10 rounded-lg overflow-hidden bg-white flex items-center justify-center">
                  <Image
                    src="https://play-lh.googleusercontent.com/uA4I833hg6RVHW-nyrB2ugHtrZMPcaleaKCxpUrS6-W0pYxBlOz6ncP5qEHobqAjoAia"
                    alt="Davivienda"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                </div>
                {/* "Store" solo en mobile */}
                <span className="sm:hidden text-xs text-gray-500 mt-0.5">Store</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold text-red-600">Davivienda</span>
                <p className="text-xs text-gray-500 -mt-1">Store</p>
              </div>
            </Link>

            {/* Buscador al centro */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-auto">
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Buscar productos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10 bg-gray-50 border-gray-200 focus:bg-white w-full"
                  />
                </div>
                {/* Botón de buscar en mobile */}
                <Button 
                  type="submit" 
                  size="icon"
                  className="sm:hidden h-10 w-10 bg-red-600 hover:bg-red-700 flex-shrink-0"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* Carrito y Mi Cuenta a la derecha */}
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Carrito */}
              {user && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative hover:bg-red-50"
                  onClick={() => router.push("/cart")}
                >
                  <ShoppingCart className="h-5 w-5 text-gray-700" />
                  {cart && cart.itemCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs bg-red-600"
                    >
                      {cart.itemCount}
                    </Badge>
                  )}
                </Button>
              )}

              {/* Auth */}
              {isLoading ? (
                <div className="h-9 w-9 animate-pulse rounded-full bg-gray-200" />
              ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2 hover:bg-red-50 hover:border-red-600">
                      <User className="h-4 w-4" />
                      <span className="hidden md:inline">Mi Cuenta</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{user.name || "Usuario"}</span>
                        <span className="text-xs text-gray-500">{user.email}</span>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push("/profile")}>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Mi Perfil
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/orders")}>
                      <Package className="mr-2 h-4 w-4" />
                      Mis Órdenes
                    </DropdownMenuItem>
                    {user.role === "ADMIN" && (
                      <>
                        <DropdownMenuItem onClick={() => router.push("/admin")}>
                          <Settings className="mr-2 h-4 w-4" />
                          Administrar Productos
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push("/admin/metrics")}>
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Métricas
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Cerrar Sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => router.push("/login")} className="hover:bg-red-50">
                    Ingresar
                  </Button>
                  <Button size="sm" className="bg-red-600 hover:bg-red-700" onClick={() => router.push("/register")}>
                    Registrarse
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation bar */}
      <div className="bg-gray-50 border-b">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-6 h-10 text-sm">
            <Link
              href="/products"
              className="font-medium text-gray-700 hover:text-red-600 transition-colors"
            >
              Productos
            </Link>
            {user && (
              <Link
                href="/orders"
                className="font-medium text-gray-700 hover:text-red-600 transition-colors"
              >
                Mis Órdenes
              </Link>
            )}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="font-medium text-red-600 hover:text-red-700 transition-colors"
              >
                Admin
              </Link>
            )}
            <div className="ml-auto flex items-center gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <ShoppingCart className="h-3 w-3" />
                Envío gratis
              </span>
              <span>|</span>
              <span>Pagos seguros</span>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
