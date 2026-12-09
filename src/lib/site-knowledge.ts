import { BRAND, FEATURES, PRODUCTS } from "../components/site";

export const FAQ = [
  ["Which platforms are supported?", "Nova runs on Windows 10 and 11. MYRA runs on Android 8.0 and newer."],
  ["How do I pay?", "UPI, cards and netbanking through a secure checkout."],
  ["Where do I find my key after buying?", "It appears the moment payment succeeds, and it is also sent to your email."],
  ["What if my payment fails?", "No money is taken for failed payments. If you were charged, contact us and we'll sort it out."],
  ["Do I get updates?", "Yes — every future version is included with your one-time purchase."],
  ["How do referrals work?", "Share your link; when a friend buys, you both get a reward."],
];

export const SUPPORT_EMAIL = "mrhacker202601@gmail.com";

export function siteKnowledge() {
  return [
    `Brand: ${BRAND}. AI voice assistants for PC and phone.`,
    "Products:",
    ...PRODUCTS.map((p) => `- ${p.name} for ${p.platform}: ₹${p.price} one-time, lifetime updates. Requires ${p.req}.`),
    "Features:",
    ...FEATURES.map((f) => `- ${f.t}: ${f.d}`),
    "FAQ:",
    ...FAQ.map(([q, a]) => `Q: ${q}\nA: ${a}`),
    "Current status: online checkout is not live yet; to buy, visitors contact the team and receive a license key in their Dashboard after paying.",
    "Pages: Home, Features, Pricing, Download (buyers sign in to download), Contact, Dashboard (license keys), Privacy, Terms.",
    `Support email: ${SUPPORT_EMAIL}.`,
  ].join("\n");
}
