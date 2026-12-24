"use client";

import { cn } from "cn";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

type PasswordInputProps = Omit<ComponentProps<typeof InputGroupInput>, "type">;

export function PasswordInput({
  className,
  disabled,
  id,
  ...props
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const visibilityLabel = isVisible
    ? "Ocultar contraseña"
    : "Mostrar contraseña";

  return (
    <InputGroup
      className={cn(
        "h-12 rounded-full bg-peephole dark:bg-peephole",
        className,
      )}
    >
      <InputGroupInput
        {...props}
        id={id}
        type={isVisible ? "text" : "password"}
        disabled={disabled}
        className="h-full text-accent-foreground placeholder:text-accent-foreground/70"
      />
      <InputGroupAddon
        align="inline-end"
        className="py-0 pr-px has-[>button]:mr-0"
      >
        <InputGroupButton
          type="button"
          size="icon-sm"
          className="size-11 rounded-full text-accent-foreground hover:bg-accent-foreground/10 hover:text-accent-foreground focus-visible:border-accent-foreground focus-visible:ring-accent-foreground dark:hover:bg-accent-foreground/10"
          aria-controls={id}
          aria-label="Mostrar contraseña"
          aria-pressed={isVisible}
          title={visibilityLabel}
          disabled={disabled}
          onClick={() => setIsVisible((visible) => !visible)}
        >
          {isVisible ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
