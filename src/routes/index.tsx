import { createFileRoute, Link } from "@tanstack/react-router";
import { BRAND, FEATURES, FeatureCard, PRODUCTS, Section, btnGhost, btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/")({
  head: () => meta("AI assistants for your PC and phone", "Nova for Windows and Echo for Android. Voice control, automation and smart answers. Pay once, lifetime updates."),
  component: Index,
});

const FAQ = [
  ["Which platforms are supported?", "Nova runs on Windows 10 and 11. Echo runs on Android 8.0 and newer."],
  ["How do I pay?", "UPI, cards and netbanking through a secure checkout."],
  ["Where do I find my key after buying?", "It appears the moment payment succeeds, and it is also sent to your email."],
  ["What if my payment fails?", "No money is taken for failed payments. If you were charged, contact us and we'll sort it out."],
  ["Do I get updates?", "Yes — every future version is included with your one-time purchase."],
  ["How do referrals work?", "Share your link; when a friend buys, you both get a reward."],
];

function Index() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-20 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">AI assistants for your PC and phone</p>
            <h1 className="mt-4 text-5xl font-bold leading-tight sm:text-6xl">
              <span className="text-gradient">{BRAND}</span>
            </h1>
            <p className="mt-3 text-2xl font-semibold">Nova for Windows. Echo for Android.</p>
            <p className="mt-4 max-w-lg text-muted-foreground">Control your PC and phone with your voice, automate everyday tasks, and get smart answers instantly. Pay once — lifetime updates included.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              {["Voice Control", "Smart Automation", "Lifetime License"].map((x) => <span key={x} className="rounded-full border border-border px-3 py-1">{x}</span>)}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PRODUCTS.map((p) => (
                <div key={p.id} className="rounded-2xl border border-border bg-card p-5">
                  <p className="text-xs text-muted-foreground">{p.platform} · {p.req}</p>
                  <p className="mt-1 font-semibold">{p.name}</p>
                  <p className="mt-2 text-3xl font-bold">₹{p.price}<span className="text-sm font-normal text-muted-foreground"> one-time</span></p>
                  <Link to="/pricing" className={`${btnPrimary} mt-4 w-full`}>Get it for {p.platform}</Link>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted-foreground"><b className="text-foreground">2,987+</b> licenses sold</p>
          </div>
          <div className="flex flex-col items-center gap-8">
            <div className="size-64 animate-orb rounded-full bg-gradient-brand shadow-glow sm:size-80" />
            <p className="rounded-2xl border border-border bg-card px-5 py-3 text-center italic">“Open Chrome and search today's weather”</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {[["Instant delivery", "Your key appears the moment payment succeeds"], ["Keys on your dashboard", "Find your keys and downloads any time"], ["Secure checkout", "UPI, cards and netbanking"], ["Lifetime updates", "Pay once, every future version included"]].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-border p-5"><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
        ))}
      </section>

      <Section eyebrow={`Why ${BRAND}`} title="Built for getting things done" sub="A few highlights — see every feature of both apps on the features page.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[...FEATURES.slice(0, 4), ...FEATURES.slice(8)].map((f) => <FeatureCard key={f.t} {...f} />)}</div>
        <Link to="/features" className={`${btnGhost} mt-8`}>See all features</Link>
      </Section>

      <Section eyebrow="Echo for Android" title="Your phone, voice-first" sub="Make calls, send WhatsApp messages, open apps and ask about what's on your screen — just by talking. Connect the AI models you like and style the orb your way.">
        <div className="flex gap-3">
          <Link to="/download" className={btnPrimary}>Get Echo</Link>
          <Link to="/pricing" className={btnGhost}>See pricing</Link>
        </div>
      </Section>

      <Section eyebrow="Frequently asked" title="Questions & Answers">
        <div className="grid gap-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-border bg-card p-5">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-3 text-sm text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="mx-auto mt-20 max-w-6xl px-5">
        <div className="rounded-3xl bg-gradient-brand p-10 text-center text-primary-foreground">
          <p className="text-sm font-semibold uppercase tracking-widest">Ready when you are</p>
          <h3 className="mt-2 text-3xl font-bold">Pick your platform.</h3>
          <p className="mt-2">Windows or Android — one license, lifetime access.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/pricing" className="rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground">View pricing</Link>
            <Link to="/download" className="rounded-full border border-primary-foreground/40 px-6 py-3 text-sm font-semibold">Go to downloads</Link>
          </div>
        </div>
      </section>
    </>
  );
}
