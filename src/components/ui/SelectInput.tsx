"use client";

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface SelectInputProps {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  options: SelectOption[];
}

export const SelectInput = ({ label, value, onChange, options }: SelectInputProps) => (
  <div className="flex flex-col gap-1">
    <label className="font-['Chakra_Petch',sans-serif] text-[11px] tracking-[1.5px] text-[#8a8a9a] uppercase">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="cursor-pointer rounded-md border border-white/10 bg-white/5 px-3 py-2.5 font-['Chakra_Petch',sans-serif] text-sm font-semibold text-[#e0e0ec] outline-none"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-[#1a1a2e]">
          {o.label}
        </option>
      ))}
    </select>
  </div>
);
