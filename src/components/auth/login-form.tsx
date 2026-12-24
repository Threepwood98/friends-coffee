"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { CircleAlertIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";

import { loginAction } from "@/actions/auth";
import { loginActionClassName } from "@/components/auth/auth-button-styles";
import { PasswordInput } from "@/components/auth/password-input";
import { SiteLogo } from "@/components/layout/site-logo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import {
  loginSchema,
  type AuthActionState,
  type LoginInput,
} from "@/lib/validators/auth";

interface LoginFormProps {
  callbackUrl: string;
  initialMessage?: string;
  googleSignIn?: ReactNode;
}

const initialState: AuthActionState = {};

const loginInputGroupClassName =
  "h-12 rounded-full bg-primary-foreground dark:bg-primary-foreground has-[[data-slot=input-group-control]:focus-visible]:border-accent-foreground has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-2 has-[[data-slot=input-group-control]:focus-visible]:outline-peephole has-[[data-slot=input-group-control]:focus-visible]:outline-solid";

const loginErrorClassName =
  "bg-primary-foreground [--destructive:oklch(0.52_0.21_27.325)]";

export function LoginForm({
  callbackUrl,
  initialMessage,
  googleSignIn,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialState,
  );
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const message = state.message ?? initialMessage;

  function submitForm(values: LoginInput) {
    const formData = new FormData();
    formData.set("email", values.email);
    formData.set("password", values.password);
    formData.set("callbackUrl", callbackUrl);
    startTransition(() => formAction(formData));
  }

  return (
    <Card className="bg-(--login-surface) p-0 text-primary-foreground [--login-surface:var(--door)] dark:[--login-surface:color-mix(in_oklch,var(--door),var(--accent-foreground)_30%)]">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5 p-6 md:p-8">
          <div className="self-center md:hidden">
            <SiteLogo />
          </div>
          <h1 className="text-center font-heading text-2xl text-balance">
            Te damos la bienvenida
          </h1>
          {message ? (
            <Alert variant="destructive" className={loginErrorClassName}>
              <CircleAlertIcon />
              <AlertTitle>No hemos podido iniciar sesión</AlertTitle>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          ) : null}
          <form
            action={formAction}
            onSubmit={form.handleSubmit(submitForm)}
            noValidate
          >
            <input type="hidden" name="callbackUrl" value={callbackUrl} />

            <FieldGroup>
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    data-disabled={isPending}
                    className="gap-1"
                  >
                    <FieldLabel
                      htmlFor="login-email"
                      className="pl-3 text-primary-foreground"
                    >
                      Correo
                    </FieldLabel>
                    <InputGroup className={loginInputGroupClassName}>
                      <InputGroupInput
                        {...field}
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        spellCheck={false}
                        placeholder="unagi@pivot.cat"
                        disabled={isPending}
                        aria-invalid={fieldState.invalid}
                        aria-errormessage={
                          fieldState.invalid ? "login-email-error" : undefined
                        }
                        className="h-full text-accent-foreground placeholder:text-accent-foreground/70"
                        required
                      />
                    </InputGroup>
                    {fieldState.invalid ? (
                      <FieldError
                        id="login-email-error"
                        errors={[fieldState.error]}
                        className={cn(
                          loginErrorClassName,
                          "rounded-md px-3 py-1",
                        )}
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    data-disabled={isPending}
                    className="gap-1"
                  >
                    <FieldLabel
                      htmlFor="login-password"
                      className="pl-3 text-primary-foreground"
                    >
                      Contraseña
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      className={cn(
                        loginInputGroupClassName,
                        "[&_button:enabled]:cursor-pointer",
                      )}
                      id="login-password"
                      autoComplete="current-password"
                      placeholder="●●●●●●●●"
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-errormessage={
                        fieldState.invalid ? "login-password-error" : undefined
                      }
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="login-password-error"
                        errors={[fieldState.error]}
                        className={cn(
                          loginErrorClassName,
                          "rounded-md px-3 py-1",
                        )}
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Field>
                <Button
                  type="submit"
                  variant="accent"
                  className={cn(
                    loginActionClassName,
                    "bg-peephole hover:bg-[color-mix(in_oklch,var(--peephole),var(--accent-foreground)_8%)]",
                  )}
                  disabled={isPending}
                >
                  {isPending ? <Spinner data-icon="inline-start" /> : null}
                  {isPending ? "Entrando…" : "Entrar"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
          {googleSignIn ? (
            <>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-(--login-surface) *:data-[slot=field-separator-content]:text-primary-foreground **:data-[slot=separator]:bg-peephole/40">
                O continúa con
              </FieldSeparator>
              {googleSignIn}
            </>
          ) : null}
          <FieldDescription className="mt-0 text-center text-primary-foreground [&>a:hover]:text-peephole">
            ¿No tienes cuenta?{" "}
            <Link
              href={`/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="inline-flex min-h-11 items-center rounded-sm font-medium text-peephole focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
            >
              Regístrate
            </Link>
          </FieldDescription>
        </div>
        <div className="relative hidden items-center justify-center p-6 md:flex">
          <Image
            src="/images/friends_frame3.svg"
            alt=""
            width={896}
            height={1120}
            sizes="(min-width: 64rem) 28rem, 50vw"
            className="pointer-events-none absolute inset-0 size-full object-contain select-none p-4"
          />
          <div className="relative z-10">
            <SiteLogo />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
