"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";

interface MessageInputProps {
  onSend: (text: string) => Promise<void>;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const t = useTranslations("chat");
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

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

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="flex items-end gap-2 border-t border-border bg-card p-4"
    >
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
  );
}
