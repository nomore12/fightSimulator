"use client";

export interface StatBarProps {
  label: string;
  value: number;
  max: number;
  color: string;
}

export const StatBar = ({ label, value, max, color }: StatBarProps) => {
  const pct = Math.min((value / max) * 100, 100) || 0;
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-[90px] shrink-0 font-['Chakra_Petch',sans-serif] text-[11px] tracking-[1px] text-[#7a7a8a] uppercase">
        {label}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full transition-[width] duration-400 ease-in-out"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
          }}
        />
      </div>
      <span
        className="w-[60px] text-right font-['Chakra_Petch',sans-serif] text-sm font-bold"
        style={{ color: color }}
      >
        {Number.isFinite(value) && value % 1 !== 0 ? value.toFixed(2) : value}
      </span>
    </div>
  );
};
