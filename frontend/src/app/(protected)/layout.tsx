"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PageLoader } from "@/components/page-loader";
import { chat, user } from "@/entities";
import { chatKeys } from "@/entities/chat/query-keys";

const MIN_LOADER_MS = 300;

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hydrated] = useState(() => user.store.hydrateFromCookie());
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const accessToken = user.store.useStore((state) => state.accessToken);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_LOADER_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!accessToken) {
      user.store.set({ user: null });
    }
  }, [accessToken]);

  const { data: currentUser, isPending: isUserPending } = useQuery({
    queryKey: ["currentUser", accessToken],
    queryFn: user.api.currentUser,
    enabled: hydrated && !!accessToken,
    retry: false,
  });

  useEffect(() => {
    if (currentUser) user.store.setUser(currentUser);
  }, [currentUser]);

  const { isPending: isChatsPending } = useQuery({
    queryKey: chatKeys.chats(currentUser?.id ?? ""),
    queryFn: chat.api.getChats,
    enabled: !!currentUser?.id,
  });

  const isBootstrapping =
    hydrated &&
    !!accessToken &&
    (isUserPending || !currentUser || isChatsPending);

  if (isBootstrapping || !minTimeElapsed) {
    return <PageLoader />;
  }

  return <>{children}</>;
}
