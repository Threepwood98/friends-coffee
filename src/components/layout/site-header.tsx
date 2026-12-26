"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboardIcon,
  LogOutIcon,
  UserRoundIcon,
} from "lucide-react";
import { cn } from "cn";
import { useActionState, useEffect, useState } from "react";

import { endSessionAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "@/components/ui/toast";
import type { UserRole } from "@/lib/validators/user";

import { SiteLogo } from "./site-logo";

const headerLinkClassName =
  "inline-flex aspect-square h-full min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-primary-foreground/70 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole sm:aspect-auto sm:px-4";

export function SiteHeader({ initialRole }: { initialRole?: UserRole }) {
  const pathname = usePathname();
  const [viewer, setViewer] = useState<{
    pathname: string;
    role: UserRole | null;
  } | null>(null);
  const role =
    initialRole ?? (viewer?.pathname === pathname ? viewer.role : null);
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const navigationLabel = isAdminRoute
    ? "Volver a la carta"
    : "Panel de administración";
  const NavigationIcon = isAdminRoute ? ArrowLeft : LayoutDashboardIcon;
  const [logoutError, logout, isLoggingOut] = useActionState(async () => {
    try {
      await toast.promise(endSessionAction(), {
        loading: { title: "Cerrando sesión…" },
        success: { title: "Sesión cerrada." },
        error: { title: "No se cerró la sesión." },
      });
    } catch {
      return "No hemos podido cerrar la sesión. Inténtalo de nuevo.";
    }

    window.location.replace("/menu?signedOut=1");
    return "";
  }, "");

  useEffect(() => {
    if (initialRole !== undefined) return;

    const controller = new AbortController();

    async function loadViewer() {
      try {
        const response = await fetch("/api/viewer", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data: { role?: unknown } = response.ok
          ? await response.json()
          : {};
        if (!controller.signal.aborted) {
          setViewer({
            pathname,
            role:
              data.role === "ADMIN" || data.role === "USER" ? data.role : null,
          });
        }
      } catch {
        if (!controller.signal.aborted) setViewer(null);
      }
    }

    void loadViewer();
    return () => controller.abort();
  }, [initialRole, pathname]);

  return (
    <header className="sticky top-0 z-30 flex h-(--site-header-height) items-center justify-between bg-door-surface px-4 py-2 text-primary-foreground">
      <SiteLogo />
      <nav
        aria-label="Cuenta"
        className="flex h-full shrink-0 items-center gap-2"
      >
        {role === "ADMIN" ? (
          <Link
            href={isAdminRoute ? "/menu" : "/admin"}
            aria-label={navigationLabel}
            className={cn(
              headerLinkClassName,
              "hover:bg-primary-foreground/10",
            )}
          >
            <NavigationIcon aria-hidden />
            <span className="hidden sm:inline">{navigationLabel}</span>
          </Link>
        ) : null}
        {role ? (
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  aria-label="Mi cuenta"
                  className={cn(
                    headerLinkClassName,
                    "hover:bg-primary-foreground/10 hover:text-primary-foreground aria-expanded:bg-primary-foreground/15 aria-expanded:text-primary-foreground sm:min-w-40",
                  )}
                />
              }
            >
              <UserRoundIcon className="size-5" aria-hidden />
              <span className="hidden sm:inline">Cuenta</span>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-56 motion-reduce:animate-none"
            >
              <PopoverTitle className="sr-only">Mi cuenta</PopoverTitle>
              <form action={logout}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="w-full justify-end"
                  disabled={isLoggingOut}
                >
                  <LogOutIcon data-icon="inline-start" aria-hidden />
                  Cerrar sesión
                </Button>
                {logoutError ? (
                  <p role="alert" className="px-2 text-sm text-destructive">
                    {logoutError}
                  </p>
                ) : null}
              </form>
            </PopoverContent>
          </Popover>
        ) : (
          <Link
            href="/login"
            aria-label="Iniciar sesión"
            className={cn(
              headerLinkClassName,
              "hover:bg-primary-foreground/10 sm:min-w-40",
            )}
          >
            <UserRoundIcon aria-hidden />
            <span className="hidden sm:inline">Iniciar sesión</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
