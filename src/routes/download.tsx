import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS, Section, btnGhost, btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/download")({
  head: () => meta("Download", "Download Nova for Windows and MYRA for Android."),
  component: Download,
});

function Download() {
  const { data } = useQuery({
    queryKey: ["download-state"],
    queryFn: async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return { signedIn: false, owned: [] as string[], files: [] as { product_id: string; storage_path: string | null; external_url: string | null; version: string | null }[], admin: false };
      const uid = s.session.user.id;
      const [o, f, a] = await Promise.all([
        supabase.from("orders").select("product_id").eq("user_id", uid).eq("status", "paid"),
        supabase.from("app_files").select("product_id,storage_path,external_url,version"),
        supabase.rpc("has_role", { _user_id: uid, _role: "admin" }),
      ]);
      return { signedIn: true, owned: (o.data ?? []).map((x) => x.product_id), files: f.data ?? [], admin: !!a.data };
    },
  });
  const [err, setErr] = useState("");

  async function download(path: string) {
    setErr("");
    const { data: d, error } = await supabase.storage.from("app-files").createSignedUrl(path, 300, { download: true });
    if (error || !d) { setErr("Download failed. Please try again or contact support."); return; }
    window.location.href = d.signedUrl;
  }

  return (
    <Section eyebrow="Downloads" title="Get the apps" sub="Install the app, then activate it with your license key.">
      {err && <p className="mb-4 text-sm text-destructive">{err}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {PRODUCTS.map((p) => {
          const file = data?.files.find((f) => f.product_id === p.id);
          const canGet = data && (data.admin || data.owned.includes(p.id));
          return (
            <div id={p.id} key={p.id} className="glass glow-border rounded-3xl p-8 transition hover:-translate-y-1 hover:shadow-glow">
              <h3 className="text-2xl font-bold">{p.name} for {p.platform}</h3>
              <p className="mt-1 text-sm text-muted-foreground">Requires {p.req}{file?.version ? ` · Version ${file.version}` : ""}</p>
              <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Buy a license on the pricing page.</li>
                <li>Download and install the app.</li>
                <li>Paste your key to activate.</li>
              </ol>
              <div className="mt-8">
                {!data?.signedIn ? <Link to="/auth" className={btnGhost}>Sign in to download</Link>
                  : !canGet ? <Link to="/pricing" className={btnGhost}>Get a license</Link>
                  : file?.storage_path ? <button onClick={() => download(file.storage_path!)} className={btnPrimary}>Download {p.name}</button>
                  : file?.external_url ? <a href={file.external_url} target="_blank" rel="noreferrer" className={btnPrimary}>Download {p.name}</a>
                  : <p className="text-sm text-muted-foreground">The download will be available here soon.</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
