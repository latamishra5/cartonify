import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "Priya", email: "priya@example.com", password: "Password1" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup(form);
      navigate("/cartoonify");
    } catch (err) {
      setError(err.message || err.response?.data?.error || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#170545] via-[#2c0b6d] to-[#f7f5fb] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="text-4xl font-black text-[#6f42e8]">Create Toonify Account</h1>
        <p className="mt-2 text-toon-muted">Start cartooning images in seconds.</p>
        <div className="mt-6 space-y-4">
          <input className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="w-full rounded-xl border border-[#e6e1ef] px-4 py-3" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button className="gradient-button mt-6 w-full" disabled={loading}>{loading ? "Creating..." : "Signup"}</button>
        <p className="mt-5 text-center text-sm text-toon-muted">
          Already have an account? <Link className="font-bold text-[#6f42e8]" to="/login">Login</Link> ·{" "}
          <Link className="font-bold text-[#170545]" to="/home">Back to Home</Link>
        </p>
      </form>
    </main>
  );
}
