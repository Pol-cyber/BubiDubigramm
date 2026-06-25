import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("validation.invalidEmail"),
  password: z.string().min(6, "validation.passwordMin"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
