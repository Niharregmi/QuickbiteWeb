"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Eye, EyeOff, UtensilsCrossed, ArrowLeft } from "lucide-react";
import { strongPasswordSchema } from "@/lib/validators/password";
import { requestPasswordReset, resetPassword as resetPasswordApi } from "@/lib/api/auth";

export default function ForgotPasswordForm({ variant = "customer" }: { variant?: "customer" | "restaurant" }) {
  const router = useRouter();
  const isRestaurant = variant === "restaurant";
  const [codeSent, setCodeSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");
    if (!email) {
      setEmailError("Please enter your email");
      return;
    }
    if (!email.includes("@")) {
      setEmailError("Please enter a valid email");
      return;
    }
    setIsLoading(true);
    try {
      const res = await requestPasswordReset(email);
      setCodeSent(true);
      setMessage(res.message);
    } catch (err: unknown) {
      setEmailError(err instanceof Error ? err.message : "Failed to send reset code");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    let valid = true;
    setCodeError("");
    setPasswordError("");
    setConfirmError("");

    if (!code) {
      setCodeError("Please enter the code");
      valid = false;
    } else if (code.length !== 6) {
      setCodeError("Code must be 6 digits");
      valid = false;
    }
    const passwordResult = strongPasswordSchema.safeParse(password);
    if (!passwordResult.success) {
      setPasswordError(passwordResult.error.issues[0]?.message ?? "Invalid password");
      valid = false;
    }
    if (!confirmPassword) {
      setConfirmError("Please confirm your new password");
      valid = false;
    } else if (confirmPassword !== password) {
      setConfirmError("Passwords do not match");
      valid = false;
    }
    if (!valid) return;

    setIsLoading(true);
    setError("");
    try {
      const res = await resetPasswordApi(email, code, password);
      setMessage(res.message);
      setTimeout(() => router.replace(isRestaurant ? "/login/restaurant" : "/login"), 800);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to reset password");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <button
        onClick={() =>
          window.history.length > 1
            ? router.back()
            : router.replace(isRestaurant ? "/login/restaurant" : "/login")
        }
        aria-label="Back"
        className="mb-2 -ml-2 h-9 w-9 flex items-center justify-center"
        style={{ color: "#2B2118" }}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="flex flex-col items-center mb-8">
        <div
          className="h-11 w-11 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: "#F8C400", boxShadow: "0 4px 10px rgba(255,184,0,0.2)" }}
        >
          <UtensilsCrossed size={26} className="text-black" />
        </div>
        <h1 className="mt-8 text-[34px] font-bold" style={{ color: "#2B2118" }}>
          {codeSent ? "Reset Password" : "Forgot Password"}
        </h1>
        <p className="mt-2 text-base text-center" style={{ color: "#5B5147" }}>
          {codeSent
            ? "Enter the code we sent and choose a new password."
            : `Enter your ${isRestaurant ? "business " : ""}email and we'll send you a reset code.`}
        </p>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-primary/10 border border-primary/30 rounded-xl text-sm" style={{ color: "#2B2118" }}>
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl text-sm">
          {error}
        </div>
      )}

      {!codeSent ? (
        <form onSubmit={sendCode} className="space-y-5">
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>
              {isRestaurant ? "Business Email" : "Email Address"}
            </label>
            <Input
              type="email"
              placeholder={isRestaurant ? "Enter your business email" : "Enter your email"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {emailError && <p className="text-destructive text-xs mt-1">{emailError}</p>}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full h-14 text-lg">
            {isLoading ? "Sending..." : "Send Reset Code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-5">
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Reset Code</label>
            <Input
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter the 6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            {codeError && <p className="text-destructive text-xs mt-1">{codeError}</p>}
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>New Password</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Create a new password"
                className="pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            {passwordError ? (
              <p className="text-destructive text-xs mt-1">{passwordError}</p>
            ) : (
              <p className="text-muted-foreground text-xs mt-1">
                At least 8 characters, with one capital letter, one number, and one special character.
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: "#5B5147" }}>Confirm New Password</label>
            <Input
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {confirmError && <p className="text-destructive text-xs mt-1">{confirmError}</p>}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full h-14 text-lg">
            {isLoading ? "Resetting..." : "Reset Password"}
          </Button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              setCodeSent(false);
              setMessage("");
            }}
            className="w-full text-center text-[15px] font-bold py-2 disabled:opacity-50"
            style={{ color: "#9B7300" }}
          >
            Didn&apos;t get a code? Try again
          </button>
        </form>
      )}

      <p className="text-center mt-6" style={{ color: "#5B5147" }}>
        Remembered your password?{" "}
        <Link href={isRestaurant ? "/login/restaurant" : "/login"} className="font-bold" style={{ color: "#9B7300" }}>
          Sign In
        </Link>
      </p>
    </div>
  );
}
