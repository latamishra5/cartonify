import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login, sendPasswordRecovery } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "priya@example.com", password: "Password1" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryMsg, setRecoveryMsg] = useState({ type: "", text: "" });
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/cartoonify");
    } catch (err) {
      setError(err.message || err.response?.data?.error || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleRecovery = async (event) => {
    event.preventDefault();
    setRecoveryLoading(true);
    setRecoveryMsg({ type: "", text: "" });
    try {
      await sendPasswordRecovery(recoveryEmail || form.email);
      setRecoveryMsg({
        type: "success",
        text: "Password reset link sent! Check your inbox."
      });
    } catch (err) {
      setRecoveryMsg({
        type: "error",
        text: err.message || "Unable to send reset link."
      });
    } finally {
      setRecoveryLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#170545] via-[#2c0b6d] to-[#f7f5fb] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <form onSubmit={submit}>
          <h1 className="text-4xl font-black text-[#6f42e8]">Toonify</h1>
          <p className="mt-2 text-toon-muted">Login to your cartoon dashboard.</p>
          <div className="mt-6 space-y-4">
            <input
              className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setRecoveryOpen((prev) => !prev);
                setRecoveryEmail(form.email);
                setRecoveryMsg({ type: "", text: "" });
              }}
              className="text-xs font-bold text-[#6f42e8] hover:underline"
            >
              {recoveryOpen ? "Hide password reset" : "Forgot password?"}
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="gradient-button mt-5 w-full" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {recoveryOpen && (
          <form onSubmit={handleRecovery} className="mt-5 rounded-2xl border border-[#ece7f6] bg-[#fbfaff] p-4">
            <p className="text-xs font-black uppercase tracking-wide text-[#170545]">
              Reset Password
            </p>
            <p className="mt-1 text-xs text-toon-muted">
              Enter your account email and we will send you a recovery link.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="email"
                placeholder="Email address"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[#e6e1ef] bg-white px-3 py-2 text-xs outline-none focus:border-[#6f42e8]"
              />
              <button
                type="submit"
                disabled={recoveryLoading}
                className="rounded-xl bg-[#6f42e8] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {recoveryLoading ? "Sending..." : "Send Link"}
              </button>
            </div>
            {recoveryMsg.text && (
              <p
                className={`mt-2 text-xs font-semibold ${
                  recoveryMsg.type === "success" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {recoveryMsg.text}
              </p>
            )}
          </form>
        )}

        <p className="mt-5 text-center text-sm text-toon-muted">
          New user? <Link className="font-bold text-[#6f42e8]" to="/signup">Create account</Link> ·{" "}
          <Link className="font-bold text-[#170545]" to="/home">Back to Home</Link>
        </p>
        <p className="mt-3 rounded-xl bg-[#f8f4ff] p-3 text-xs text-toon-muted">
          Demo credentials: priya@example.com / Password1. Create this user from Signup first.
        </p>
      </div>
    </main>
  );
}
