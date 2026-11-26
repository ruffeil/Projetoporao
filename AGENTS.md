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
- All data access goes through async functions in `src/services/api.ts` (one per Django REST endpoint, guarded by `USE_MOCK_DATA`, offline check and `ConflictError` for 409) over the in-memory store in `src/services/store.ts`; screens call them through `run()` so errors reach users in plain words.
- Business settings (margins, alert thresholds) live in `src/services/config.ts`, never hard-coded in components.
- Each profile (pescador, atravessador, cliente) is its own route using `AppShell`; tabs are local state inside the route — keeps the native-app bottom-nav feel.
- Registration is a single Cadastros tab inside the pescador profile (fish species, people, boats); other profiles only consume what was registered. Editable lists live in the store (`especies`, `pessoas`, `barcos`) and `especie()` reads from there, so a new record shows up everywhere right away.
