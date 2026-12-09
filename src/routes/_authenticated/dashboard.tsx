import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS, btnGhost, btnPrimary, meta } from "../../components/site";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => meta("Dashboard", "Your license keys and downloads."),
  component: Dashboard,
});

function Dashboard() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").eq("status", "paid").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <section className="mx-auto max-w-4xl px-5 pt-20">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Your licenses</h1>
        <button onClick={signOut} className={btnGhost}>Sign out</button>
      </div>
      <div className="mt-8 space-y-4">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {!isLoading && orders.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">No licenses yet.</p>
            <Link to="/pricing" className={`${btnPrimary} mt-4`}>Buy a license</Link>
          </div>
        )}
        {orders.map((o) => {
          const p = PRODUCTS.find((x) => x.id === o.product_id);
          return (
            <div key={o.id} className="rounded-2xl border border-border bg-card p-6">
              <p className="text-sm text-muted-foreground">{p ? `${p.name} for ${p.platform}` : o.product_id}</p>
              <p className="mt-2 break-all font-mono text-lg text-primary">{o.license_key}</p>
              <Link to="/download" className="mt-3 inline-block text-sm text-muted-foreground hover:text-foreground">Go to downloads →</Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
