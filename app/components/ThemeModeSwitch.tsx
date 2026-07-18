"use client";

import { useState, useRef, useEffect } from "react";
import { Sun, Moon, SunMoon, Check } from "lucide-react";
import { useAppTheme, type AppThemeMode } from "@/lib/contexts/ThemeContext";

const options: { mode: AppThemeMode; label: string; icon: typeof Sun }[] = [
  { mode: "light", label: "Light theme", icon: Sun },
  { mode: "dark", label: "Dark theme", icon: Moon },
  { mode: "auto", label: "Auto (ambient light sensor)", icon: SunMoon },
];

export default function ThemeModeSwitch() {
  const { mode, setMode, sensorAvailable } = useAppTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.mode === mode) ?? options[2];
  const CurrentIcon = current.icon;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={current.label}
        aria-label={current.label}
        className="h-9 w-9 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted/60"
      >
        <CurrentIcon size={18} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-card border border-border shadow-lg py-1.5 z-30">
          {options.map((o) => {
            const disabled = o.mode === "auto" && !sensorAvailable;
            const Icon = o.icon;
            return (
              <button
                key={o.mode}
                disabled={disabled}
                onClick={() => {
                  setMode(o.mode);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left disabled:opacity-40 disabled:cursor-not-allowed hover:bg-muted/60"
              >
                <Icon size={18} />
                <span className="flex-1">
                  {o.label}
                  {disabled ? " (unsupported)" : ""}
                </span>
                {mode === o.mode && <Check size={16} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
