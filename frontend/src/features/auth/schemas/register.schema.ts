import { z } from "zod";

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "validation.usernameMin")
      .max(32, "validation.usernameMax"),

    email: z.email("validation.invalidEmail"),

    password: z
      .string()
      .min(6, "validation.passwordMin")
      .max(32, "validation.passwordMax"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "validation.passwordsDoNotMatch",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
