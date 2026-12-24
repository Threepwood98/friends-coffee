export const authActionClassName =
  "h-10 w-full rounded-full font-sans focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole focus-visible:outline-solid";

export const authInputGroupClassName =
  "h-10 rounded-full bg-primary-foreground dark:bg-primary-foreground has-[[data-slot=input-group-control]:focus-visible]:border-accent-foreground has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-2 has-[[data-slot=input-group-control]:focus-visible]:outline-peephole has-[[data-slot=input-group-control]:focus-visible]:outline-solid";

export const authInputClassName =
  "h-full text-accent-foreground placeholder:text-accent-foreground/70";

export const authErrorClassName =
  "bg-primary-foreground [--destructive:var(--destructive-on-light)]";

export const authFieldErrorClassName = `rounded-md px-3 py-1 ${authErrorClassName}`;

export const authSeparatorClassName =
  "*:data-[slot=field-separator-content]:bg-door-surface *:data-[slot=field-separator-content]:text-primary-foreground **:data-[slot=separator]:bg-peephole/40";
