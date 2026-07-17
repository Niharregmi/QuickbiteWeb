import { UtensilsCrossed, Clock, ShieldCheck, Star } from "lucide-react";
import PageTransition from "@/app/components/motion/PageTransition";

const HIGHLIGHTS = [
  { icon: Clock, text: "Skip the queue — pre-order and pick up in minutes" },
  { icon: ShieldCheck, text: "Secure token payments via eSewa" },
  { icon: Star, text: "Real reviews from real diners" },
];

export default function AuthShell({
  children,
  tagline = "Order ahead. Skip the line. Eat sooner.",
}: {
  children: React.ReactNode;
  tagline?: string;
}) {
  return (
    <main className="min-h-screen flex" style={{ backgroundColor: "#FFFFFF" }}>
      <div
        className="hidden lg:flex lg:w-[42%] xl:w-[38%] flex-col justify-between p-12 text-white shrink-0"
        style={{
          background: "linear-gradient(150deg, #2B2118 0%, #4A3B29 55%, #9C6B00 130%)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: "#FFB800" }}
          >
            <UtensilsCrossed size={24} className="text-black" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">QuickDine</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight max-w-sm">{tagline}</h1>
          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center bg-white/10 shrink-0">
                  <Icon size={18} />
                </div>
                <p className="text-sm text-white/85">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/50">&copy; {new Date().getFullYear()} QuickDine</p>
      </div>

      <div
        className="flex-1 flex items-start lg:items-center justify-center px-6 py-12 overflow-y-auto"
        style={{ backgroundColor: "#F7F1E8" }}
      >
        <PageTransition>{children}</PageTransition>
      </div>
    </main>
  );
}
