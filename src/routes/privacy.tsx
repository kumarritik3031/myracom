import { createFileRoute } from "@tanstack/react-router";
import { BRAND, Section, meta } from "../components/site";

export const Route = createFileRoute("/privacy")({
  head: () => meta("Privacy Policy", "Privacy Policy for ${BRAND}."),
  component: () => (
    <Section eyebrow="Legal" title="Privacy Policy" sub="Last updated: December 2026">
      <div className="glass max-w-3xl space-y-6 rounded-3xl p-8 text-sm leading-relaxed text-muted-foreground">
        {SECTIONS.map(([h, t]) => (<div key={h}><h3 className="text-base font-semibold text-foreground">{h}</h3><p className="mt-2">{t}</p></div>))}
      </div>
    </Section>
  ),
});

const SECTIONS = [
  ["What we collect", "Your name, email address and profile photo when you create an account or sign in with Google, and a record of the licenses you buy."],
  ["How we use it", "To give you access to your license keys and downloads, to process purchases and to reply when you contact support. We do not sell your data."],
  ["Payments", "Payments are handled by our payment partner. We never see or store your card or UPI details."],
  ["Your choices", "You can ask us to correct or delete your account data at any time by emailing mrhacker202601@gmail.com."],
  ["Contact", "Questions about this policy: mrhacker202601@gmail.com."],
];
