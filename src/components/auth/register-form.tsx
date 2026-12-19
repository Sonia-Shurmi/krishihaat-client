"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  ShoppingBasket,
  Tractor,
  UserPlus,
} from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Container } from "@/components/layout/container";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildAuthHref, getSafeNextPath, resolvePostAuthRedirect } from "@/lib/auth/redirects";
import {
  getPasswordChecks,
  validateRegisterFields,
  type AccountType,
  type RegisterFieldErrors,
  type RegisterFieldValues,
} from "@/lib/auth/validation";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

const initialValues: RegisterFieldValues = {
  name: "",
  email: "",
  password: "",
  phone: "",
  district: "",
  accountType: "user",
  farmName: "",
};

const accountOptions: Array<{
  value: AccountType;
  label: string;
  description: string;
  icon: typeof ShoppingBasket;
}> = [
  {
    value: "user",
    label: "Buyer",
    description: "Browse batches and place harvest pre-orders.",
    icon: ShoppingBasket,
  },
  {
    value: "operator",
    label: "Operator (Farmer group)",
    description: "Publish upcoming harvests after admin verification.",
    icon: Tractor,
  },
];

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, initialized, signUp } = useAuth();
  const { success, error: showError } = useToast();

  const nextParam = searchParams.get("next");
  const safeNext = getSafeNextPath(nextParam);

  const [values, setValues] = useState<RegisterFieldValues>(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const handledSubmitRedirect = useRef(false);

  const passwordChecks = useMemo(() => getPasswordChecks(values.password), [values.password]);

  // Redirect already authenticated visitors away from /register.
  useEffect(() => {
    if (!initialized || !user || handledSubmitRedirect.current) return;
    router.replace(resolvePostAuthRedirect(user.role, safeNext));
  }, [initialized, user, safeNext, router]);

  const updateField = <K extends keyof RegisterFieldValues>(field: K, value: RegisterFieldValues[K]) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "accountType" && value === "user" ? { farmName: "" } : {}),
    }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (field === "accountType" && fieldErrors.farmName) {
      setFieldErrors((prev) => ({ ...prev, farmName: undefined }));
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validateRegisterFields(values);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    handledSubmitRedirect.current = true;
    try {
      const createdUser = await signUp({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        phone: values.phone.trim(),
        district: values.district,
        accountType: values.accountType,
        ...(values.accountType === "operator" ? { farmName: values.farmName.trim() } : {}),
      });
      if (!createdUser) {
        throw new Error("Account created, but your session could not be restored. Please sign in.");
      }

      success(
        createdUser.role === "operator"
          ? "Operator account created. Wait for admin verification before adding batches."
          : "Account created successfully. Welcome to KrishiHaat!",
      );
      router.replace(resolvePostAuthRedirect(createdUser.role, safeNext));
    } catch (caught) {
      handledSubmitRedirect.current = false;
      const message =
        caught instanceof Error && caught.message.trim()
          ? caught.message
          : "Could not create your account. Please try again.";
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
      eyebrow="Join KrishiHaat"
      title="Create your account"
      description="Register as a buyer to pre-order seasonal crops, or as a farmer group operator to list upcoming harvests."
      asideEyebrow="Farm-to-home community"
      asideTitle="Fair prices for growers, traceable food for homes."
      asideDescription="Every account connects directly to KrishiHaat's live harvest marketplace. Operator accounts are verified by an admin before posting batches."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href={buildAuthHref("/login", safeNext)}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <fieldset className="space-y-2.5" disabled={submitting}>
          <legend className="text-sm font-medium text-foreground">Account type</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {accountOptions.map((option) => {
              const Icon = option.icon;
              const selected = values.accountType === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
                    selected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/15"
                      : "border-input bg-background hover:border-primary/40 hover:bg-secondary/40",
                  )}
                >
                  <input
                    type="radio"
                    name="accountType"
                    value={option.value}
                    checked={selected}
                    onChange={() => updateField("accountType", option.value)}
                    className="sr-only"
                  />
                  <span
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      selected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{option.label}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {fieldErrors.accountType ? (
            <p className="text-xs text-destructive">{fieldErrors.accountType}</p>
          ) : null}
        </fieldset>

        {values.accountType === "operator" ? (
          <div className="space-y-3 rounded-2xl border border-harvest/40 bg-accent/40 p-4">
            <div className="space-y-2">
              <Label htmlFor="register-farmName">Farm / Group Name</Label>
              <Input
                id="register-farmName"
                name="farmName"
                type="text"
                placeholder="e.g. Barind Mango Growers"
                className="h-10 bg-background"
                value={values.farmName}
                onChange={(event) => updateField("farmName", event.target.value)}
                aria-invalid={Boolean(fieldErrors.farmName)}
                aria-describedby={fieldErrors.farmName ? "register-farmName-error" : undefined}
                disabled={submitting}
                required
              />
              {fieldErrors.farmName ? (
                <p id="register-farmName-error" className="text-xs text-destructive">
                  {fieldErrors.farmName}
                </p>
              ) : null}
            </div>
            <div className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>New operator accounts wait for admin verification before creating harvest batches.</p>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-name">Full name</Label>
            <Input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className="h-10 bg-background"
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
              disabled={submitting}
              required
            />
            {fieldErrors.name ? (
              <p id="register-name-error" className="text-xs text-destructive">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-phone">Phone number</Label>
            <Input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              className="h-10 bg-background"
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "register-phone-error" : undefined}
              disabled={submitting}
              required
            />
            {fieldErrors.phone ? (
              <p id="register-phone-error" className="text-xs text-destructive">
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="register-email">Email address</Label>
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-10 bg-background"
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
              disabled={submitting}
              required
            />
            {fieldErrors.email ? (
              <p id="register-email-error" className="text-xs text-destructive">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="register-district">District</Label>
            <select
              id="register-district"
              name="district"
              className={selectClass}
              value={values.district}
              onChange={(event) => updateField("district", event.target.value)}
              aria-invalid={Boolean(fieldErrors.district)}
              aria-describedby={fieldErrors.district ? "register-district-error" : undefined}
              disabled={submitting}
              required
            >
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
            {fieldErrors.district ? (
              <p id="register-district-error" className="text-xs text-destructive">
                {fieldErrors.district}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-password">Password</Label>
          <div className="relative">
            <Input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              className="h-10 bg-background pr-10"
              value={values.password}
              onChange={(event) => updateField("password", event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password
                  ? "register-password-error register-password-help"
                  : "register-password-help"
              }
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
            <p id="register-password-error" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          ) : null}
          <ul
            id="register-password-help"
            className="flex flex-wrap gap-x-4 gap-y-1.5 pt-0.5 text-xs text-muted-foreground"
          >
            {passwordChecks.map((check) => (
              <li
                key={check.id}
                className={cn(
                  "inline-flex items-center gap-1.5",
                  check.passed && "text-primary font-medium",
                )}
              >
                <CheckCircle2
                  className={cn(
                    "size-3.5 shrink-0",
                    check.passed ? "text-primary" : "text-muted-foreground/50",
                  )}
                />
                <span>{check.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button type="submit" size="lg" className="h-10 w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus data-icon="inline-start" />
              Create account
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
