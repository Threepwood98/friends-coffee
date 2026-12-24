import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { GoogleSignInForm } from "@/components/auth/google-sign-in-form";
import { RegisterForm } from "@/components/auth/register-form";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/auth.server";
import { getSafeCallbackUrl } from "@/lib/validators/auth";

export const metadata: Metadata = {
  title: "Registro",
  description: "Crea una cuenta para valorar y comentar los productos.",
};

interface RegistrationPageProps {
  searchParams: Promise<{
    callbackUrl?: string | string[];
  }>;
}

export default async function RegistrationPage({
  searchParams,
}: RegistrationPageProps) {
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl);
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect(callbackUrl);
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <RegisterForm
          callbackUrl={callbackUrl}
          googleSignIn={
            <GoogleSignInForm
              callbackUrl={callbackUrl}
              disabled={!isGoogleAuthConfigured}
            />
          }
        />
      </div>
    </main>
  );
}
