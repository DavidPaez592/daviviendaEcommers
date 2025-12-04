"use client";

/**
 * Auth Hook
 * Hook de React Query para gestión de autenticación
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { LoginInput, RegisterInput } from "@/core/validations/auth.validation";

interface User {
  id: string;
  email: string;
  name: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      try {
        return await api.get<User>("/api/auth/me");
      } catch {
        return null;
      }
    },
    staleTime: Infinity, // No refetch automático
    retry: false, // No reintentar si falla
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginInput) =>
      api.post<{ user: User }>("/api/auth/login", data),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], data.user);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: RegisterInput) =>
      api.post<{ user: User }>("/api/auth/register", data),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], data.user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => api.post<void>("/api/auth/logout"),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return {
    user: user || null,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  };
}
