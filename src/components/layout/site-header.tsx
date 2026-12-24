"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRoundIcon } from "lucide-react";
import { cn } from "cn";
import { SiteLogo } from "./site-logo";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 flex h-(--site-header-height) items-center justify-between bg-door-surface px-4 py-2 text-primary-foreground">
      <SiteLogo />
      <Link
        href="/cuenta"
        aria-label="Mi cuenta"
        aria-current={pathname.startsWith("/cuenta") ? "page" : undefined}
        className={cn(
          "inline-flex aspect-square h-full min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-primary-foreground/70 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole sm:aspect-auto sm:px-4",
          pathname.startsWith("/cuenta")
            ? "border-peephole bg-peephole text-accent-foreground hover:bg-[color-mix(in_oklch,var(--peephole),var(--accent-foreground)_8%)]"
            : "text-primary-foreground hover:bg-primary-foreground/10",
        )}
      >
        <UserRoundIcon aria-hidden />
        <span className="hidden sm:inline">Cuenta</span>
      </Link>
    </header>
  );
}
