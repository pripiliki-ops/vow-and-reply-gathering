import { createFileRoute } from "@tanstack/react-router";

import { rsvpSchema } from "@/lib/rsvp";

// Public by design: the invitation's guests are not signed in. Insert-only, validated,
// and it returns nothing about stored answers.
export const Route = createFileRoute("/api/public/rsvp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > 20_000) return Response.json({ ok: false }, { status: 413 });

        let body: unknown;
        try {
          body = JSON.parse(raw);
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        const parsed = rsvpSchema.safeParse(body);
        if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("confirmacoes").insert(parsed.data);
        if (error) {
          console.error("rsvp insert failed", error.message);
          return Response.json({ ok: false }, { status: 500 });
        }
        return Response.json({ ok: true });
      },
    },
  },
});
