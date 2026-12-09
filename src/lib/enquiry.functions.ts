import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const sendEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(255),
    message: z.string().trim().min(1).max(2000),
  }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("enquiries").insert(data);
    if (error) { console.error(error); return { ok: false as const }; }
    return { ok: true as const };
  });
