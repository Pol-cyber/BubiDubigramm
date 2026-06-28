import { MarkdownContent } from "@/components/markdown-content";
import type { Message } from "@/entities/chat";
import { getStickerMessageSrc, isStickerMessage } from "@/entities/sticker";
import { cn } from "@/lib/utils";

import { formatMessageTime } from "../lib/chat-utils";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const isSticker = isStickerMessage(message.text);

  return (
    <div className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[75%] shadow-sm",
          isSticker
            ? "overflow-hidden rounded-xl bg-transparent p-0"
            : cn(
                "rounded-2xl px-4 py-2.5",
                isOwn
                  ? "rounded-br-md bg-primary text-primary-foreground"
                  : "rounded-bl-md border border-border bg-card text-foreground",
              ),
        )}
      >
        {isSticker ? (
          <img
            src={getStickerMessageSrc(message.text)}
            alt=""
            className="max-h-40 max-w-[160px] object-contain"
          />
        ) : (
          <MarkdownContent
            content={message.text}
            className={cn(
              isOwn &&
                "[&_code]:bg-primary-foreground/15 [&_a]:text-primary-foreground",
            )}
          />
        )}
        <p
          className={cn(
            "mt-1 text-[10px]",
            isSticker
              ? "ml-1.5 text-muted"
              : isOwn
                ? "text-primary-foreground/70"
                : "text-muted",
          )}
        >
          {formatMessageTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}
