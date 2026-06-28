"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type KeyboardEvent,
} from "react";
import type { Editor } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { cn } from "@/lib/utils";

export interface TiptapInputHandle {
  getMarkdown: () => string;
  clear: () => void;
  focus: () => void;
  insertImage: (src: string, alt?: string) => void;
  insertImageFromFile: (file: File) => void;
}

interface TiptapInputProps {
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onChange?: (markdown: string) => void;
  onEnter?: () => void;
  onImageInsert?: (file: File) => string;
}

export const TiptapInput = forwardRef<TiptapInputHandle, TiptapInputProps>(
  function TiptapInput(
    { placeholder, disabled, className, onChange, onEnter, onImageInsert },
    ref,
  ) {
    const editorInstanceRef = useRef<Editor | null>(null);
    const onImageInsertRef = useRef(onImageInsert);
    const onEnterRef = useRef(onEnter);
    const onChangeRef = useRef(onChange);

    useEffect(() => {
      onImageInsertRef.current = onImageInsert;
      onEnterRef.current = onEnter;
      onChangeRef.current = onChange;
    }, [onImageInsert, onEnter, onChange]);

    const insertImage = useCallback((editor: Editor, src: string, alt = "") => {
      editor.chain().focus().setImage({ src, alt }).run();
      onChangeRef.current?.(editor.getMarkdown().trim());
    }, []);

    const insertImageFromFile = useCallback(
      (editor: Editor, file: File) => {
        const insert = onImageInsertRef.current;
        if (!insert) return;

        const src = insert(file);
        insertImage(editor, src);
      },
      [insertImage],
    );

    const editor = useEditor({
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          heading: false,
          codeBlock: false,
          blockquote: false,
          horizontalRule: false,
        }),
        Image.configure({
          HTMLAttributes: {
            class: "max-h-32 max-w-full rounded-lg object-contain",
          },
        }),
        Markdown,
        Placeholder.configure({
          placeholder: placeholder ?? "",
        }),
      ],
      editorProps: {
        attributes: {
          class:
            "tiptap min-h-10 max-h-40 overflow-y-auto px-4 py-2.5 text-sm text-foreground outline-none scrollbar-none",
        },
        handleKeyDown: (_view, event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onEnterRef.current?.();
            return true;
          }
          return false;
        },
        handlePaste: (_view, event) => {
          const insert = onImageInsertRef.current;
          if (!insert) return false;

          const items = event.clipboardData?.items;
          if (!items) return false;

          const imageItem = Array.from(items).find((item) =>
            item.type.startsWith("image/"),
          );
          if (!imageItem) return false;

          const file = imageItem.getAsFile();
          const currentEditor = editorInstanceRef.current;
          if (!file || !currentEditor) return false;

          event.preventDefault();
          insertImageFromFile(currentEditor, file);
          return true;
        },
        handleDrop: (_view, event, _slice, moved) => {
          const insert = onImageInsertRef.current;
          if (moved || !insert) return false;

          const imageFile = Array.from(event.dataTransfer?.files ?? []).find(
            (file) => file.type.startsWith("image/"),
          );
          const currentEditor = editorInstanceRef.current;
          if (!imageFile || !currentEditor) return false;

          event.preventDefault();
          insertImageFromFile(currentEditor, imageFile);
          return true;
        },
      },
      onUpdate: ({ editor: currentEditor }) => {
        onChangeRef.current?.(currentEditor.getMarkdown().trim());
      },
    });

    useEffect(() => {
      editorInstanceRef.current = editor;
    }, [editor]);

    useImperativeHandle(
      ref,
      () => ({
        getMarkdown: () => editor?.getMarkdown().trim() ?? "",
        clear: () => {
          editor?.commands.clearContent();
          onChangeRef.current?.("");
        },
        focus: () => editor?.commands.focus(),
        insertImage: (src, alt) => {
          if (!editor) return;
          insertImage(editor, src, alt);
        },
        insertImageFromFile: (file) => {
          if (!editor) return;
          insertImageFromFile(editor, file);
        },
      }),
      [editor, insertImage, insertImageFromFile],
    );

    useEffect(() => {
      if (!editor) return;
      editor.setEditable(!disabled);
    }, [editor, disabled]);

    useEffect(() => {
      if (!editor) return;

      const placeholderExtension = editor.extensionManager.extensions.find(
        (extension) => extension.name === "placeholder",
      );

      if (!placeholderExtension) return;

      placeholderExtension.options.placeholder = placeholder ?? "";
      editor.view.dispatch(editor.state.tr);
    }, [editor, placeholder]);

    if (!editor) return null;

    return (
      <div
        className={cn(
          "flex-1 rounded-xl border border-border bg-input transition focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30",
          disabled && "opacity-60",
          className,
        )}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
          }
        }}
      >
        <EditorContent editor={editor} />
      </div>
    );
  },
);
