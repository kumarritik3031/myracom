import { useEffect, useRef, useState, type ReactNode } from "react";
export function Orb({ size = "size-72 sm:size-96" }: { size?: string }) {
  return (
    <div className={`relative ${size}`}>
      <div className="absolute inset-0 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,var(--primary),var(--primary-glow),var(--primary))] opacity-70 blur-2xl" />
      <div className="absolute inset-6 animate-orb rounded-full bg-gradient-brand shadow-glow" />
      <div className="absolute inset-16 rounded-full bg-background/70 backdrop-blur-xl" />
      <div className="absolute inset-0 flex items-center justify-center gap-1.5">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span key={i} className="h-14 w-1.5 animate-wave rounded-full bg-gradient-brand" style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
    </div>
  );
}

export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-40 left-1/4 size-[36rem] rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -top-20 right-0 size-[30rem] rounded-full bg-primary-glow/20 blur-3xl" />
    </div>
  );
}


function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return r;
}

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition duration-700 ease-out motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100 blur-0" : "translate-y-8 opacity-0 blur-sm motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:blur-0"}`}>
      {children}
    </div>
  );
}

export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      ref.current?.style.setProperty("transform", `translate(${e.clientX - r.left - 250}px, ${e.clientY - r.top - 250}px)`);
    };
    parent.addEventListener("pointermove", move);
    return () => parent.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none absolute left-0 top-0 -z-10 size-[500px] rounded-full bg-primary/15 blur-3xl transition-transform duration-300 ease-out" />;
}

export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) { setN(to); return; }
    let raf = 0; const start = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - start) / 1600); setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, reduced]);
  return <>{n.toLocaleString("en-IN")}{suffix}</>;
}

const COMMANDS: [string, string][] = [
  ["Open Chrome and search today's weather", "Opening Chrome… It's 28°C and sunny in your city."],
  ["Send WhatsApp to Rahul: running late", "Message sent to Rahul ✓"],
  ["What's on my screen?", "You're viewing a pricing page with two plans."],
  ["Call Mom", "Calling Mom…"],
];

export function LiveDemo() {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [reply, setReply] = useState(false);
  const cmd: [string, string] = COMMANDS[i % COMMANDS.length] ?? ["", ""];
  useEffect(() => {
    if (reduced) { setTyped(cmd[0]); setReply(true); return; }
    if (paused) return;
    if (typed.length < cmd[0].length) { const t = setTimeout(() => setTyped(cmd[0].slice(0, typed.length + 1)), 45); return () => clearTimeout(t); }
    if (!reply) { const t = setTimeout(() => setReply(true), 500); return () => clearTimeout(t); }
    const t = setTimeout(() => { setReply(false); setTyped(""); setI((x) => x + 1); }, 2600);
    return () => clearTimeout(t);
  }, [typed, reply, paused, reduced, cmd]);
  return (
    <div className="glass w-full max-w-sm rounded-2xl p-4 text-sm shadow-glow">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-2"><span className="size-2 animate-pulse rounded-full bg-destructive" />Listening</span>
        {!reduced && <button onClick={() => setPaused(!paused)} className="rounded px-2 py-0.5 hover:text-foreground" aria-label={paused ? "Play demo" : "Pause demo"}>{paused ? "▶ Play" : "❚❚ Pause"}</button>}
      </div>
      <p className="mt-3 min-h-10">🎙️ <span className="italic">“{typed}<span className="animate-pulse">|</span>”</span></p>
      <p className={`mt-2 min-h-10 rounded-xl bg-primary/10 px-3 py-2 text-primary transition duration-500 ${reply ? "opacity-100" : "opacity-0"}`}>✦ {cmd[1]}</p>
    </div>
  );
}
