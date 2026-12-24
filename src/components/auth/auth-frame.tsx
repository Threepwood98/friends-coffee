import type { ReactNode } from "react";

import { SiteLogo } from "@/components/layout/site-logo";
import { Card, CardContent } from "@/components/ui/card";

interface AuthFrameProps {
  title: string;
  children: ReactNode;
}

export function AuthFrame({ title, children }: AuthFrameProps) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))]">
      <Card className="w-full max-w-md border-t-4 border-peephole bg-door-surface p-0 text-primary-foreground">
        <CardContent className="flex flex-col gap-5 p-6 sm:p-8">
          <div className="self-center rounded-xl bg-primary-foreground px-4 py-2">
            <SiteLogo />
          </div>
          <h1 className="text-center font-heading text-2xl text-balance">
            {title}
          </h1>
          {children}
        </CardContent>
      </Card>
    </main>
  );
}
