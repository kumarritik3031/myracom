import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { siteKnowledge } from "@/lib/site-knowledge";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
});

const INSTRUCTIONS = `You are the MYRA helper on the MYRA website. Answer visitors' questions about the products using ONLY the site information below. Reply in the visitor's language (Hindi, Hinglish or English), briefly and friendly, with markdown when useful.
If the answer isn't in the information, or the visitor wants to buy, report a problem, or talk to a person, say you don't know for sure and invite them to tap "Message the team" below the chat so the owner can reply by email. Never invent prices, features, dates or policies.

SITE INFORMATION:
${siteKnowledge()}`;

export const Route = createFileRoute("/api/public/helper")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Bad request", { status: 400 });
        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: INSTRUCTIONS,
            input: parsed.data.messages.map((m) => ({ role: m.role, content: m.content })),
          });
          const enc = new TextEncoder();
          const body = new ReadableStream({
            async start(ctrl) {
              try {
                for await (const ev of stream) {
                  if (ev.type === "response.output_text.delta") ctrl.enqueue(enc.encode(ev.delta));
                }
              } catch (e) {
                console.error("helper stream", e instanceof GatewayError ? e.code : e);
                ctrl.enqueue(enc.encode("\n\nSorry, something went wrong. Please try again."));
              }
              ctrl.close();
            },
          });
          return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
        } catch (e) {
          console.error("helper", e instanceof GatewayError ? `${e.code} ${e.httpStatus}` : e);
          return new Response("The helper is unavailable right now.", { status: 503 });
        }
      },
    },
  },
});
