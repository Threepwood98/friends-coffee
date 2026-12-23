"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import Link from "next/link";
import { startTransition, useActionState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";

import { loginAction } from "@/actions/auth";
import { PasswordInput } from "@/components/auth/password-input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  loginSchema,
  type AuthActionState,
  type LoginInput,
} from "@/lib/validators/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SiteLogo } from "../layout/site-logo";
import { Separator } from "../ui/separator";
import Image from "next/image";

interface LoginFormProps {
  callbackUrl: string;
  initialMessage?: string;
  googleSignIn?: ReactNode;
}

const initialState: AuthActionState = {};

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
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0 bg-door">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form
            action={formAction}
            onSubmit={form.handleSubmit(submitForm)}
            className="p-6 md:p-8"
          >
            {/* <input type="hidden" name="callbackUrl" value={callbackUrl} />

            {message ? (
              <Alert variant="destructive">
                <CircleAlertIcon />
                <AlertTitle>No hemos podido iniciar sesión</AlertTitle>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            ) : null} */}

            <FieldGroup>
              <h1 className="text-2xl font-heading text-center">
                Bienvenid@ de nuevo
              </h1>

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
                      className="pl-3 font-heading"
                    >
                      Correo
                    </FieldLabel>
                    <Input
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
                      className="rounded-full bg-peephole text-coffee"
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="login-email-error"
                        errors={[fieldState.error]}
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
                      className="pl-3 font-heading"
                    >
                      Contraseña
                    </FieldLabel>
                    <PasswordInput
                      {...field}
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
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Field>
                <Button
                  type="submit"
                  variant="accent"
                  className="w-full rounded-full font-heading focus-visible:border-peephole focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
                  disabled={isPending}
                >
                  {isPending ? <Spinner data-icon="inline-start" /> : null}
                  {isPending ? "Entrando…" : "Entrar"}
                </Button>
              </Field>

              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-door text-primary-foreground">
                O continúa con
              </FieldSeparator>

              <Field>
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full rounded-full bg-peephole text-center font-heading text-coffee hover:bg-peephole/90 focus-visible:border-peephole focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
                >
                  Google
                </Button>
              </Field>
              <FieldDescription className="text-center">
                ¿No tienes cuenta?{" "}
                <Link
                  href={`/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                  className="font-heading underline underline-offset-2"
                >
                  Regístrate
                </Link>
              </FieldDescription>
            </FieldGroup>

            {/* <FieldGroup className="gap-3">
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
                      className="pl-3 font-heading"
                    >
                      Correo
                    </FieldLabel>
                    <Input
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
                      className="h-8 rounded-full bg-peephole text-coffee md:text-base"
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="login-email-error"
                        errors={[fieldState.error]}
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
                      className="pl-3 font-heading"
                    >
                      Contraseña
                    </FieldLabel>
                    <PasswordInput
                      {...field}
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
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Field>
                <Button
                  type="submit"
                  variant="accent"
                  className="h-8 w-full rounded-full font-heading focus-visible:border-peephole focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
                  disabled={isPending}
                >
                  {isPending ? <Spinner data-icon="inline-start" /> : null}
                  {isPending ? "Entrando…" : "Entrar"}
                </Button>
              </Field>

              <div className="relative text-xs">
                <Separator className="absolute inset-0 top-1/2" />
                <span className="relative mx-auto block w-fit bg-door px-2 text-primary-foreground">
                  o continúa con
                </span>
              </div>

              <Field>
                <Button
                  type="submit"
                  variant="outline"
                  className="h-8 w-full rounded-full bg-peephole text-center font-heading text-coffee hover:bg-peephole/90 focus-visible:border-peephole focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
                >
                  Google
                </Button>
                <FieldDescription className="text-center text-primary-foreground">
                  ¿No tienes cuenta?{" "}
                  <Link
                    href={`/registro?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                    className="font-heading underline underline-offset-2"
                  >
                    Regístrate
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup> */}
          </form>
          <div className="relative hidden bg-door md:block">
            <Image
              src="/images/friends_frame3.svg"
              alt=""
              width={980}
              height={1225}
              loading="eager"
              className="pointer-events-none"
            />
            <SiteLogo />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
