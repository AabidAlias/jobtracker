"use client";
import { useEffect, useState } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [userCount, setUserCount] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin").then(async (response) => {
      if (response.ok) {
        const data = await response.json();
        setUserCount(data.userCount);
      }
    }).catch(() => setError("Could not check admin sign-in.")).finally(() => setChecking(false));
  }, []);

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Admin sign-in failed.");
      setUserCount(data.userCount); setPassword("");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await fetch("/api/admin", { method: "DELETE" });
    setUserCount(null);
  }

  return <main className="admin-page">
    <h1>Admin panel</h1>
    {checking ? <p>Checking admin session…</p> : userCount !== null ? <section className="admin-count">
      <h2>Total accounts</h2><p className="count-number">{userCount}</p>
      <button type="button" onClick={signOut}>Sign out</button>
    </section> : <form className="admin-login" onSubmit={signIn}>
      <label>Admin password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>}
    {error && <p role="alert">{error}</p>}
  </main>;
}
