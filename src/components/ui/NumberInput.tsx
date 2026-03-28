"use client";

import { useState } from "react";

export interface NumberInputProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
}

export const NumberInput = ({
  label,
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  suffix = "",
}: NumberInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const isEditing = draft !== null;
  const display = isEditing ? draft : String(value);

  return (
    <div className="flex flex-col gap-1">
      <label className="font-['Chakra_Petch',sans-serif] text-[11px] tracking-[1.5px] text-[#8a8a9a] uppercase">
        {label}
      </label>
      <div className="flex items-center gap-1.5 rounded-md transition-all focus-within:ring-1 focus-within:ring-[#7aa0dc]/50">
        <input
          type="number"
          value={display}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            if (raw !== "" && raw !== "-") {
              const num = Number(raw);
              if (!isNaN(num)) onChange(Math.max(min, Math.min(max, num)));
            }
          }}
          onFocus={() => {
            setDraft(String(value));
          }}
          onBlur={() => {
            if (draft === "" || draft === null || isNaN(Number(draft))) {
              onChange(min);
            }
            setDraft(null);
          }}
          min={min}
          max={max}
          step={step}
          className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 font-['Chakra_Petch',sans-serif] text-base font-semibold text-[#e0e0ec] transition-colors outline-none"
        />
        {suffix && (
          <span className="font-['Chakra_Petch',sans-serif] text-[13px] text-[#6a6a7a]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};
