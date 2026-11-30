import { Zap } from "lucide-react";

export default function EnergyBadge({ value }: { value: number }) {
  return (
    <span
      className="inline-flex h-11 items-center gap-1.5 rounded-full border border-brass px-4 text-sm font-bold text-lapis-deep"
      style={{
        background: "linear-gradient(180deg, #f1d9a0 0%, #e4bf72 100%)",
        boxShadow: "0 1px 0 rgb(255 255 255 / 0.6) inset, 0 3px 8px -4px rgb(143 106 31 / 0.6)",
      }}
      aria-label={`Energi ${value}`}
    >
      <Zap className="h-4 w-4" strokeWidth={2.2} fill="currentColor" />
      <span className="tabular-nums">{value}</span>
      <span className="font-semibold">Energi</span>
    </span>
  );
}
