"use client";

import { ChatSocketProvider } from "../providers/chat-socket-provider";
import { ChatSidebar } from "./chat-sidebar";

interface ChatShellProps {
  children: React.ReactNode;
}

export function ChatShell({ children }: ChatShellProps) {
  return (
    <ChatSocketProvider>
      <div className="flex h-[calc(100vh-4.1rem)] min-h-0">
        <ChatSidebar />
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>
    </ChatSocketProvider>
  );
}
