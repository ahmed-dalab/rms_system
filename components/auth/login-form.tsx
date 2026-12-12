"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signInWithEmailAndPassword } from "firebase/auth";

import { AuthPanel } from "@/components/auth/auth-panel";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/auth/auth-provider";
import {
  SessionEstablishError,
  establishServerSession,
} from "@/lib/auth/client-session";
import { sanitizeNextPath } from "@/lib/auth/login-redirect";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { loginSchema, type LoginInput } from "@/validations/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    try {
      const auth = getFirebaseAuth();
      await signInWithEmailAndPassword(auth, values.email, values.password);
      const portalPath = await establishServerSession();
      await refresh();

      const next = sanitizeNextPath(searchParams.get("next"));
      router.replace(next ?? portalPath);
      router.refresh();
    } catch (error) {
      if (error instanceof SessionEstablishError) {
        setFormError(error.message);
        return;
      }
      setFormError("Invalid email or password.");
    }
  }

  return (
    <AuthPanel
      title="Welcome back"
      description="Sign in with your restaurant staff account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@restaurant.com"
            className="h-12 shadow-xs"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email && "email-error"}
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password && "password-error"}
            {...register("password")}
          />
          {errors.password && (
            <p id="password-error" className="text-sm text-destructive">{errors.password.message}</p>
          )}
        </div>

        {formError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" className="mt-2 h-12 w-full font-semibold" disabled={isSubmitting}>
          {isSubmitting ? <>Signing in… <Loader2 className="animate-spin" /></> : <>Sign in <ArrowRight /></>}
        </Button>
      </form>
    </AuthPanel>
  );
}
