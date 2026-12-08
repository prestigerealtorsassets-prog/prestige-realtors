"use client";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  className?: string;
}

export default function Toggle({ checked, onChange, label, className = "" }: ToggleProps) {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
          checked ? "bg-brand-gold" : "bg-white/[0.08]"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full transition-transform duration-200 ${
            checked ? "translate-x-5 bg-brand-dark" : "translate-x-0 bg-white/60"
          }`}
        />
      </button>
      {label && <span className="text-white/70 text-[13px]">{label}</span>}
    </label>
  );
}
