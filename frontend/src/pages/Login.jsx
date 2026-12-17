import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "priya@example.com", password: "Password1" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message || err.response?.data?.error || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#170545] via-[#2c0b6d] to-[#f7f5fb] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="text-4xl font-black text-[#6f42e8]">Toonify</h1>
        <p className="mt-2 text-toon-muted">Login to your cartoon dashboard.</p>
        <div className="mt-6 space-y-4">
          <input className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button className="gradient-button mt-6 w-full" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        <p className="mt-5 text-center text-sm text-toon-muted">
          New user? <Link className="font-bold text-[#6f42e8]" to="/signup">Create account</Link>
        </p>
        <p className="mt-3 rounded-xl bg-[#f8f4ff] p-3 text-xs text-toon-muted">Demo credentials: priya@example.com / Password1. Create this user from Signup first.</p>
      </form>
    </main>
  );
}
