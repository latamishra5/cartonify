import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Image as ImageIcon, KeyRound, LockOpen, User } from "lucide-react";
import { Link } from "react-router-dom";

import { APPWRITE_CONFIG, databases, Query } from "../api/appwrite.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user, updateName, updatePassword, sendEmailVerification } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameMsg, setNameMsg] = useState({ type: "", text: "" });
  const [verifyMsg, setVerifyMsg] = useState({ type: "", text: "" });
  const [verifySending, setVerifySending] = useState(false);

  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  const [stats, setStats] = useState({ creations: 0, unlocked: 0, spentPaise: 0, loading: true });

  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  useEffect(() => {
    if (!user?.id) return;
    Promise.all([
      databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.creationsCollectionId, [
        Query.equal("userId", user.id),
        Query.limit(100)
      ]),
      databases.listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.transactionsCollectionId, [
        Query.equal("userId", user.id),
        Query.limit(100)
      ])
    ])
      .then(([creationsRes, txRes]) => {
        const creationsDocs = creationsRes.documents || [];
        const txDocs = txRes.documents || [];
        setStats({
          creations: creationsRes.total ?? creationsDocs.length,
          unlocked: creationsDocs.filter((doc) => doc.downloadUnlocked).length,
          spentPaise: txDocs.reduce((sum, doc) => sum + (Number(doc.amount) || 0), 0),
          loading: false
        });
      })
      .catch(() => setStats((prev) => ({ ...prev, loading: false })));
  }, [user?.id]);

  const handleNameSubmit = async (event) => {
    event.preventDefault();
    setNameSaving(true);
    setNameMsg({ type: "", text: "" });
    try {
      await updateName(name);
      setNameMsg({ type: "success", text: "Profile name updated." });
    } catch (err) {
      setNameMsg({ type: "error", text: err.message || "Unable to update name." });
    } finally {
      setNameSaving(false);
    }
  };

  const handleSendVerification = async () => {
    setVerifySending(true);
    setVerifyMsg({ type: "", text: "" });
    try {
      await sendEmailVerification();
      setVerifyMsg({ type: "success", text: "Verification email sent! Check your inbox." });
    } catch (err) {
      setVerifyMsg({ type: "error", text: err.message || "Unable to send verification email." });
    } finally {
      setVerifySending(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPwMsg({ type: "", text: "" });
    if (passwords.next !== passwords.confirm) {
      setPwMsg({ type: "error", text: "New passwords do not match." });
      return;
    }
    setPwSaving(true);
    try {
      await updatePassword(passwords.current, passwords.next);
      setPasswords({ current: "", next: "", confirm: "" });
      setPwMsg({ type: "success", text: "Password updated successfully." });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message || "Unable to update password." });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#170545] sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-toon-muted">
          Manage your account details, password, and view your studio activity.
        </p>
      </div>

      {/* Account Overview + Stats */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <section className="card p-5 sm:p-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#ffd96a] to-[#6f42e8] text-2xl font-black text-white sm:h-20 sm:w-20 sm:text-3xl">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-xl font-black text-[#170545] sm:text-2xl">
                  {user?.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Active
                </span>
                {user?.emailVerification ? (
                  <span className="rounded-full bg-[#f4efff] px-2.5 py-0.5 text-[11px] font-bold text-[#6f42e8]">
                    Email Verified
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendVerification}
                    disabled={verifySending}
                    className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
                  >
                    {verifySending ? "Sending..." : "Verify Email"}
                  </button>
                )}
              </div>
              {verifyMsg.text && (
                <p
                  className={`mt-1 text-xs font-semibold ${
                    verifyMsg.type === "success" ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {verifyMsg.text}
                </p>
              )}
              <p className="mt-0.5 truncate text-sm text-toon-muted">{user?.email}</p>
              <p className="mt-1 truncate font-mono text-[11px] text-toon-muted">
                ID: {user?.id}
              </p>
            </div>
          </div>

          <form onSubmit={handleNameSubmit} className="mt-6 border-t border-[#ece7f6] pt-5">
            <label className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-[#170545]">
              <User className="h-4 w-4 text-[#6f42e8]" />
              Display Name
            </label>
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="flex-1 rounded-xl border border-[#e6e1ef] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6f42e8]"
              />
              <button
                type="submit"
                disabled={nameSaving}
                className="gradient-button px-5 py-2.5 text-sm disabled:opacity-60"
              >
                {nameSaving ? "Saving..." : "Save Name"}
              </button>
            </div>
            {nameMsg.text && (
              <p
                className={`mt-2.5 text-xs font-semibold ${
                  nameMsg.type === "success" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {nameMsg.text}
              </p>
            )}
          </form>
        </section>

        {/* Live Account Stats */}
        <section className="card p-5 sm:p-6">
          <h3 className="text-sm font-black uppercase tracking-wide text-[#170545]">
            Studio Activity
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <Link
              to="/creations"
              className="flex items-center justify-between rounded-xl border border-[#ece7f6] bg-[#fbfaff] p-4 transition hover:border-[#b9a7f5]"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f1ecff] text-[#6f42e8]">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-toon-muted">Total Creations</p>
                  <p className="text-lg font-black text-[#170545]">
                    {stats.loading ? "—" : stats.creations}
                  </p>
                </div>
              </div>
            </Link>

            <Link
              to="/creations"
              className="flex items-center justify-between rounded-xl border border-[#ece7f6] bg-[#fbfaff] p-4 transition hover:border-[#b9a7f5]"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <LockOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-toon-muted">HD Unlocked</p>
                  <p className="text-lg font-black text-[#170545]">
                    {stats.loading ? "—" : stats.unlocked}
                  </p>
                </div>
              </div>
            </Link>

            <Link
              to="/transactions"
              className="flex items-center justify-between rounded-xl border border-[#ece7f6] bg-[#fbfaff] p-4 transition hover:border-[#b9a7f5]"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#fff4d6] text-[#9b6500]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-toon-muted">Total Spent</p>
                  <p className="text-lg font-black text-[#170545]">
                    {stats.loading ? "—" : `₹${(stats.spentPaise / 100).toFixed(2)}`}
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </div>

      {/* Change Password */}
      <section className="card max-w-2xl p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-[#170545]">
          <KeyRound className="h-4 w-4 text-[#6f42e8]" />
          Change Password
        </h3>
        <form onSubmit={handlePasswordSubmit} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.current}
            onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
            className="rounded-xl border border-[#e6e1ef] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6f42e8]"
          />
          <input
            type="password"
            placeholder="New password (8+ chars)"
            value={passwords.next}
            onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
            className="rounded-xl border border-[#e6e1ef] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6f42e8]"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
            className="rounded-xl border border-[#e6e1ef] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6f42e8]"
          />
          <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
            {pwMsg.text ? (
              <p
                className={`text-xs font-semibold ${
                  pwMsg.type === "success" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {pwMsg.text}
              </p>
            ) : (
              <span className="text-xs text-toon-muted">Minimum 8 characters required.</span>
            )}
            <button
              type="submit"
              disabled={pwSaving}
              className="gradient-button px-5 py-2.5 text-sm disabled:opacity-60"
            >
              {pwSaving ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
