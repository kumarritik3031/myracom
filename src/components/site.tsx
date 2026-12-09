import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export const BRAND = "MYRA";
export const PRODUCTS = [
  { id: "nova-windows", name: "Nova", platform: "Windows", req: "Windows 10/11", price: 899 },
  { id: "echo-android", name: "MYRA", platform: "Android", req: "Android 8.0+", price: 999 },
] as const;

export function meta(title: string, description: string) {
  const t = `${title} — ${BRAND}`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

const nav = [
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
  { to: "/download", label: "Download" },
  { to: "/contact", label: "Contact" },
] as const;

function AccountLink() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn
    ? <Link to="/dashboard" className="ml-2 shrink-0 rounded-full bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground">Dashboard</Link>
    : <Link to="/auth" className="ml-2 shrink-0 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary">Sign in</Link>;
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="size-7 rounded-full bg-gradient-brand shadow-glow" />
          {BRAND}
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto text-sm">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="rounded-md px-3 py-2 text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
          <AccountLink />
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>© {BRAND}. AI assistants for your PC and phone.</p>
        <div className="flex flex-wrap gap-4">
          {nav.map((n) => <Link key={n.to} to={n.to} className="hover:text-foreground">{n.label}</Link>)}
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
        </div>
      </div>
    </footer>
  );
}

export function Section({ eyebrow, title, sub, children }: { eyebrow?: string; title: string; sub?: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-20">
      {eyebrow && <p className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>}
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 max-w-2xl text-muted-foreground">{sub}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

export const btn = "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition";
export const btnPrimary = `${btn} bg-gradient-brand text-primary-foreground shadow-glow hover:opacity-90`;
export const btnGhost = `${btn} border border-border hover:bg-secondary`;

export const FEATURES = [
  { t: "Voice Control", d: "Talk naturally to your PC or phone and get answers in real time.", tag: "NEW" },
  { t: "Calls by Voice", d: "Say who to call — MYRA dials for you.", tag: "NEW" },
  { t: "Task Automation", d: "Automate repetitive tasks and save hours of manual work." },
  { t: "Reads Your Screen", d: "Ask about anything that's on the screen right now." },
  { t: "App Launcher", d: "Open apps, websites and files with a single sentence." },
  { t: "WhatsApp Messages", d: "Dictate and send messages hands-free." },
  { t: "Bring Your AI", d: "Connect the AI models you like best." },
  { t: "Custom Orb", d: "Style the assistant orb in your own colors." },
  { t: "One-Time Payment", d: "Buy once, get lifetime updates — no subscription." },
  { t: "Real Support", d: "Message us and get a reply from a real person." },
];

export function FeatureCard({ t, d, tag }: { t: string; d: string; tag?: string }) {
  return (
    <div className="group glass rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-glow">
      {tag && <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs font-bold text-accent">{tag}</span>}
      <div className="mt-3 size-10 rounded-xl bg-gradient-brand opacity-80 transition group-hover:opacity-100" />
      <h3 className="mt-4 text-lg font-semibold">{t}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{d}</p>
    </div>
  );
}

export function Testimonials() {
  const [list, setList] = useState<{ id: string; name: string; role: string | null; quote: string; rating: number }[]>([]);
  useEffect(() => {
    supabase.from("testimonials").select("id,name,role,quote,rating").eq("published", true).order("created_at", { ascending: false }).limit(6).then(({ data }) => setList(data ?? []));
  }, []);
  if (list.length === 0) return null;
  return (
    <Section eyebrow="Reviews" title="What our users say">
      <div className="grid gap-4 md:grid-cols-3">
        {list.map((t) => (
          <figure key={t.id} className="glass rounded-2xl p-6">
            <p className="text-accent" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}</p>
            <blockquote className="mt-3 text-sm">“{t.quote}”</blockquote>
            <figcaption className="mt-4 text-sm font-semibold">{t.name}{t.role && <span className="font-normal text-muted-foreground"> · {t.role}</span>}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
