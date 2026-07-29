"use client";

import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Checkbox } from "@/app/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormData } from "./schema";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { loginUser } from "@/lib/api/auth";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Eye, EyeOff, UtensilsCrossed, LogIn, ArrowLeft } from "lucide-react";
import GoogleAuthButton from "@/app/components/auth/GoogleAuthButton";

export default function LoginForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState("");
  const router = useRouter();
  const { checkAuth } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    if (!agreed) {
      setAgreeError("You must accept the Terms and Conditions");
      return;
    }
    setAgreeError("");
    setIsLoading(true);
    setServerError("");
    try {
      const response = await loginUser({ email: data.email, password: data.password });

      if (response.user.role === "admin") {
        setServerError("Admin accounts must sign in from the admin sign-in page.");
        return;
      }

      Cookies.set("token", response.token, { expires: 7 });
      await checkAuth();
      setTimeout(() => {
        router.push(response.user.role === "restaurant" ? "/restaurant" : "/dashboard");
      }, 500);
    } catch (error: unknown) {
      setServerError(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <button
        onClick={() => (window.history.length > 1 ? router.back() : router.replace("/signup"))}
        aria-label="Back"
        className="mb-2 -ml-2 h-9 w-9 flex items-center justify-center"
        style={{ color: "#2B2118" }}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="flex flex-col items-center mb-10">
        <div className="flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: "#F8C400", boxShadow: "0 4px 10px rgba(255,184,0,0.2)" }}
          >
            <UtensilsCrossed size={26} className="text-black" />
          </div>
          <span className="text-[28px] font-extrabold tracking-tight" style={{ color: "#2B2118" }}>
            QuickDine
          </span>
        </div>
        <h1 className="mt-10 text-[38px] font-bold" style={{ color: "#2B2118" }}>
          Sign In
        </h1>
        <p className="mt-2 text-base" style={{ color: "#5B5147" }}>
          Welcome back! Log in to order food.
        </p>
      </div>

      {serverError && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>
            Email Address
          </label>
          <Input type="email" placeholder="Enter your email" {...register("email")} />
          {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-bold" style={{ color: "#5B5147" }}>Password</label>
            <Link href="/forgot-password" className="text-sm font-bold" style={{ color: "#9B7300" }}>
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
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
          {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
        </div>

        <label className="flex items-start gap-2 text-sm" style={{ color: "#5B5147" }}>
          <Checkbox
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              if (e.target.checked) setAgreeError("");
            }}
            className="mt-0.5"
          />
          <span>I accept the Terms and Conditions</span>
        </label>
        {agreeError && <p className="text-destructive text-xs -mt-2">{agreeError}</p>}

        <Button type="submit" disabled={isLoading} className="w-full h-14 text-lg">
          {isLoading ? "Signing In..." : "Sign In"}
        </Button>
      </form>

      <div className="flex items-center gap-3 my-8">
        <div className="h-px flex-1" style={{ backgroundColor: "#E7DCCB" }} />
        <span className="text-sm font-bold" style={{ color: "#5B5147" }}>OR</span>
        <div className="h-px flex-1" style={{ backgroundColor: "#E7DCCB" }} />
      </div>

      <GoogleAuthButton intent="customer" />

      <Link
        href="/dashboard"
        className="w-full h-14 inline-flex items-center justify-center gap-3 rounded-2xl border text-base font-bold bg-white mt-4"
        style={{ borderColor: "#E7DCCB", color: "#3D3126" }}
      >
        <LogIn size={20} style={{ color: "#FFB800" }} />
        Continue as Guest
      </Link>

      <p className="text-center mt-10" style={{ color: "#5B5147" }}>
        Don&apos;t have an account?{" "}
        <Link className="font-bold" style={{ color: "#9B7300" }} href="/signup/customer">
          Create account
        </Link>
      </p>
    </div>
  );
}
