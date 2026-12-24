import { cn } from "cn";

import { signInWithGoogleAction } from "@/actions/auth";
import { authSubmitButtonClassName } from "@/components/auth/auth-button-styles";
import { Button } from "@/components/ui/button";

interface GoogleSignInFormProps {
  callbackUrl: string;
  disabled?: boolean;
  label?: string;
  buttonClassName?: string;
}

export function GoogleSignInForm({
  callbackUrl,
  disabled = false,
  label = "Google",
  buttonClassName,
}: GoogleSignInFormProps) {
  return (
    <form action={disabled ? undefined : signInWithGoogleAction}>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <Button
        type="submit"
        variant="outline"
        className={cn(authSubmitButtonClassName, buttonClassName)}
        disabled={disabled}
      >
        {label}
      </Button>
    </form>
  );
}
