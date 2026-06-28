import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { getImageSrc } from "@/entities/image";
import { cn } from "@/lib/utils";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

function resolveImageSrc(src: string | undefined) {
  if (!src) return "";
  if (src.startsWith("http") || src.startsWith("data:")) return src;
  return getImageSrc(src);
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        "text-sm leading-relaxed break-words",
        "[&_p]:mb-1 [&_p:last-child]:mb-0",
        "[&_strong]:font-semibold",
        "[&_em]:italic",
        "[&_code]:rounded [&_code]:bg-black/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em]",
        "[&_a]:underline [&_a]:underline-offset-2",
        "[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-4",
        "[&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-4",
        "[&_li]:my-0.5",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: ({ src, alt }) => (
            <img
              src={resolveImageSrc(typeof src === "string" ? src : undefined)}
              alt={alt ?? ""}
              className="my-1 max-h-40 max-w-full rounded-lg object-contain"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
