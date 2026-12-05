<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- `/` serves the user's invitation HTML verbatim from `src/lib/convite.html.txt` through the server handler in `src/routes/index.tsx`; never port it to React or let `src/styles.css` reach it. Why: the user requires the invitation to stay identical to the file they supplied.
- The invitation's form posts to `/api/public/rsvp`, which validates with `src/lib/rsvp.ts` and inserts with the server admin client; guests get no direct database access. Why: answers must be saved without exposing other guests' data.
- Panel access is the `admin` role in `user_roles`, granted by the `assign_owner_role` trigger on signup for the couple's e-mail; reads go through the browser client under row-level security. Why: one owner account, enforced by the database.
- Links to `/` from React pages use a plain `<a href>`. Why: `/` is a raw document, not a client route.
