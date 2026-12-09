import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getAdminOrders, grantLicense } from "@/lib/admin.functions";
import { PRODUCTS, btnGhost, btnPrimary, meta } from "../../components/site";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => meta("Admin", "Manage orders, licenses, app files and reviews."),
  component: Admin,
});

const input = "w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-hidden focus:border-primary";

function Admin() {
  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data } = await supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      return !!data;
    },
  });
  if (isLoading) return <p className="p-16 text-center text-muted-foreground">Loading…</p>;
  if (!isAdmin) return (
    <div className="mx-auto max-w-md p-16 text-center">
      <h1 className="text-2xl font-bold">Admins only</h1>
      <p className="mt-2 text-muted-foreground">This account can't open the admin panel.</p>
      <Link to="/dashboard" className={`${btnGhost} mt-6`}>Back to dashboard</Link>
    </div>
  );
  return (
    <section className="mx-auto max-w-6xl space-y-12 px-5 pt-16">
      <h1 className="text-3xl font-bold">Admin <span className="text-gradient">panel</span></h1>
      <Orders />
      <Enquiries />
      <Grant />
      <Files />
      <Reviews />
    </section>
  );
}

function Orders() {
  const fetchOrders = useServerFn(getAdminOrders);
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-orders"], queryFn: () => fetchOrders() });
  const [q, setQ] = useState("");
  const paid = (data?.orders ?? []).filter((o) => o.status === "paid");
  const revenue = paid.reduce((s, o) => s + o.amount_paise, 0) / 100;
  const rows = (data?.orders ?? []).filter((o) => !q || `${o.email} ${o.license_key ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Revenue", `₹${revenue.toLocaleString("en-IN")}`], ["Licenses sold", String(paid.length)], ["Pending orders", String((data?.orders.length ?? 0) - paid.length)], ["Customers", String(data?.customers ?? 0)]].map(([l, v]) => (
          <div key={l} className="glass rounded-2xl p-5"><p className="text-xs text-muted-foreground">{l}</p><p className="mt-1 text-2xl font-bold text-gradient">{v}</p></div>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <h2 className="text-xl font-bold">Orders & license keys</h2>
        <input placeholder="Search email or key" value={q} onChange={(e) => setQ(e.target.value)} className={`${input} w-56`} />
      </div>
      <div className="glass mt-4 overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted-foreground"><tr>{["Date", "Customer", "App", "Amount", "Status", "License key"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {isLoading && <tr><td colSpan={6} className="px-4 py-6 text-muted-foreground">Loading…</td></tr>}
            {error && <tr><td colSpan={6} className="px-4 py-6 text-destructive">Couldn't load orders.</td></tr>}
            {!isLoading && rows.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-muted-foreground">No orders yet.</td></tr>}
            {rows.map((o) => (
              <tr key={o.id} className="border-t border-border">
                <td className="px-4 py-3 whitespace-nowrap">{new Date(o.created_at).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3">{o.email}</td>
                <td className="px-4 py-3">{PRODUCTS.find((p) => p.id === o.product_id)?.name ?? o.product_id}</td>
                <td className="px-4 py-3">₹{(o.amount_paise / 100).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs ${o.status === "paid" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{o.status}</span></td>
                <td className="px-4 py-3 font-mono text-xs">{o.license_key ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Grant() {
  const qc = useQueryClient();
  const grant = useServerFn(grantLicense);
  const [email, setEmail] = useState("");
  const [productId, setProductId] = useState<string>(PRODUCTS[0].id);
  const [amount, setAmount] = useState<string>(String(PRODUCTS[0].price));
  const m = useMutation({
    mutationFn: () => grant({ data: { email, productId, amountRupees: Number(amount) || 0 } }),
    onSuccess: (r) => { if (r.ok) { setEmail(""); qc.invalidateQueries({ queryKey: ["admin-orders"] }); } },
  });
  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="text-xl font-bold">Give a license manually</h2>
      <p className="mt-1 text-sm text-muted-foreground">For customers who paid you directly (UPI, cash). The key shows up in their dashboard right away.</p>
      <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <input required type="email" aria-label="Customer email" placeholder="customer@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        <select aria-label="App" value={productId} onChange={(e) => { setProductId(e.target.value); setAmount(String(PRODUCTS.find((p) => p.id === e.target.value)?.price ?? 0)); }} className={input}>
          {PRODUCTS.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.platform})</option>)}
        </select>
        <input aria-label="Amount paid (₹)" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className={input} />
        <button disabled={m.isPending} className={btnPrimary}>{m.isPending ? "Creating…" : "Create license"}</button>
      </form>
      {m.data?.ok && <p className="mt-3 text-sm text-primary">License created: <span className="font-mono">{m.data.licenseKey}</span></p>}
      {m.data && !m.data.ok && <p className="mt-3 text-sm text-destructive">{m.data.error}</p>}
      {m.error && <p className="mt-3 text-sm text-destructive">Something went wrong. Try again.</p>}
    </div>
  );
}

function Files() {
  const qc = useQueryClient();
  const { data: files = [] } = useQuery({
    queryKey: ["app-files"],
    queryFn: async () => (await supabase.from("app_files").select("*")).data ?? [],
  });
  return (
    <div>
      <h2 className="text-xl font-bold">App files</h2>
      <p className="mt-1 text-sm text-muted-foreground">Upload the installer, or paste a link (Google Drive, etc.). Only buyers of that app can download it.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {PRODUCTS.map((p) => <FileCard key={p.id} productId={p.id} title={`${p.name} for ${p.platform}`} current={files.find((f) => f.product_id === p.id)} onSaved={() => qc.invalidateQueries({ queryKey: ["app-files"] })} />)}
      </div>
    </div>
  );
}

function FileCard({ productId, title, current, onSaved }: { productId: string; title: string; current: { file_name: string | null; external_url: string | null; version: string | null } | undefined; onSaved: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState(current?.external_url ?? "");
  const [version, setVersion] = useState(current?.version ?? "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true); setMsg("");
    try {
      let storage_path: string | null | undefined = undefined;
      let file_name: string | null | undefined = undefined;
      if (file) {
        storage_path = `${productId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const { error } = await supabase.storage.from("app-files").upload(storage_path, file);
        if (error) throw error;
        file_name = file.name;
      }
      const row: Record<string, unknown> = { product_id: productId, external_url: url || null, version: version || null, updated_at: new Date().toISOString() };
      if (storage_path) { row["storage_path"] = storage_path; row["file_name"] = file_name; }
      const { error } = await supabase.from("app_files").upsert(row as never, { onConflict: "product_id" });
      if (error) throw error;
      setFile(null); setMsg("Saved ✓"); onSaved();
    } catch {
      setMsg("Couldn't save. Check the file size (max 500 MB) and try again.");
    } finally { setBusy(false); }
  }
  return (
    <div className="glass space-y-3 rounded-2xl p-6">
      <p className="font-semibold">{title}</p>
      <p className="text-xs text-muted-foreground">Current file: {current?.file_name ?? "none"}{current?.version ? ` · v${current.version}` : ""}</p>
      <input aria-label={`Upload file for ${title}`} type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm" />
      <input aria-label={`Download link for ${title}`} placeholder="…or download link (https://)" value={url} onChange={(e) => setUrl(e.target.value)} className={input} />
      <input aria-label={`Version for ${title}`} placeholder="Version, e.g. 1.0.0" value={version} onChange={(e) => setVersion(e.target.value)} className={input} />
      <button onClick={save} disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save"}</button>
      {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
    </div>
  );
}

function Reviews() {
  const qc = useQueryClient();
  const { data: list = [] } = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: async () => (await supabase.from("testimonials").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const [name, setName] = useState(""); const [role, setRole] = useState(""); const [quote, setQuote] = useState(""); const [rating, setRating] = useState("5");
  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin-testimonials"] }); qc.invalidateQueries({ queryKey: ["testimonials"] }); };
  const add = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("testimonials").insert({ name, role: role || null, quote, rating: Number(rating) }); if (error) throw error; },
    onSuccess: () => { setName(""); setRole(""); setQuote(""); refresh(); },
  });
  async function toggle(id: string, published: boolean) { await supabase.from("testimonials").update({ published }).eq("id", id); refresh(); }
  async function remove(id: string) { if (confirm("Delete this review?")) { await supabase.from("testimonials").delete().eq("id", id); refresh(); } }
  return (
    <div>
      <h2 className="text-xl font-bold">Customer reviews</h2>
      <p className="mt-1 text-sm text-muted-foreground">Published reviews show on the home page.</p>
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="glass mt-4 grid gap-3 rounded-2xl p-6 sm:grid-cols-2">
        <input required aria-label="Customer name" placeholder="Customer name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
        <input aria-label="City or role" placeholder="City / role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className={input} />
        <textarea required aria-label="Review" placeholder="What they said" value={quote} onChange={(e) => setQuote(e.target.value)} className={`${input} sm:col-span-2`} rows={3} />
        <select aria-label="Rating" value={rating} onChange={(e) => setRating(e.target.value)} className={input}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
        <button disabled={add.isPending} className={btnPrimary}>Add review</button>
        {add.error && <p className="text-sm text-destructive sm:col-span-2">Couldn't add the review.</p>}
      </form>
      <div className="mt-4 space-y-3">
        {list.map((t) => (
          <div key={t.id} className="glass grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-4">
            <div className="min-w-0"><p className="truncate text-sm">“{t.quote}”</p><p className="text-xs text-muted-foreground">{t.name} · {"★".repeat(t.rating)} · {t.published ? "Published" : "Hidden"}</p></div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => toggle(t.id, !t.published)} className={`${btnGhost} px-4 py-2`}>{t.published ? "Hide" : "Publish"}</button>
              <button onClick={() => remove(t.id)} className={`${btnGhost} px-4 py-2`}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Enquiries() {
  const { data: list = [] } = useQuery({
    queryKey: ["enquiries"],
    queryFn: async () => (await supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(100)).data ?? [],
  });
  return (
    <div>
      <h2 className="text-xl font-bold">Enquiries from the MYRA helper</h2>
      <div className="mt-4 space-y-3">
        {list.length === 0 && <p className="text-sm text-muted-foreground">No enquiries yet.</p>}
        {list.map((e) => (
          <div key={e.id} className="glass rounded-2xl p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <p className="min-w-0 truncate text-sm font-semibold">{e.name} · <span className="font-normal text-muted-foreground">{e.email}</span></p>
              <a href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your MYRA enquiry")}`} className={`${btnGhost} px-4 py-2`}>Reply</a>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm">{e.message}</p>
            <p className="mt-1 text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
