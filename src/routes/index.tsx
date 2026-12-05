import { createFileRoute } from "@tanstack/react-router";

// "/" answers with the invitation document itself, outside the React shell, so the app's
// stylesheet and root layout can never change how it looks.
export const Route = createFileRoute("/")({
  server: {
    handlers: {
      GET: async () => {
        const { conviteHtml } = await import("@/lib/convite.server");
        return new Response(conviteHtml, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      },
    },
  },
});
