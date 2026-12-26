"use client";

import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { CircleCheckIcon, CircleXIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const toast = ToastPrimitive.createToastManager();
const useToastManager = ToastPrimitive.useToastManager;

function ToastList() {
  const { toasts } = useToastManager();

  return toasts.map((item) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      data-slot="toast"
      className="absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] origin-bottom rounded-xl border bg-popover text-popover-foreground shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring [--offset-y:calc(-1*(var(--toast-offset-y)+var(--toast-index)*0.5rem))] translate-y-(--offset-y) data-limited:opacity-0 motion-safe:transition-[translate,opacity] motion-safe:duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0"
    >
      <ToastPrimitive.Content className="flex items-center gap-3 py-2 pr-2 pl-4">
        {item.type === "loading" ? <Spinner aria-hidden /> : null}
        {item.type === "success" ? (
          <CircleCheckIcon className="size-4 shrink-0" aria-hidden />
        ) : null}
        {item.type === "error" ? (
          <CircleXIcon
            className="size-4 shrink-0 text-destructive"
            aria-hidden
          />
        ) : null}
        <ToastPrimitive.Title className="min-w-0 flex-1 text-sm font-medium wrap-break-word" />
        <ToastPrimitive.Close
          aria-label="Cerrar notificación"
          className="pointer-events-auto"
          render={<Button type="button" variant="ghost" size="icon-sm" />}
        >
          <XIcon aria-hidden />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ));
}

function Toaster({ children }: ToastPrimitive.Provider.Props) {
  return (
    <ToastPrimitive.Provider toastManager={toast} limit={3}>
      {children}
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          aria-label="Notificaciones"
          className="pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

export { toast, Toaster, useToastManager };
