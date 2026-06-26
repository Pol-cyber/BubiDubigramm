"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import type { RegisterFormValues } from "@/features/auth/schemas/register.schema";
import { ROUTES } from "@/routes";
import { user as userEntity } from "@/entities";
import type { AuthResponse } from "@/entities/user/types";
import { getQueryClient } from "@/lib/query-client";

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: ({ confirmPassword: _, ...payload }: RegisterFormValues) =>
      userEntity.api.register(payload),
    onSuccess: (data: AuthResponse) => {
      getQueryClient().clear();
      userEntity.store.set({ user: null });
      userEntity.store.setAccessToken(data.accessToken);
      router.push(ROUTES.chats);
    },
  });
}
