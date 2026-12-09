import { createFileRoute } from "@tanstack/react-router";
import { BRAND, Section, meta } from "../components/site";

export const Route = createFileRoute("/terms")({
  head: () => meta("Terms of Service", "Terms of Service for ${BRAND}."),
  component: () => (
    <Section eyebrow="Legal" title="Terms of Service" sub="Last updated: December 2026">
      <div className="glass max-w-3xl space-y-6 rounded-3xl p-8 text-sm leading-relaxed text-muted-foreground">
        {SECTIONS.map(([h, t]) => (<div key={h}><h3 className="text-base font-semibold text-foreground">{h}</h3><p className="mt-2">{t}</p></div>))}
      </div>
    </Section>
  ),
});

const SECTIONS = [
  ["License", "Each license key is for one person and the app it was bought for. Sharing or reselling keys is not allowed."],
  ["One-time payment", "You pay once and get lifetime updates for the app you bought. There is no subscription."],
  ["Refunds", "If the app doesn't work on your device, contact us within 7 days of purchase and we'll help or review a refund."],
  ["Acceptable use", "Don't use the apps for anything illegal or to harm others. We may disable keys that are misused."],
  ["Contact", "Questions about these terms: mrhacker202601@gmail.com."],
];
