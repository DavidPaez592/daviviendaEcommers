"use client";

/**
 * Cart Hook
 * Hook de React Query para gestión del carrito
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { AddToCartInput } from "@/core/validations/cart.validation";
import { useAuth } from "@/modules/auth/hooks/use-auth";

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    stock: number;
  };
}

interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export function useCart() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const query = useQuery<Cart>({
    queryKey: ["cart"],
    queryFn: () => api.get<Cart>("/api/cart"),
    enabled: !!user, // Solo ejecutar si hay usuario autenticado
    retry: false, // No reintentar si falla (evita loops infinitos)
    staleTime: 1000 * 60 * 5, // Cache de 5 minutos
  });

  const addItemMutation = useMutation({
    mutationFn: (data: AddToCartInput) =>
      api.post<CartItem>("/api/cart", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      api.patch<CartItem>(`/api/cart/${productId}`, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: (productId: string) =>
      api.delete(`/api/cart/${productId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: () => api.delete("/api/cart"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  return {
    ...query,
    addItem: addItemMutation.mutateAsync,
    updateItem: updateItemMutation.mutateAsync,
    removeItem: removeItemMutation.mutateAsync,
    clearCart: clearCartMutation.mutateAsync,
    isAddingItem: addItemMutation.isPending,
    isUpdatingItem: updateItemMutation.isPending,
    isRemovingItem: removeItemMutation.isPending,
  };
}
