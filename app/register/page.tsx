"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AuthLayout, { AuthError, AuthField, authButtonClass } from "@/components/auth/AuthLayout";

const isValidEmail = (email: string) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);

const RegisterPage = () => {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { status: sessionStatus } = useSession();

  useEffect(() => {
    // already signed in -> home
    if (sessionStatus === "authenticated") router.replace("/");
  }, [sessionStatus, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const confirmPassword = String(form.get("confirmPassword") || "");

    if (!isValidEmail(email)) return setError("Please enter a valid email address.");
    if (password.length < 8 || !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(password)) {
      return setError("Your password needs at least 8 characters, including an uppercase letter, a lowercase letter, a number and a symbol (@$!%*?&).");
    }
    if (confirmPassword !== password) return setError("The passwords don't match.");

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (res.ok) {
        setError("");
        toast.success("Account created — please sign in");
        router.push("/login");
      } else if (Array.isArray(data.details)) {
        setError(data.details.map((err: any) => err.message).join(", "));
      } else {
        setError(data.error || "We couldn't create your account. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionStatus === "loading") return <div className="py-32 text-center text-warmgrey">Loading…</div>;

  return <AuthLayout
    title="Create account"
    subtitle="Save your details, track orders and check out faster."
    footer={<>Already have an account? <Link href="/login" className="border-b border-charcoal text-charcoal hover:opacity-70">Sign in</Link></>}
  >
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <AuthError message={error} />
      <AuthField id="email" label="Email" type="email" autoComplete="email" required />
      <AuthField id="password" label="Password" type="password" autoComplete="new-password" minLength={8} required aria-describedby="password-hint" />
      <p id="password-hint" className="-mt-3 text-[13px] text-warmgrey">At least 8 characters, including an uppercase letter, a lowercase letter, a number and a symbol (@$!%*?&amp;).</p>
      <AuthField id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" required />
      <button type="submit" disabled={submitting} className={authButtonClass}>{submitting ? "Creating account…" : "Create account"}</button>
      <p className="text-center text-[13px] text-warmgrey">By creating an account you agree to our terms and privacy policy.</p>
    </form>
  </AuthLayout>;
};

export default RegisterPage;
