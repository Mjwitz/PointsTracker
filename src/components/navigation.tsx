"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  CreditCard, 
  Wallet, 
  RefreshCw, 
  Plane, 
  LayoutDashboard,
  Settings
} from "lucide-react";
import { ModeToggle } from "./mode-toggle";

const items = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "My Cards", href: "/cards", icon: CreditCard },
  { name: "Rewards", href: "/rewards", icon: Wallet },
  { name: "Transfer Partners", href: "/transfer-partners", icon: RefreshCw },
  { name: "Flight Search", href: "/flights", icon: Plane },
  { name: "Admin", href: "/admin", icon: Settings },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-2 p-4 w-64 border-r h-screen sticky top-0 bg-white dark:bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center gap-2 mb-8 px-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">P</div>
        <span className="text-xl font-bold tracking-tight dark:text-white">PointsTracker</span>
      </div>
      <div className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400" 
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-gray-100"
              )}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </div>
      <div className="mt-auto pt-4 border-t dark:border-zinc-800">
        <ModeToggle />
      </div>
    </nav>
  );
}
