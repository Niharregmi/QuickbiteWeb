"use client";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Logo } from "@/app/components/ui/logo";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signUpSchema, type SignUpFormData } from "./schema";
import { useState } from "react";
import Link from "next/link";
import { registerAdminRequest } from "@/lib/api/auth";
import { Eye, EyeOff, ArrowLeft, ShieldCheck } from "lucide-react";
import GoogleAuthButton from "@/app/components/auth/GoogleAuthButton";

export default function AdminRequestSignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    setServerError("");
    try {
      await registerAdminRequest({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        phoneNumber: data.phoneNumber,
      });
      setSubmitted(true);
    } catch (error: unknown) {
      setServerError(error instanceof Error ? error.message : "Request failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-[0_8px_30px_rgba(33,26,20,0.08)] text-center">
        <div className="flex justify-center mb-4">
          <div className="h-11 w-11 rounded-xl bg-muted flex items-center justify-center">
            <ShieldCheck size={20} className="text-primary-dark" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-foreground">Check your email</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Your account was created and an admin access request is pending approval. Click the
          verification link we just emailed you before signing in -- admin features unlock only
          once an existing administrator approves your request.
        </p>
        <Link
          href="/login"
          className="inline-flex h-11 items-center justify-center rounded-2xl px-5 mt-6 text-sm font-semibold bg-primary text-primary-foreground shadow-sm hover:brightness-105"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-3xl bg-card p-8 shadow-[0_8px_30px_rgba(33,26,20,0.08)]">
      <Link
        href="/signup"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft size={14} />
        Back
      </Link>

      <div className="flex justify-center mb-6">
        <Logo size="sm" />
      </div>

      <h1 className="text-2xl font-bold text-center text-foreground">Request Admin Access</h1>
      <p className="text-sm text-center text-muted-foreground mt-1 mb-6">
        Your account is created immediately; admin access requires approval from an existing administrator.
      </p>

      {serverError && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
          <Input placeholder="Jane Doe" {...register("fullName")} />
          {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
          <Input type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
          <Input placeholder="98XXXXXXXX" {...register("phoneNumber")} />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Password</label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password ? (
            <p className="text-destructive text-xs mt-1">{errors.password.message}</p>
          ) : (
            <p className="text-muted-foreground text-xs mt-1">
              At least 8 characters, with one capital letter, one number, and one special character.
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Confirm Password</label>
          <Input type="password" placeholder="••••••••" {...register("confirmPassword")} />
          {errors.confirmPassword && (
            <p className="text-destructive text-xs mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" disabled={isLoading} className="w-full mt-2">
          {isLoading ? "Submitting..." : "Submit Request"}
        </Button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs font-bold text-muted-foreground">OR</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <GoogleAuthButton intent="admin_request" />
    </div>
  );
}
