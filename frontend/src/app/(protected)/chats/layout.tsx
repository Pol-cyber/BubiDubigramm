import { ChatShell } from "@/features/chat";

export default function ChatsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ChatShell>{children}</ChatShell>;
}
