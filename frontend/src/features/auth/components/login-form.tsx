"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useForm } from "react-hook-form";

import { AuthField } from "@/features/auth/components/auth-field";
import { useLogin } from "@/features/auth/hooks/use-login";
import { ROUTES } from "@/routes";
import { loginSchema, LoginFormValues } from "../schemas/login.schema";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/button";

export function LoginForm() {
  const t = useTranslations();

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    loginMutation.mutate(values);
  });

  const serverError =
    loginMutation.error instanceof ApiError
      ? loginMutation.error.message
      : loginMutation.error
        ? t("auth.somethingWentWrong")
        : null;

  const isPending = isSubmitting || loginMutation.isPending;

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
      <AuthField
        label={t("auth.email")}
        type="email"
        autoComplete="email"
        disabled={isPending}
        error={errors.email?.message ? t(errors.email.message) : undefined}
        {...register("email")}
      />

      <AuthField
        label={t("auth.password")}
        type="password"
        autoComplete="new-password"
        disabled={isPending}
        error={
          errors.password?.message ? t(errors.password.message) : undefined
        }
        {...register("password")}
      />

      {serverError ? (
        <p className="rounded-lg bg-destructive-bg px-3 py-2 text-sm text-destructive-foreground">
          {serverError}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending} className="mt-2">
        {isPending ? t("auth.signingIn") : t("auth.signIn")}
      </Button>

      <p className="text-center text-sm text-muted">
        {t("auth.dontHaveAccount")}{" "}
        <Link
          href={ROUTES.register}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {t("auth.createOne")}
        </Link>
      </p>
    </form>
  );
}
