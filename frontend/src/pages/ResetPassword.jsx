import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const { completePasswordRecovery } = useAuth();
  const navigate = useNavigate();

  const userId = params.get("userId") || "";
  const secret = params.get("secret") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await completePasswordRecovery(userId, secret, password);
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1800);
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#170545] via-[#2c0b6d] to-[#f7f5fb] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="text-3xl font-black text-[#6f42e8]">Set New Password</h1>
        <p className="mt-2 text-sm text-toon-muted">
          Choose a strong password (minimum 8 characters) for your Toonify account.
        </p>

        {!userId || !secret ? (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Invalid or missing recovery link parameters. Please request a new reset link from{" "}
            <Link to="/login" className="font-bold underline">
              Login
            </Link>
            .
          </p>
        ) : success ? (
          <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            Password updated! Redirecting to login...
          </p>
        ) : (
          <>
            <div className="mt-6 space-y-4">
              <input
                type="password"
                placeholder="New password (8+ chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3"
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3"
              />
            </div>
            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            <button className="gradient-button mt-6 w-full" disabled={loading}>
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </>
        )}
      </form>
    </main>
  );
}
