"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import type { LoginFormValues } from "@/features/auth/schemas/login.schema";
import { ROUTES } from "@/routes";
import { user as userEntity } from "@/entities";
import type { AuthResponse } from "@/entities/user/types";
import { getQueryClient } from "@/lib/query-client";

export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: (payload: LoginFormValues) => userEntity.api.login(payload),
    onSuccess: (data: AuthResponse) => {
      getQueryClient().clear();
      userEntity.store.set({ user: null });
      userEntity.store.setAccessToken(data.accessToken);
      router.push(ROUTES.chats);
    },
  });
}
