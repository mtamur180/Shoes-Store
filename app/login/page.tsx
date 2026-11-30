"use client";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { isValidEmailAddressFormat } from "@/lib/utils";
import AuthLayout, { AuthError, AuthField, authButtonClass } from "@/components/auth/AuthLayout";

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { status: sessionStatus } = useSession();

  useEffect(() => {
    // Check if session expired
    if (searchParams.get("expired") === "true") {
      setError("Your session has expired. Please sign in again.");
      toast.error("Your session has expired. Please sign in again.");
    }
    // if user has already logged in redirect to home page
    if (sessionStatus === "authenticated") router.replace("/");
  }, [sessionStatus, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (!isValidEmailAddressFormat(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 8) {
      setError("Your password is at least 8 characters.");
      return;
    }

    setSubmitting(true);
    const res = await signIn("credentials", { redirect: false, email, password });
    setSubmitting(false);

    if (res?.error) {
      setError("Incorrect email or password.");
      toast.error("Incorrect email or password");
    } else {
      setError("");
      toast.success("Welcome back");
    }
  };

  if (sessionStatus === "loading") return <div className="py-32 text-center text-warmgrey">Loading…</div>;

  return <AuthLayout
    title="Sign in"
    subtitle="Sign in to track orders and check out faster."
    footer={<>New to LUMZAE? <Link href="/register" className="border-b border-charcoal text-charcoal hover:opacity-70">Create an account</Link></>}
  >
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
