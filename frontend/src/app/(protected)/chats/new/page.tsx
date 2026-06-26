"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChatConversation } from "@/features/chat";
import { ROUTES } from "@/routes";

function NewChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const recipientId = searchParams.get("user");

  useEffect(() => {
    if (!recipientId) router.replace(ROUTES.chats);
  }, [recipientId, router]);

  if (!recipientId) return null;

  return <ChatConversation recipientId={recipientId} />;
}

function NewChatFallback() {
  const t = useTranslations("chat");

  return (
    <div className="flex flex-1 items-center justify-center bg-surface">
      <p className="text-sm text-muted">{t("loading")}</p>
    </div>
  );
}

export default function NewChatPage() {
  return (
    <Suspense fallback={<NewChatFallback />}>
      <NewChatContent />
    </Suspense>
  );
}
