"use client";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import { isValidEmailAddressFormat } from "@/lib/utils";
import AuthLayout, { AuthError, AuthField, authButtonClass } from "@/components/auth/AuthLayout";

// Staff-only sign-in. Customers check out as guests, so this page isn't linked from the shop.
const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { data: session, status: sessionStatus } = useSession();

  // Only follow callback URLs inside the admin area
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const target = callbackUrl.startsWith("/admin") ? callbackUrl : "/admin";

  useEffect(() => {
    if (searchParams.get("expired") === "true") setError("Your session has expired. Please sign in again.");
    // Already signed in: admins go to the panel, anyone else back to the shop
    if (sessionStatus === "authenticated") router.replace(session?.user?.role === "admin" ? target : "/");
  }, [sessionStatus, session, router, searchParams, target]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (!isValidEmailAddressFormat(email)) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");

    setSubmitting(true);
    const res = await signIn("credentials", { redirect: false, email, password });
    if (res?.error) {
      setSubmitting(false);
      setError("Incorrect email or password.");
      return;
    }
    setError("");
    router.replace(target);
  };

  if (sessionStatus === "loading") return <div className="py-32 text-center text-warmgrey">Loading…</div>;

  return <AuthLayout title="Admin sign in" subtitle="For LUMZAE staff. Shoppers can check out without an account.">
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <AuthError message={error} />
      <AuthField id="email" label="Email" type="email" autoComplete="email" required />
      <AuthField id="password" label="Password" type="password" autoComplete="current-password" required />
      <button type="submit" disabled={submitting} className={authButtonClass}>{submitting ? "Signing in…" : "Sign in"}</button>
    </form>
  </AuthLayout>;
};

const LoginPage = () => <Suspense fallback={<div className="py-32 text-center text-warmgrey">Loading…</div>}><LoginForm /></Suspense>;

export default LoginPage;
