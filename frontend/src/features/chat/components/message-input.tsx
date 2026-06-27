"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";
import { cn } from "@/lib/utils";

import { StickerPicker } from "./sticker-picker";

interface MessageInputProps {
  onSend: (text: string) => Promise<void>;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const t = useTranslations("chat");
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isDisabled = disabled || isSending;

  const submit = useCallback(async () => {
    const value = text.trim();
    if (!value || isSending || disabled) return;

    setIsSending(true);
    try {
      await onSend(value);
      setText("");
    } finally {
      setIsSending(false);
    }
  }, [text, isSending, disabled, onSend]);

  const sendSticker = useCallback(
    async (stickerUrl: string) => {
      if (isSending || disabled) return;

      setIsSending(true);
      try {
        await onSend(stickerUrl);
        setIsPickerOpen(false);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, disabled, onSend],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <div ref={containerRef} className="relative border-t border-border bg-card">
      <StickerPicker
        open={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(url) => void sendSticker(url)}
        disabled={isDisabled}
        containerRef={containerRef}
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex items-end gap-2 p-4"
      >
        <Button
          type="button"
          disabled={isDisabled}
          onClick={() => setIsPickerOpen((open) => !open)}
          className={cn(
            "size-10 shrink-0 p-0",
            isPickerOpen && "bg-surface text-foreground hover:bg-surface",
          )}
          aria-label={t("openStickers")}
          aria-expanded={isPickerOpen}
        >
          <Iconify icon="mdi:emoticon-happy-outline" width={20} />
        </Button>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("messagePlaceholder")}
          rows={1}
          disabled={isDisabled}
          className="max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-border bg-input px-4 py-2.5 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:opacity-60"
        />

        <Button
          type="submit"
          disabled={!text.trim() || isDisabled}
          className="size-10 shrink-0 p-0"
          aria-label={t("sendMessage")}
        >
          <Iconify icon="mdi:send" width={18} />
        </Button>
      </form>
    </div>
  );
}
