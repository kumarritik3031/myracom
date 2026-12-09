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
