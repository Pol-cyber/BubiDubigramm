import { getTranslations } from 'next-intl/server';

export default async function ChatsPage() {
  const t = await getTranslations('chat');

  return (
    <div className="flex flex-1 items-center justify-center bg-surface">
      <p className="text-sm text-muted">{t('emptyState')}</p>
    </div>
  );
}
