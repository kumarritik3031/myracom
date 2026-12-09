import { createFileRoute, Link } from "@tanstack/react-router";
import { PRODUCTS, Section, btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/pricing")({
  head: () => meta("Pricing", "One-time price, lifetime updates. Nova ₹899, MYRA ₹999."),
  component: () => (
    <Section eyebrow="Pricing" title="Pay once. Use forever." sub="No subscriptions. Every future version included.">
      <div className="grid gap-6 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <div key={p.id} className="glass glow-border rounded-3xl p-8 transition hover:-translate-y-1 hover:shadow-glow">
            <p className="text-sm text-muted-foreground">{p.platform} · {p.req}</p>
            <h3 className="mt-1 text-2xl font-bold">{p.name}</h3>
            <p className="mt-4 text-5xl font-bold">₹{p.price}<span className="text-base font-normal text-muted-foreground"> one-time</span></p>
            <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
              {["Lifetime license", "All future updates", "Voice control & automation", "Real human support"].map((x) => <li key={x}>✓ {x}</li>)}
            </ul>
            <button disabled className={`${btnPrimary} mt-8 w-full opacity-60`}>Buy {p.name}</button>
            <p className="mt-2 text-center text-xs text-muted-foreground">Online payments are not set up yet — <Link to="/contact" className="underline">contact us</Link> to buy.</p>
          </div>
        ))}
      </div>
    </Section>
  ),
});
