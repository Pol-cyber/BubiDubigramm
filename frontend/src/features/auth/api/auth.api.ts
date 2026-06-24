import { apiClient } from '@/lib/api/client';
import type { AuthResponse, RegisterPayload } from '@/types/auth';

export function register(payload: RegisterPayload) {
  return apiClient<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
