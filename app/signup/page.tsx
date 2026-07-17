import Link from "next/link";
import { User, UtensilsCrossed, ArrowRight } from "lucide-react";
import PageTransition from "@/app/components/motion/PageTransition";
import { StaggerGrid, StaggerItem } from "@/app/components/motion/StaggerGrid";

const ROLES = [
  {
    href: "/signup/customer",
    icon: User,
    title: "Continue as Customer",
    description:
      "Browse campus menus, place quick pre-orders, skip the kitchen queues, and track your meal in real-time.",
    cta: "Start Ordering",
  },
  {
    href: "/signup/restaurant",
    icon: UtensilsCrossed,
    title: "Continue as Restaurant",
    description:
      "Manage your kitchen incoming queue, customize menu item availabilities, and optimize your delivery flow.",
    cta: "Restaurant Portal",
  },
];

export default function RolePage() {
  return (
    <main className="min-h-screen px-6 py-16" style={{ background: "#F7F1E8" }}>
      <PageTransition>
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-extrabold tracking-tight" style={{ color: "#2B2118" }}>
            Welcome to QuickDine
          </h1>
          <p className="mt-3 text-lg" style={{ color: "#5B5147" }}>
            Please select your dining role to continue
          </p>

          <StaggerGrid className="mt-14 grid gap-6 sm:grid-cols-2 text-left">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <StaggerItem key={role.href}>
                  <Link
                    href={role.href}
                    className="group block h-full bg-white rounded-3xl p-8 border transition-all hover:-translate-y-1 hover:shadow-lg"
                    style={{ borderColor: "#E7DCCB", boxShadow: "0 8px 16px rgba(0,0,0,0.04)" }}
                  >
                    <div
                      className="h-14 w-14 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#F8EDC9" }}
                    >
                      <Icon size={30} style={{ color: "#9C6B00" }} />
                    </div>
                    <h2 className="mt-5 text-xl font-bold" style={{ color: "#3D3126" }}>
                      {role.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "#5B5147" }}>
                      {role.description}
                    </p>
                    <span
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold transition-transform group-hover:translate-x-1"
                      style={{ color: "#9C6B00" }}
                    >
                      {role.cta}
                      <ArrowRight size={16} />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <p className="mt-10 text-sm" style={{ color: "#5B5147" }}>
            Are you an admin?{" "}
            <Link href="/admin/login" className="font-bold hover:underline" style={{ color: "#9B7300" }}>
              Log in
            </Link>{" "}
            ·{" "}
            <Link href="/signup/admin" className="font-bold hover:underline" style={{ color: "#9B7300" }}>
              Register
            </Link>
          </p>
        </div>
      </PageTransition>
    </main>
  );
}
