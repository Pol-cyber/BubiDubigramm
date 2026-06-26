import { getTranslations } from 'next-intl/server';

import { AuthCard } from '@/features/auth/components/auth-card';
import { RegisterForm } from '@/features/auth/components/register-form';

export default async function RegisterPage() {
  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('createYourAccount')}
      description={t('registerDescription')}
    >
      <RegisterForm />
    </AuthCard>
  );
}
