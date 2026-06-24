import { getTranslations } from 'next-intl/server';

import { AuthCard } from '@/features/auth/components/auth-card';
import { ROUTES } from '@/routes';
import Link from 'next/link';

export default async function LoginPage() {
  const t = await getTranslations('auth');

  return (
    <AuthCard title={t('signIn')} description={t('loginComingSoon')}>
      <p className="text-center text-sm text-muted">
        {t('dontHaveAccount')}{' '}
        <Link
          href={ROUTES.register}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {t('createOne')}
        </Link>
      </p>
    </AuthCard>
  );
}
