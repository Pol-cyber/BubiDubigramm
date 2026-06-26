import { ChatConversation } from "@/features/chat";

interface ChatPageProps {
  params: Promise<{ chatId: string }>;
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { chatId } = await params;

  return <ChatConversation chatId={chatId} />;
}
