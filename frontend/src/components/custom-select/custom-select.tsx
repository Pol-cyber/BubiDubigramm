'use client';

import { useEffect, useRef, useState, type JSX } from 'react';

import { Iconify } from '../iconify/iconify';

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

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div ref={ref} className="relative w-20">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition hover:bg-hover cursor-pointer"
      >
        <span>{selectedOption?.label ?? placeholder}</span>

        <Iconify icon={open ? 'fe:arrow-up' : 'fe:arrow-down'} width={18} />
      </button>

      {open && (
        <div className="absolute z-50 w-full overflow-hidden rounded-lg border border-border bg-card shadow-lg">
          {options.map((option) => {
            const active = option.value === selectedOption?.value;

            return (
              <button
                key={String(option.value)}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-sm transition hover:bg-hover cursor-pointer ${
                  active ? 'bg-selected font-medium' : ''
                }`}
              >
                {option.label}
              </button>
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
