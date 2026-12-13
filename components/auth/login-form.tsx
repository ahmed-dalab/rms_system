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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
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

  const form = useForm<LoginInput>({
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

  const submitting = form.formState.isSubmitting;

  return (
    <AuthPanel
      title="Welcome back"
      description="Sign in with your restaurant staff account."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@restaurant.com"
                    className="h-12 shadow-xs"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {formError ? (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
              {formError}
            </p>
          ) : null}

          <Button type="submit" className="mt-2 h-12 w-full font-semibold" disabled={submitting}>
            {submitting ? (
              <>Signing in… <Loader2 className="animate-spin" /></>
            ) : (
              <>Sign in <ArrowRight /></>
            )}
          </Button>
        </form>
      </Form>
    </AuthPanel>
  );
}