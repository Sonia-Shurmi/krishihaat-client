import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { Container } from "@/components/layout/container";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a KrishiHaat buyer or farmer group operator account.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main>
          <Container className="py-12">
            <LoadingState label="Preparing registration..." />
          </Container>
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
