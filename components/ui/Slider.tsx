"use client";
import { useRef, useCallback } from "react";

interface SliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export default function Slider({ min, max, value, onChange, step = 1, prefix = "", suffix = "", className = "" }: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = ((value - min) / (max - min)) * 100;

  const updateFromMouse = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const raw = ((clientX - rect.left) / rect.width) * (max - min) + min;
      const stepped = Math.round(raw / step) * step;
      onChange(Math.min(max, Math.max(min, stepped)));
    },
    [min, max, step, onChange]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    updateFromMouse(e.clientX);
    const handleMove = (ev: MouseEvent) => updateFromMouse(ev.clientX);
    const handleUp = () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
  };

  const formatted = `${prefix}${value.toLocaleString()}${suffix}`;

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-white/55 text-[12px]">{prefix}{min.toLocaleString()}{suffix}</span>
        <span className="text-brand-gold font-semibold text-[14px]">{formatted}</span>
        <span className="text-white/55 text-[12px]">{prefix}{max.toLocaleString()}{suffix}</span>
      </div>
      <div
        ref={trackRef}
        className="relative h-2 bg-white/[0.08] rounded-full cursor-pointer"
        onMouseDown={handleMouseDown}
      >
        <div
          className="absolute left-0 top-0 h-full bg-brand-gold rounded-full"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-brand-gold border-2 border-brand-dark shadow-lg shadow-black/30 cursor-grab active:cursor-grabbing"
          style={{ left: `calc(${pct}% - 10px)` }}
        />
      </div>
    </div>
  );
}
