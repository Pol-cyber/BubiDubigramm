import { getTranslations } from "next-intl/server";

import { ChatSidebarProfile } from "@/features/chat";

export default async function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("chat");

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-0">
      <aside className="flex w-72 shrink-0 flex-col border-r border-border bg-card sm:w-80">
        <div className="border-b border-border px-4 py-4">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t("title")}
          </h2>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-4">
          <p className="py-8 text-center text-xs leading-relaxed text-muted">
            {t("sidebarEmpty")}
          </p>
        </div>

        <ChatSidebarProfile />
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">{children}</main>
    </div>
  );
}
