"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Container } from "@/components/layout/container";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildAuthHref, getSafeNextPath, resolvePostAuthRedirect } from "@/lib/auth/redirects";
import { validateLoginFields, type LoginFieldErrors } from "@/lib/auth/validation";
import { signInWithSocial } from "@/lib/auth/client";

const readErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message.trim() ? error.message : fallback;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, initialized, signIn } = useAuth();
  const { success, error: showError } = useToast();

  const nextParam = searchParams.get("next");
  const safeNext = getSafeNextPath(nextParam);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const handledSubmitRedirect = useRef(false);
  const oauthToastShown = useRef(false);
  const oauthError = searchParams.get("error") === "oauth";
  const visibleFormError = formError ?? (oauthError ? "Google sign-in could not be completed. Please try again." : null);

  // Redirect already authenticated visitors away from /login.
  useEffect(() => {
    if (!initialized || !user || handledSubmitRedirect.current) return;
    router.replace(resolvePostAuthRedirect(user.role, safeNext));
  }, [initialized, user, safeNext, router]);

  useEffect(() => {
    if (oauthError && !oauthToastShown.current) {
      oauthToastShown.current = true;
      showError("Google sign-in could not be completed. Please try again.");
    }
  }, [oauthError, showError]);

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleSubmitting(true);
    try {
      const callbackURL = `${window.location.origin}${resolvePostAuthRedirect(user?.role ?? "user", safeNext)}`;
      const url = await signInWithSocial({
        provider: "google",
        callbackURL,
        errorCallbackURL: `${window.location.origin}/login?error=oauth${safeNext ? `&next=${encodeURIComponent(safeNext)}` : ""}`,
        newUserCallbackURL: callbackURL,
      });
      window.location.assign(url);
    } catch (caught) {
      const message = readErrorMessage(caught, "Google sign-in is not available. Please use email and password.");
      setFormError(message);
      showError(message);
      setGoogleSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validateLoginFields({ email, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    handledSubmitRedirect.current = true;
    try {
      const signedInUser = await signIn({
        email: email.trim(),
        password,
      });
      if (!signedInUser) {
        throw new Error("Signed in, but your session could not be restored. Please try again.");
      }

      success("Signed in successfully.");
      router.replace(resolvePostAuthRedirect(signedInUser.role, safeNext));
    } catch (caught) {
      handledSubmitRedirect.current = false;
      const message =
        caught instanceof Error && caught.message.trim()
          ? caught.message
          : "Invalid email or password. Please try again.";
      setFormError(message);
      showError(message);
      setSubmitting(false);
    }
  };

  if (!initialized || (user && !submitting)) {
    return (
      <main>
        <Container className="py-12">
          <LoadingState label={user ? "Redirecting to your account..." : "Checking your session..."} />
        </Container>
      </main>
    );
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to KrishiHaat"
      description="Sign in with your email and password to manage pre-orders, harvest batches, or your account."
      asideEyebrow="Direct from farmers"
      asideTitle="Fresh harvests start with a trusted account."
      asideDescription="Buyers can track pre-orders and payments, while verified operators publish and fulfill upcoming harvests across Bangladesh."
      footer={
        <p>
          New to KrishiHaat?{" "}
          <Link
            href={buildAuthHref("/register", safeNext)}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {visibleFormError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{visibleFormError}</p>
          </div>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10 bg-background"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              if (formError) setFormError(null);
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            disabled={submitting}
            required
          />
          {fieldErrors.email ? (
            <p id="login-email-error" className="text-xs text-destructive">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="h-10 bg-background pr-10"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                if (formError) setFormError(null);
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              disabled={submitting}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={submitting}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {fieldErrors.password ? (
            <p id="login-password-error" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        {safeNext ? (
          <p className="rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
            After signing in, we will take you back to the page you were viewing.
          </p>
        ) : null}

        <Button type="submit" size="lg" className="h-10 w-full" disabled={submitting || googleSubmitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Signing in...
            </>
          ) : (
            <>
              <LogIn data-icon="inline-start" />
              Sign in
            </>
          )}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/70" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-muted-foreground">Or continue with</span></div>
        </div>

        <Button type="button" variant="outline" size="lg" className="h-10 w-full" disabled={submitting || googleSubmitting} onClick={() => void handleGoogleSignIn()}>
          {googleSubmitting ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC5E" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>}
          Continue with Google
        </Button>
      </form>
    </AuthShell>
  );
}
