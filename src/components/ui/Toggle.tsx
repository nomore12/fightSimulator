"use client";

export interface ToggleProps {
  label: string;
  value: boolean;
  onChange: (val: boolean) => void;
}

export const Toggle = ({ label, value, onChange }: ToggleProps) => (
  <button
    onClick={() => onChange(!value)}
    className={`cursor-pointer rounded-md border px-3.5 py-[7px] font-['Chakra_Petch',sans-serif] text-[11px] tracking-[1px] uppercase transition-all ${
      value
        ? "border-[#7aa0dc]/40 bg-[#7aa0dc]/15 font-semibold text-[#a0c4f0]"
        : "border-white/10 bg-white/5 font-normal text-[#5a5a6a]"
    }`}
  >
    {label}
  </button>
);
