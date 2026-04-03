"use client";

import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import type { SelectionOption } from "@/types/entities";

interface MultiSelectChecklistProps {
  label: string;
  value: string[];
  options: SelectionOption[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  helperText?: string;
  error?: string;
}

export function MultiSelectChecklist({
  label,
  value,
  options,
  onChange,
  disabled,
  helperText,
  error,
}: MultiSelectChecklistProps) {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const filteredOptions = options.filter((option) => {
    const haystack = `${option.label} ${option.description ?? ""}`.toLowerCase();
    return haystack.includes(deferredSearch.trim().toLowerCase());
  });

  const toggleValue = (itemValue: string) => {
    if (value.includes(itemValue)) {
      onChange(value.filter((selected) => selected !== itemValue));
      return;
    }

    onChange([...value, itemValue]);
  };

  return (
    <div className="space-y-3 rounded-[24px] border border-ink-100 bg-white/75 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink-800">{label}</p>
          {helperText ? <p className="mt-1 text-xs text-ink-400">{helperText}</p> : null}
        </div>
        <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-ocean-600">
          {value.length} selected
        </span>
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
        <Input
          className="pl-11"
          disabled={disabled}
          placeholder={`Search ${label.toLowerCase()}`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {filteredOptions.length > 0 ? (
          filteredOptions.map((option) => {
            const checked = value.includes(option.value);
            const optionDisabled = disabled || option.disabled;

            return (
              <label
                className={`flex items-start gap-3 rounded-2xl border border-transparent bg-white/80 px-3 py-3 transition ${
                  optionDisabled
                    ? "cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:border-ocean-100 hover:bg-ocean-50/40"
                }`}
                key={option.value}
              >
                <input
                  checked={checked}
                  className="mt-1 size-4 rounded border-ink-300 text-ocean-600"
                  disabled={optionDisabled}
                  type="checkbox"
                  onChange={() => toggleValue(option.value)}
                />
                <span>
                  <span className="block text-sm font-medium text-ink-800">{option.label}</span>
                  {option.description ? <span className="mt-1 block text-xs text-ink-400">{option.description}</span> : null}
                </span>
              </label>
            );
          })
        ) : (
          <p className="rounded-2xl bg-white/70 px-4 py-5 text-sm text-ink-400">No matches found.</p>
        )}
      </div>
      {error ? <p className="text-sm text-danger-500">{error}</p> : null}
    </div>
  );
}
