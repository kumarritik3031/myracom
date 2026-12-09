import { createFileRoute, Link } from "@tanstack/react-router";
import { PRODUCTS, Section, btnGhost, meta } from "../components/site";

export const Route = createFileRoute("/download")({
  head: () => meta("Download", "Download Nova for Windows and Echo for Android."),
  component: () => (
    <Section eyebrow="Downloads" title="Get the apps" sub="Install the app, then activate it with your license key.">
      <div className="grid gap-6 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <div id={p.id} key={p.id} className="rounded-3xl border border-border bg-card p-8">
            <h3 className="text-2xl font-bold">{p.name} for {p.platform}</h3>
            <p className="mt-1 text-sm text-muted-foreground">Requires {p.req}</p>
            <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Buy a license on the pricing page.</li>
              <li>Download and install the app.</li>
              <li>Paste your key to activate.</li>
            </ol>
            <Link to="/pricing" className={`${btnGhost} mt-8`}>Get a license</Link>
          </div>
        ))}
      </div>
    </Section>
  ),
});
