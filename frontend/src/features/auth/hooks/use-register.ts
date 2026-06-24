'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { register } from '@/features/auth/api/auth.api';
import type { RegisterFormValues } from '@/features/auth/schemas/register.schema';
import { ROUTES } from '@/routes';
import { useAuthStore } from '@/stores/auth-store';

export function useRegister() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: ({ confirmPassword: _, ...payload }: RegisterFormValues) =>
      register(payload),
    onSuccess: ({ accessToken, user }) => {
      setSession(accessToken, user);
      router.push(ROUTES.chats);
    },
  });
}
