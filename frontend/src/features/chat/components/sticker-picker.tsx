"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Button } from "@/components/button";
import { Iconify } from "@/components/iconify/iconify";
import { sticker, user } from "@/entities";
import { getStickerSrc, stickerKeys } from "@/entities/sticker";
import { cn } from "@/lib/utils";

interface StickerPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (stickerUrl: string) => void;
  disabled?: boolean;
  containerRef: RefObject<HTMLElement | null>;
}

export function StickerPicker({
  open,
  onClose,
  onSelect,
  disabled,
  containerRef,
}: StickerPickerProps) {
  const t = useTranslations("chat");
  const queryClient = useQueryClient();
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUserId = user.store.useStore((state) => state.user?.id);

  const { data: stickers = [], isLoading } = useQuery({
    queryKey: stickerKeys.list(currentUserId ?? ""),
    queryFn: sticker.api.getStickers,
    enabled: open && !!currentUserId,
  });

  const uploadMutation = useMutation({
    mutationFn: sticker.api.uploadSticker,
    onSuccess: (created) => {
      if (!currentUserId) return;

      queryClient.setQueryData(
        stickerKeys.list(currentUserId),
        (current: typeof stickers = []) => [created, ...current],
      );
    },
  });

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open, onClose, containerRef]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file || disabled || uploadMutation.isPending) return;

    uploadMutation.mutate(file);
  };

  if (!open || isLoading) return null;

  return (
    <div
      ref={panelRef}
      className="absolute inset-x-0 bottom-full z-20 border-t border-border bg-card p-3 shadow-[0_-8px_24px_rgb(0_0_0/0.08)]"
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-xs font-medium text-muted">{t("stickers")}</p>
        <Button
          type="button"
          onClick={onClose}
          className="size-7 bg-transparent p-0 text-muted hover:bg-surface hover:text-foreground"
          aria-label={t("close")}
        >
          <Iconify icon="mdi:close" width={16} />
        </Button>
      </div>

      <div
        className="grid gap-2 p-1"
        style={{
          gridTemplateColumns: "repeat(auto-fill, minmax(6.25rem, 1fr))",
        }}
      >
        <button
          type="button"
          disabled={disabled || uploadMutation.isPending}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "flex size-25 items-center justify-center rounded-lg border-2 border-dashed border-border bg-surface text-muted transition hover:border-ring hover:text-foreground cursor-pointer",
            uploadMutation.isPending && "opacity-60 pointer-events-none",
          )}
          aria-label={t("addSticker")}
        >
          <Iconify
            icon={uploadMutation.isPending ? "mdi:loading" : "mdi:plus"}
            width={16}
            className={cn(uploadMutation.isPending && "animate-spin")}
          />
        </button>
        {!isLoading &&
          stickers.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(getStickerSrc(item.url))}
              className="group size-25 overflow-hidden rounded-lg bg-surface transition hover:bg-surface-hover cursor-pointer"
              aria-label={t("sendSticker")}
            >
              <img
                src={getStickerSrc(item.url)}
                alt=""
                className="size-full object-contain p-0.5 transition group-hover:scale-110"
              />
            </button>
          ))}
      </div>

      {!isLoading && stickers.length === 0 && (
        <p className="px-1 pt-2 text-center text-xs text-muted">
          {t("stickersEmpty")}
        </p>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
