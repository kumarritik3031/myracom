import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS, btnGhost, btnPrimary, meta } from "../../components/site";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => meta("Dashboard", "Your license keys, downloads and account."),
  component: Dashboard,
});

function Dashboard() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [copied, setCopied] = useState("");
  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await supabase.auth.getUser()).data.user,
  });
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").eq("status", "paid").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: isAdmin } = useQuery({
    queryKey: ["is-admin", user?.id],
    enabled: !!user,
    queryFn: async () => !!(await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" })).data,
  });
  const md = user?.user_metadata ?? {};
  const name: string = md["full_name"] ?? md["name"] ?? user?.email?.split("@")[0] ?? "there";
  const avatar: string | undefined = md["avatar_url"] ?? md["picture"];
  const owned = new Set(orders.map((o) => o.product_id));

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  async function copy(key: string) {
    await navigator.clipboard.writeText(key);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <section className="mx-auto max-w-5xl px-5 pt-16">
      <div className="glass glow-border grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-3xl p-6 sm:p-8">
        <div className="flex min-w-0 items-center gap-4">
          {avatar ? <img src={avatar} alt="" className="size-14 shrink-0 rounded-full" referrerPolicy="no-referrer" /> : <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-brand text-xl font-bold text-primary-foreground">{name.charAt(0).toUpperCase()}</div>}
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Welcome back,</p>
            <h1 className="truncate text-2xl font-bold sm:text-3xl">{name} 👋</h1>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          {isAdmin && <Link to="/admin" className={btnPrimary}>Admin panel</Link>}
          <button onClick={signOut} className={btnGhost}>Sign out</button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[["Licenses", String(orders.length)], ["Apps owned", `${owned.size} / ${PRODUCTS.length}`], ["Updates", "Lifetime"]].map(([l, v]) => (
          <div key={l} className="glass rounded-2xl p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold text-gradient">{v}</p></div>
        ))}
      </div>

      <h2 className="mt-12 text-xl font-bold">Your license keys</h2>
      <div className="mt-4 space-y-4">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {!isLoading && orders.length === 0 && (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-muted-foreground">You don't have a license yet. Buy one and your key will appear here instantly.</p>
            <Link to="/pricing" className={`${btnPrimary} mt-4`}>Buy a license</Link>
          </div>
        )}
        {orders.map((o) => {
          const p = PRODUCTS.find((x) => x.id === o.product_id);
          return (
            <div key={o.id} className="glass grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-6">
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{p ? `${p.name} for ${p.platform}` : o.product_id} · bought {new Date(o.created_at).toLocaleDateString("en-IN")}</p>
                <p className="mt-2 truncate font-mono text-lg text-primary">{o.license_key}</p>
              </div>
              {o.license_key && <button onClick={() => copy(o.license_key ?? "")} className={btnGhost}>{copied === o.license_key ? "Copied ✓" : "Copy"}</button>}
            </div>
          );
        })}
      </div>

      <h2 className="mt-12 text-xl font-bold">Your apps</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <div key={p.id} className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{p.name} for {p.platform}</p>
              <span className={`rounded-full px-2 py-0.5 text-xs ${owned.has(p.id) ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{owned.has(p.id) ? "Owned" : "Not owned"}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Requires {p.req}</p>
            {owned.has(p.id) ? <Link to="/download" className={`${btnPrimary} mt-4`}>Download</Link> : <Link to="/pricing" className={`${btnGhost} mt-4`}>Get it — ₹{p.price}</Link>}
          </div>
        ))}
      </div>

      <div className="glass mt-12 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-6">
        <div className="min-w-0"><p className="font-semibold">Need help?</p><p className="text-sm text-muted-foreground">Payment or activation issue? We reply within a day.</p></div>
        <Link to="/contact" className={btnGhost}>Contact support</Link>
      </div>
    </section>
  );
}
