"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, LayoutDashboard, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSalesData } from "@/components/providers/SocketProvider";
import { cn } from "@/lib/utils";

const TABS = [
  { label: "Overview",      href: "/dashboard",          icon: LayoutDashboard },
  { label: "Deep Insights", href: "/dashboard/insights", icon: BarChart2       },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname    = usePathname();
  const { data: session } = useSession();
  const { isConnected, error } = useSalesData();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="sticky top-0 z-10 border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">

          {/* Left — logo + tab switcher */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="font-bold text-white">SalesIQ</span>
              <span className="hidden sm:inline text-xs text-gray-500 px-2 py-0.5 rounded-full bg-gray-800">India</span>
            </div>

            {/* Tab pills */}
            <nav className="flex items-center gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1">
              {TABS.map(({ label, href, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150",
                      active
                        ? "bg-indigo-600 text-white shadow"
                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right — status + user + sign-out */}
          <div className="flex items-center gap-3">
            {error && (
              <span className="text-xs text-amber-400 hidden sm:block">
                Stream offline — run{" "}
                <code className="bg-gray-800 px-1 rounded">npm run stream</code>
              </span>
            )}
            <div className={cn(
              "flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium",
              isConnected ? "bg-green-500/10 text-green-400" : "bg-gray-800 text-gray-500"
            )}>
              <span className={cn(
                "w-1.5 h-1.5 rounded-full",
                isConnected ? "bg-green-400 animate-pulse" : "bg-gray-600"
              )} />
              {isConnected ? "Live" : "Offline"}
            </div>
            <span className="text-sm text-gray-400 hidden md:block">{session?.user?.name}</span>
            <Button
              variant="ghost" size="icon"
              className="h-8 w-8 text-gray-400 hover:text-white"
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-6 space-y-4">
        {children}
      </main>
    </div>
  );
}
