"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bot,
  Box,
  ClipboardCheck,
  FileText,
  Home,
  LogOut,
  MapPin,
  Moon,
  Package,
  Search,
  Settings,
  Ship,
  ShoppingCart,
  Sun,
  Truck,
  Users,
} from "lucide-react";
import { useTheme } from "../ThemeProvider";

const sidebarLinks = [
  { label: "Overview", href: "/dashboard", icon: Home },
  { label: "Inventory", href: "/dashboard/inventory", icon: Box },
  { label: "Procurement", href: "/dashboard/procurement", icon: ShoppingCart },
  { label: "Suppliers", href: "/dashboard/suppliers", icon: Users },
  { label: "Quality Control", href: "/dashboard/quality-control", icon: ClipboardCheck },
  { label: "Export Orders", href: "/dashboard/export-orders", icon: Package },
  { label: "Shipments", href: "/dashboard/shipments", icon: Ship },
  { label: "Logistics", href: "/dashboard/logistics", icon: Truck },
  { label: "Buyers", href: "/dashboard/buyers", icon: MapPin },
  { label: "Documents", href: "/dashboard/documents", icon: FileText },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "AI Assistant", href: "/dashboard/ai-assistant", icon: Bot },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7c4d2b] text-white">
              <Package className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              Spice<span className="text-[#7c4d2b]">Route</span>
            </span>
          </Link>

          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              placeholder="Track container #MSKU 423198 5 or search orders..."
              className="w-full rounded-full border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-10 pr-4 text-xs outline-none focus:border-[#7c4d2b]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#7c4d2b]" />
            </button>
            <div className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] py-1 pl-3 pr-1 sm:flex">
              <div className="text-right leading-tight">
                <div className="text-xs font-semibold">{user.name}</div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {user.role.replace("_", " ")}
                </div>
              </div>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7c4d2b] text-xs font-semibold text-white">
                {user.name.slice(0, 1)}
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-muted)] hover:text-red-500"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex gap-4 p-4 sm:p-6">
        {/* Floating Left Icon Sidebar (inspired by reference image) */}
        <aside className="sticky top-22 hidden h-[calc(100vh-7rem)] w-14 shrink-0 flex-col items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface)] py-3 shadow-sm md:flex">
          <nav className="flex flex-col items-center gap-1.5 overflow-y-auto px-1">
            {sidebarLinks.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    active
                      ? "bg-[#7c4d2b] text-white shadow-sm"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
