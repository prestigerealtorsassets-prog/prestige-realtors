"use client";
import { Check } from "lucide-react";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export default function Checkbox({ checked, onChange, label, className = "" }: CheckboxProps) {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${className}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors duration-200 ${
          checked
            ? "bg-brand-gold border-brand-gold"
            : "bg-transparent border-white/[0.15] hover:border-white/[0.25]"
        }`}
      >
        {checked && <Check size={12} className="text-brand-dark" strokeWidth={3} />}
      </button>
      {label && <span className="text-white/70 text-[13px]">{label}</span>}
    </label>
  );
}
