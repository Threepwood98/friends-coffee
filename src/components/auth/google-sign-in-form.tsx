import { cn } from "cn";

import { signInWithGoogleAction } from "@/actions/auth";
import { authActionClassName } from "@/components/auth/auth-styles";
import { Button } from "@/components/ui/button";

interface GoogleSignInFormProps {
  disabled?: boolean;
}

export function GoogleSignInForm({ disabled = false }: GoogleSignInFormProps) {
  return (
    <form action={disabled ? undefined : signInWithGoogleAction}>
      <Button
        type="submit"
        variant="outline"
        className={cn(
          authActionClassName,
          "border-primary-foreground/70 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 focus-visible:border-primary-foreground",
        )}
        disabled={disabled}
      >
        Google
      </Button>
    </form>
  );
}
