"use client";
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
}

export default function Select({ options, value, onChange, placeholder = "Select...", icon, className = "" }: SelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 bg-white/[0.04] border rounded-xl px-4 py-3.5 text-sm outline-none transition-colors ${
          open ? "border-brand-gold/30" : "border-white/[0.08]"
        }`}
      >
        {icon && <span className="text-white/55 shrink-0">{icon}</span>}
        <span className={selected ? "text-white flex-1 text-left" : "text-white/55 flex-1 text-left"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`text-white/55 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-brand-card border border-white/[0.08] rounded-xl shadow-2xl shadow-black/40 overflow-hidden max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors ${
                opt.value === value
                  ? "bg-brand-gold/[0.08] text-brand-gold"
                  : "text-white/70 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {opt.label}
              {opt.value === value && <Check size={14} className="text-brand-gold" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
