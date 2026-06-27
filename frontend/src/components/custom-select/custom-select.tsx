"use client";

import { useEffect, useRef, useState, type JSX } from "react";

import { Iconify } from "../iconify/iconify";
import { Button } from "../button";
import { cn } from "@/lib/utils";

export type CustomSelectOption<T extends string | number> = {
  label: string;
  value: T;
};

export type CustomSelectProps<T extends string | number> = {
  options: CustomSelectOption<T>[];
  value?: T;
  placeholder?: string;
  onChange: (value: T) => void;
};

function CustomSelectInner<T extends string | number>({
  options,
  value,
  placeholder,
  onChange,
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div ref={ref} className="relative w-20">
      <Button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="w-full px-3 gap-1"
      >
        <span>{selectedOption?.label ?? placeholder}</span>

        <div className="min-h-4.5 min-w-4.5">
          <Iconify icon={open ? "fe:arrow-up" : "fe:arrow-down"} width={18} />
        </div>
      </Button>

      {open && (
        <div className="absolute z-50 w-full overflow-hidden rounded-lg border border-border bg-card shadow-lg">
          {options.map((option) => {
            const active = option.value === selectedOption?.value;

            return (
              <Button
                key={String(option.value)}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full px-3 rounded-none bg-ring",
                  active && "bg-selected font-medium",
                )}
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const CustomSelect = CustomSelectInner as <T extends string | number>(
  props: CustomSelectProps<T>,
) => JSX.Element;
