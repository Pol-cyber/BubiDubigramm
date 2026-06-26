"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { user } from "@/entities";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hydrated] = useState(() => user.store.hydrateFromCookie());
  const accessToken = user.store.useStore((state) => state.accessToken);

  useEffect(() => {
    if (!accessToken) {
      user.store.set({ user: null });
    }
  }, [accessToken]);

  const { data } = useQuery({
    queryKey: ["currentUser", accessToken],
    queryFn: user.api.currentUser,
    enabled: hydrated && !!accessToken,
    retry: false,
  });

  useEffect(() => {
    if (data) user.store.setUser(data);
  }, [data]);

  return <>{children}</>;
}
