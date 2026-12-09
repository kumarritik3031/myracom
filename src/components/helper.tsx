import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useServerFn } from "@tanstack/react-start";
import { sendEnquiry } from "@/lib/enquiry.functions";

type Msg = { role: "user" | "assistant"; content: string };
const field = "w-full rounded-xl border border-border bg-background/60 px-3 py-2 text-sm outline-hidden focus:border-primary";

export function MyraHelper() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: "Hi! I'm the MYRA helper. Ask me anything about Nova or MYRA — prices, features, downloads." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"chat" | "form" | "sent">("chat");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, mode]);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setText(""); setBusy(true);
    try {
      const res = await fetch("/api/public/helper", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: history.slice(1) }) });
      if (!res.ok || !res.body) throw new Error();
      const reader = res.body.getReader(); const dec = new TextDecoder(); let out = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        out += dec.decode(value, { stream: true });
        setMsgs([...history, { role: "assistant", content: out }]);
      }
    } catch {
      setMsgs([...history, { role: "assistant", content: "Sorry, I couldn't answer right now. Tap **Message the team** and we'll reply by email." }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label={open ? "Close MYRA helper" : "Open MYRA helper"} className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-gradient-brand text-2xl text-primary-foreground shadow-glow transition hover:scale-105">
        {open ? "×" : "✦"}
      </button>
      {open && (
        <div role="dialog" aria-label="MYRA helper" className="glass fixed bottom-24 right-5 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-background/90 backdrop-blur-xl">
          <div className="border-b border-border px-5 py-4"><p className="font-semibold">MYRA helper</p><p className="text-xs text-muted-foreground">Answers from our site · AI can make mistakes</p></div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl bg-primary/15 px-4 py-2" : "mr-8 rounded-2xl bg-secondary px-4 py-2"}>
                {m.content ? <div className="prose prose-sm prose-invert max-w-none [&_p]:my-1"><ReactMarkdown>{m.content}</ReactMarkdown></div> : <span className="text-muted-foreground">Thinking…</span>}
              </div>
            ))}
            {mode === "form" && <EnquiryForm onSent={() => setMode("sent")} onCancel={() => setMode("chat")} />}
            {mode === "sent" && <p className="rounded-2xl bg-primary/15 px-4 py-2 text-primary">Thanks! Your message reached the team — we'll reply by email.</p>}
            <div ref={end} />
          </div>
          {mode === "chat" && <button onClick={() => setMode("form")} className="mx-4 mb-2 rounded-full border border-border py-1.5 text-xs hover:bg-secondary">Message the team</button>}
          <form onSubmit={ask} className="flex gap-2 border-t border-border p-3">
            <input aria-label="Your question" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question…" className={field} />
            <button disabled={busy || !text.trim()} className="shrink-0 rounded-full bg-gradient-brand px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">Send</button>
          </form>
        </div>
      )}
    </>
  );
}

function EnquiryForm({ onSent, onCancel }: { onSent: () => void; onCancel: () => void }) {
  const send = useServerFn(sendEnquiry);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { const r = await send({ data: { name, email, message } }); if (r.ok) onSent(); else setErr("Couldn't send. Please try again."); }
    catch { setErr("Please check your details and try again."); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl border border-border p-3">
      <p className="text-xs text-muted-foreground">Leave a message and the team will reply by email.</p>
      <input required aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
      <input required type="email" aria-label="Your email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
      <textarea required aria-label="Your message" placeholder="How can we help?" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="rounded-full bg-gradient-brand px-4 py-1.5 text-xs font-semibold text-primary-foreground">{busy ? "Sending…" : "Send to team"}</button>
        <button type="button" onClick={onCancel} className="rounded-full border border-border px-4 py-1.5 text-xs">Cancel</button>
      </div>
    </form>
  );
}
