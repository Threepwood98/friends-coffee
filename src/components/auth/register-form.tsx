"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlertIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";

import { registerAction } from "@/actions/auth";
import { AuthInput } from "@/components/auth/auth-input";
import {
  authActionClassName,
  authErrorClassName,
  authFieldErrorClassName,
  authSeparatorClassName,
} from "@/components/auth/auth-styles";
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
import { Spinner } from "@/components/ui/spinner";
import {
  registrationSchema,
  type AuthActionState,
  type RegistrationInput,
} from "@/lib/validators/auth";

interface RegisterFormProps {
  callbackUrl: string;
  googleSignIn?: ReactNode;
}

const initialState: AuthActionState = {};

export function RegisterForm({ callbackUrl, googleSignIn }: RegisterFormProps) {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialState,
  );
  const form = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function submitForm(values: RegistrationInput) {
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("email", values.email);
    formData.set("password", values.password);
    formData.set("confirmPassword", values.confirmPassword);
    formData.set("callbackUrl", callbackUrl);
    startTransition(() => formAction(formData));
  }

  return (
    <Card className="bg-door-surface p-0 text-primary-foreground">
      <CardContent className="grid p-0 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5 p-6 md:p-8">
          <div className="self-center md:hidden">
            <SiteLogo />
          </div>
          <h1 className="text-center font-heading text-2xl text-balance">
            Crea tu cuenta
          </h1>
          {state.message ? (
            <Alert variant="destructive" className={authErrorClassName}>
              <CircleAlertIcon />
              <AlertTitle>Revisa el registro</AlertTitle>
              <AlertDescription>{state.message}</AlertDescription>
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
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    data-disabled={isPending}
                    className="gap-1"
                  >
                    <FieldLabel
                      htmlFor="register-name"
                      className="pl-3 text-primary-foreground"
                    >
                      Nombre
                    </FieldLabel>
                    <AuthInput
                      {...field}
                      id="register-name"
                      autoComplete="name"
                      placeholder="Joey Tribbiani"
                      maxLength={60}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-errormessage={
                        fieldState.invalid ? "register-name-error" : undefined
                      }
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="register-name-error"
                        errors={[fieldState.error]}
                        className={authFieldErrorClassName}
                      />
                    ) : null}
                  </Field>
                )}
              />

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
                      htmlFor="register-email"
                      className="pl-3 text-primary-foreground"
                    >
                      Correo
                    </FieldLabel>
                    <AuthInput
                      {...field}
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      spellCheck={false}
                      placeholder="unagi@pivot.cat"
                      maxLength={254}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-errormessage={
                        fieldState.invalid ? "register-email-error" : undefined
                      }
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="register-email-error"
                        errors={[fieldState.error]}
                        className={authFieldErrorClassName}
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
                    <div className="flex justify-between">
                      <FieldLabel
                        htmlFor="register-password"
                        className="pl-3 text-primary-foreground"
                      >
                        Contraseña
                      </FieldLabel>
                      <FieldDescription
                        id="register-password-description"
                        className="pr-3 text-xs text-primary-foreground"
                      >
                        Usa al menos 8 caracteres
                      </FieldDescription>
                    </div>
                    <PasswordInput
                      {...field}
                      id="register-password"
                      autoComplete="new-password"
                      placeholder="●●●●●●●●"
                      minLength={8}
                      maxLength={128}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-describedby="register-password-description"
                      aria-errormessage={
                        fieldState.invalid
                          ? "register-password-error"
                          : undefined
                      }
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="register-password-error"
                        errors={[fieldState.error]}
                        className={authFieldErrorClassName}
                      />
                    ) : null}
                  </Field>
                )}
              />

              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    data-disabled={isPending}
                    className="gap-1"
                  >
                    <FieldLabel
                      htmlFor="register-confirm-password"
                      className="pl-3 text-primary-foreground"
                    >
                      Confirmar contraseña
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      id="register-confirm-password"
                      autoComplete="new-password"
                      placeholder="●●●●●●●●"
                      maxLength={128}
                      disabled={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-errormessage={
                        fieldState.invalid
                          ? "register-confirm-password-error"
                          : undefined
                      }
                      required
                    />
                    {fieldState.invalid ? (
                      <FieldError
                        id="register-confirm-password-error"
                        errors={[fieldState.error]}
                        className={authFieldErrorClassName}
                      />
                    ) : null}
                  </Field>
                )}
              />
              <Field>
                <Button
                  type="submit"
                  variant="highlight"
                  className={authActionClassName}
                  disabled={isPending}
                >
                  {isPending ? <Spinner data-icon="inline-start" /> : null}
                  {isPending ? "Creando cuenta…" : "Crear cuenta"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
          {googleSignIn ? (
            <>
              <FieldSeparator className={authSeparatorClassName}>
                O continúa con
              </FieldSeparator>
              {googleSignIn}
            </>
          ) : null}
          <FieldDescription className="mt-0 text-center text-primary-foreground [&>a:hover]:text-peephole">
            ¿Ya tienes cuenta?{" "}
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="inline-flex items-center rounded-sm font-medium text-peephole focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peephole"
            >
              Inicia sesión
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
