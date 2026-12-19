import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Container } from "@/components/layout/container";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your KrishiHaat buyer, operator, or admin account.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main>
          <Container className="py-12">
            <LoadingState label="Preparing login..." />
          </Container>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
