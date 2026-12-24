import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { GoogleSignInForm } from "@/components/auth/google-sign-in-form";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { getOAuthErrorMessage } from "@/lib/auth-errors";
import { isGoogleAuthConfigured } from "@/lib/auth.server";
import { getSafeCallbackUrl } from "@/lib/validators/auth";

export const metadata: Metadata = {
  title: "Acceso",
  description:
    "Accede a tu cuenta para participar en la carta de la cafetería.",
};

interface LoginPageProps {
  searchParams: Promise<{
    callbackUrl?: string | string[];
    error?: string | string[];
  }>;
}

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params.callbackUrl);
  const currentUser = await getCurrentUser();

  if (currentUser) {
    redirect(callbackUrl);
  }

  const initialMessage = getOAuthErrorMessage(getFirstValue(params.error));

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <LoginForm
          callbackUrl={callbackUrl}
          initialMessage={initialMessage}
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
