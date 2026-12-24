import type { ComponentProps } from "react";

import {
  authInputClassName,
  authInputGroupClassName,
} from "@/components/auth/auth-styles";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";

export function AuthInput(props: ComponentProps<typeof InputGroupInput>) {
  return (
    <InputGroup className={authInputGroupClassName}>
      <InputGroupInput {...props} className={authInputClassName} />
    </InputGroup>
  );
}
