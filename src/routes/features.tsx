import { createFileRoute } from "@tanstack/react-router";
import { FEATURES, FeatureCard, Section, meta } from "../components/site";

export const Route = createFileRoute("/features")({
  head: () => meta("Features", "Every feature of Nova for Windows and MYRA for Android."),
  component: () => (
    <Section eyebrow="Features" title="Everything both apps can do" sub="Voice control, automation, screen reading and more — on your PC and your phone.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{FEATURES.map((f) => <FeatureCard key={f.t} {...f} />)}</div>
    </Section>
  ),
});
