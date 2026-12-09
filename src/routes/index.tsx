import { createFileRoute, Link } from "@tanstack/react-router";
import { Backdrop, Orb } from "../components/fx";
import { BRAND, FEATURES, FeatureCard, PRODUCTS, Section, btnGhost, btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/")({
  head: () => meta("AI assistants for your PC and phone", "Nova for Windows and MYRA for Android. Voice control, automation and smart answers. Pay once, lifetime updates."),
  component: Index,
});

const FAQ = [
  ["Which platforms are supported?", "Nova runs on Windows 10 and 11. MYRA runs on Android 8.0 and newer."],
  ["How do I pay?", "UPI, cards and netbanking through a secure checkout."],
  ["Where do I find my key after buying?", "It appears the moment payment succeeds, and it is also sent to your email."],
  ["What if my payment fails?", "No money is taken for failed payments. If you were charged, contact us and we'll sort it out."],
  ["Do I get updates?", "Yes — every future version is included with your one-time purchase."],
  ["How do referrals work?", "Share your link; when a friend buys, you both get a reward."],
];

function Index() {
  return (
    <>
      <section className="relative isolate overflow-hidden pb-10">
        <Backdrop />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 lg:grid-cols-2 lg:pt-24">
          <div>
            <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium"><span className="size-2 animate-pulse rounded-full bg-primary" />AI assistants for your PC and phone</p>
            <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
              Talk. <span className="text-gradient">It gets done.</span>
            </h1>
            <p className="mt-4 text-xl font-medium text-muted-foreground">Nova for Windows. <span className="text-foreground">{BRAND}</span> for Android.</p>
            <p className="mt-4 max-w-lg text-muted-foreground">Control your PC and phone with your voice, automate everyday tasks, and get smart answers instantly. Pay once — lifetime updates included.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs">
              {["Voice Control", "Smart Automation", "Lifetime License"].map((x) => <span key={x} className="rounded-full border border-border px-3 py-1">{x}</span>)}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {PRODUCTS.map((p) => (
                <div key={p.id} className="glass glow-border rounded-2xl p-5 transition hover:-translate-y-1">
                  <p className="text-xs text-muted-foreground">{p.platform} · {p.req}</p>
                  <p className="mt-1 font-semibold">{p.name}</p>
                  <p className="mt-2 text-3xl font-bold">₹{p.price}<span className="text-sm font-normal text-muted-foreground"> one-time</span></p>
                  <Link to="/pricing" className={`${btnPrimary} mt-4 w-full`}>Get it for {p.platform}</Link>
                </div>
              ))}
            </div>
            <div className="mt-8 flex gap-8">
              {[["2,987+", "licenses sold"], ["4.8★", "user rating"], ["24h", "support reply"]].map(([n, l]) => (
                <div key={l}><p className="text-2xl font-bold text-gradient">{n}</p><p className="text-xs text-muted-foreground">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-center gap-8">
            <div className="animate-float"><Orb /></div>
            <p className="glass rounded-2xl px-5 py-3 text-center italic shadow-glow">🎙️ “Open Chrome and search today's weather”</p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
        {[["Instant delivery", "Your key appears the moment payment succeeds"], ["Keys on your dashboard", "Find your keys and downloads any time"], ["Secure checkout", "UPI, cards and netbanking"], ["Lifetime updates", "Pay once, every future version included"]].map(([t, d]) => (
          <div key={t} className="glass rounded-2xl p-5"><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
        ))}
      </section>

      <div className="mt-16 overflow-hidden border-y border-border py-5">
        <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused] whitespace-nowrap text-sm text-muted-foreground">
          {[...Array(2)].flatMap((_, k) => ["“Open YouTube”", "“Call Mom”", "“Send WhatsApp to Rahul”", "“What's on my screen?”", "“Shut down in 10 minutes”", "“Play lo-fi music”", "“Search today's weather”", "“Open Downloads folder”"].map((c) => <span key={`${k}${c}`}>🎙️ {c}</span>))}
        </div>
      </div>

      <Section eyebrow="How it works" title="Up and running in 3 steps">
        <div className="grid gap-4 md:grid-cols-3">
          {[["01", "Buy a license", "Pay once with UPI, card or netbanking."], ["02", "Install the app", "Download for Windows or Android."], ["03", "Just talk", "Activate with your key and start speaking."]].map(([n, t, d]) => (
            <div key={n} className="glass rounded-2xl p-6"><p className="text-4xl font-bold text-gradient">{n}</p><p className="mt-4 font-semibold">{t}</p><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          ))}
        </div>
      </Section>

      <Section eyebrow={`Why ${BRAND}`} title="Built for getting things done" sub="A few highlights — see every feature of both apps on the features page.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[...FEATURES.slice(0, 4), ...FEATURES.slice(8)].map((f) => <FeatureCard key={f.t} {...f} />)}</div>
        <Link to="/features" className={`${btnGhost} mt-8`}>See all features</Link>
      </Section>

      <Section eyebrow="MYRA for Android" title="Your phone, voice-first" sub="Make calls, send WhatsApp messages, open apps and ask about what's on your screen — just by talking. Connect the AI models you like and style the orb your way.">
        <div className="flex gap-3">
          <Link to="/download" className={btnPrimary}>Get MYRA</Link>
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
        <div className="relative overflow-hidden rounded-3xl bg-gradient-brand p-12 text-center text-primary-foreground shadow-glow">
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
