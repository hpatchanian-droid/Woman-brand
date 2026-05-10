"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Calendar, BookHeart, HeartPulse, Sparkles, Users, LogOut } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Today", icon: Calendar },
  { href: "/diary", label: "Diary", icon: BookHeart },
  { href: "/track", label: "Track", icon: HeartPulse },
  { href: "/circle", label: "Circle", icon: Users },
  { href: "/ingredients", label: "Ingredients", icon: Sparkles },
];

export function AppShell({
  children,
  userName,
}: {
  children: React.ReactNode;
  userName?: string | null;
}) {
  const pathname = usePathname();
  const initials = (userName ?? "L").trim().slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:flex w-64 flex-col border-r border-lunara-rose/30 bg-white/60 backdrop-blur-md p-4">
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className="text-3xl" aria-hidden>🌙</span>
          <span className="font-display text-2xl text-lunara-ink">Lunara</span>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-lunara-blush text-lunara-plum" : "text-lunara-ink hover:bg-lunara-blush/60"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/70 p-3">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{userName ?? "You"}</p>
            <p className="text-xs text-muted-foreground">signed in</p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Sign out"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </aside>

      <main className="flex-1 pb-24 md:pb-0">{children}</main>

      {/* mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-lunara-rose/30 bg-white/90 backdrop-blur-md">
        <ul className="grid grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2 text-xs",
                    active ? "text-lunara-plum" : "text-muted-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
