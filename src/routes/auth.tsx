import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/auth")({
  head: () => meta("Sign in", "Sign in to see your license keys and downloads."),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/dashboard" } });
      setMsg(error ? error.message : "Check your email to confirm your account, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message);
      else navigate({ to: "/dashboard" });
    }
    setBusy(false);
  }

  const input = "w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-primary";
  return (
    <section className="mx-auto max-w-md px-5 pt-20">
      <h1 className="text-3xl font-bold">{mode === "in" ? "Sign in" : "Create account"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your license keys and downloads live in your dashboard.</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <label className="block text-sm">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} mt-1`} /></label>
        <label className="block text-sm">Password<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} mt-1`} /></label>
        {msg && <p className="text-sm text-primary">{msg}</p>}
        <button disabled={busy} className={`${btnPrimary} w-full`}>{mode === "in" ? "Sign in" : "Create account"}</button>
      </form>
      <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 text-sm text-muted-foreground hover:text-foreground">
        {mode === "in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </section>
  );
}
