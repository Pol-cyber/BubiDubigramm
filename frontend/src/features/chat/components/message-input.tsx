"use client";

import { useCallback, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";
import { TiptapInput, type TiptapInputHandle } from "@/components/tiptap-input";
import { image } from "@/entities";
import { getImageSrc } from "@/entities/image";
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
  const editorRef = useRef<TiptapInputHandle>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pendingImagesRef = useRef(new Map<string, File>());

  const isDisabled = disabled || isSending;

  const revokePendingImages = useCallback(() => {
    for (const blobUrl of pendingImagesRef.current.keys()) {
      URL.revokeObjectURL(blobUrl);
    }
    pendingImagesRef.current.clear();
  }, []);

  const prepareMarkdown = useCallback(async (markdown: string) => {
    let result = markdown;

    for (const [blobUrl, file] of pendingImagesRef.current) {
      if (!result.includes(blobUrl)) continue;

      const created = await image.api.uploadImage(file);
      result = result.replaceAll(blobUrl, getImageSrc(created.url));
      URL.revokeObjectURL(blobUrl);
      pendingImagesRef.current.delete(blobUrl);
    }

    return result;
  }, []);

  const submit = useCallback(async () => {
    const value = editorRef.current?.getMarkdown() ?? text;
    if (!value || isSending || disabled) return;

    setIsSending(true);
    try {
      const prepared = await prepareMarkdown(value);
      await onSend(prepared);
      revokePendingImages();
      editorRef.current?.clear();
      setText("");
    } finally {
      setIsSending(false);
    }
  }, [
    text,
    isSending,
    disabled,
    onSend,
    prepareMarkdown,
    revokePendingImages,
  ]);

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

  const handleImageInsert = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    pendingImagesRef.current.set(url, file);
    return url;
  }, []);

  const handleImageSelect = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";

      if (!file || isDisabled) return;

      editorRef.current?.insertImageFromFile(file);
    },
    [isDisabled],
  );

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
        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={handleImageSelect}
        />

        <Button
          type="button"
          disabled={isDisabled}
          onClick={() => imageInputRef.current?.click()}
          className="size-10 shrink-0 p-0"
          aria-label={t("attachImage")}
        >
          <Iconify icon="mdi:image-outline" width={20} />
        </Button>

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

        <TiptapInput
          ref={editorRef}
          placeholder={t("messagePlaceholder")}
          disabled={isDisabled}
          onChange={setText}
          onEnter={() => void submit()}
          onImageInsert={handleImageInsert}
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
