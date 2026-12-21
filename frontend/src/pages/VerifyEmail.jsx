import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const { completeEmailVerification } = useAuth();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Verifying your email address...");

  const userId = params.get("userId") || "";
  const secret = params.get("secret") || "";

  useEffect(() => {
    if (!userId || !secret) {
      setStatus("error");
      setMessage("Invalid or incomplete verification link.");
      return;
    }

    completeEmailVerification(userId, secret)
      .then(() => {
        setStatus("success");
        setMessage("Your email is verified! You can now return to Toonify Studio.");
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message || "Email verification failed or link expired.");
      });
  }, [userId, secret]);

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#170545] via-[#2c0b6d] to-[#f7f5fb] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
        <h1 className="text-3xl font-black text-[#6f42e8]">Email Verification</h1>
        <p
          className={`mt-4 rounded-xl p-4 text-sm font-semibold ${
            status === "success"
              ? "bg-emerald-50 text-emerald-700"
              : status === "error"
                ? "bg-red-50 text-red-700"
                : "bg-[#f8f4ff] text-toon-muted"
          }`}
        >
          {message}
        </p>
        <Link to="/cartoonify" className="gradient-button mt-6 inline-block w-full text-center">
          Go to Studio
        </Link>
      </div>
    </main>
  );
}
