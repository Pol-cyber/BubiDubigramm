'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

import { AuthField } from '@/features/auth/components/auth-field';
import { useRegister } from '@/features/auth/hooks/use-register';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/register.schema';
import { ApiError } from '@/lib/api/errors';
import { ROUTES } from '@/routes';

export function RegisterForm() {
  const t = useTranslations();

  const registerMutation = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = handleSubmit((values) => {
    registerMutation.mutate(values);
  });

  const serverError =
    registerMutation.error instanceof ApiError
      ? registerMutation.error.message
      : registerMutation.error
        ? t('auth.somethingWentWrong')
        : null;

  const isPending = isSubmitting || registerMutation.isPending;

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
      <AuthField
        label={t('auth.username')}
        autoComplete="username"
        disabled={isPending}
        error={
          errors.username?.message ? t(errors.username.message) : undefined
        }
        {...register('username')}
      />

      <AuthField
        label={t('auth.email')}
        type="email"
        autoComplete="email"
        disabled={isPending}
        error={errors.email?.message ? t(errors.email.message) : undefined}
        {...register('email')}
      />

      <AuthField
        label={t('auth.password')}
        type="password"
        autoComplete="new-password"
        disabled={isPending}
        error={
          errors.password?.message ? t(errors.password.message) : undefined
        }
        {...register('password')}
      />

      <AuthField
        label={t('auth.confirmPassword')}
        type="password"
        autoComplete="new-password"
        disabled={isPending}
        error={
          errors.confirmPassword?.message
            ? t(errors.confirmPassword.message)
            : undefined
        }
        {...register('confirmPassword')}
      />

      {serverError ? (
        <p className="rounded-lg bg-destructive-bg px-3 py-2 text-sm text-destructive-foreground">
          {serverError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? t('auth.creatingAccount') : t('auth.createAccount')}
      </button>

      <p className="text-center text-sm text-muted">
        {t('auth.alreadyHaveAccount')}{' '}
        <Link
          href={ROUTES.login}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {t('auth.signIn')}
        </Link>
      </p>
    </form>
  );
}
