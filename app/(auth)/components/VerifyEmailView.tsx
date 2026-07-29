"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmail } from "@/lib/api/auth";
import { MailCheck, XCircle, Loader2 } from "lucide-react";

export default function VerifyEmailView() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }
    verifyEmail(token)
      .then((res) => {
        setStatus("success");
        setMessage(res.message);
      })
      .catch((err: unknown) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Verification failed");
      });
  }, [token]);

  return (
    <div className="w-full max-w-sm mx-auto text-center">
      <div className="flex justify-center mb-4">
        <div className="h-11 w-11 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "#F8C400" }}>
          {status === "loading" && <Loader2 size={24} className="text-black animate-spin" />}
          {status === "success" && <MailCheck size={24} className="text-black" />}
          {status === "error" && <XCircle size={24} className="text-black" />}
        </div>
      </div>

      <h1 className="text-2xl font-bold" style={{ color: "#2B2118" }}>
        {status === "loading" && "Verifying your email…"}
        {status === "success" && "Email verified"}
        {status === "error" && "Verification failed"}
      </h1>

      {status !== "loading" && (
        <p className="mt-2 text-base" style={{ color: "#5B5147" }}>{message}</p>
      )}

      {status === "success" && (
        <Link
          href="/login"
          className="inline-flex h-14 items-center justify-center rounded-2xl px-6 mt-6 text-base font-bold bg-primary text-primary-foreground"
        >
          Go to Sign In
        </Link>
      )}

      {status === "error" && (
        <Link
          href="/signup"
          className="inline-flex h-14 items-center justify-center rounded-2xl px-6 mt-6 text-base font-bold bg-primary text-primary-foreground"
        >
          Back to Sign Up
        </Link>
      )}
    </div>
  );
}
