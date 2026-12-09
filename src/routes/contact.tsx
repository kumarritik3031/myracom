import { createFileRoute } from "@tanstack/react-router";
import { Section, btnPrimary, meta } from "../components/site";

export const Route = createFileRoute("/contact")({
  head: () => meta("Contact", "Questions, payments or support — message us and get a real reply."),
  component: () => (
    <Section eyebrow="Contact" title="Talk to a real person" sub="Questions about buying, payments or setup? Email us and we'll reply quickly.">
      <a href="mailto:support@voxalabs.example" className={btnPrimary}>Email support</a>
    </Section>
  ),
});
