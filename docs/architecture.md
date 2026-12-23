# Architecture

How Expenses Divider is built, run, and shipped.

---

## Stack

| Concern          | Choice                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------- |
| App              | SvelteKit 2, Svelte 5, TypeScript                                                        |
| UI               | Tailwind CSS 4, shadcn-svelte, Lucide                                                    |
| Database         | Supabase Postgres                                                                        |
| ORM / migrations | Drizzle schema and `drizzle-kit generate`; apply with `supabase db push`                 |
| Auth             | Supabase Auth: anonymous sessions (under the hood) and Google (when a login is required) |
| Email            | None. The app does not send mail.                                                        |
| i18n             | Paraglide (see [Languages](#languages))                                                  |
| Hosting          | Vercel (`@sveltejs/adapter-vercel`)                                                      |
| Repo             | GitHub                                                                                   |
| CI               | GitHub Actions: `ci` on PRs and `main`                                                   |
| Tests            | None for now                                                                             |

Local Supabase is optional. A hosted Supabase project is enough for development.

---

## Performance

Quality bar (fast, phones): [product-context.md](./product-context.md).

How:

- Server-rendered pages and form actions (no extra client fetch to load a group)
- Little JavaScript in the browser
- Settlement math on the server
- No large client libraries unless a feature needs them

---

## Request path

```
Browser  →  SvelteKit (Vercel)  →  Postgres (as that visitor’s Auth user)
                 │                         RLS applies
                 └── Supabase Auth (anonymous session, or Google)
```

SvelteKit is the public API. Pages load in server `load` functions. Writes go through form actions.

Inside the app:

```
routes (+page.server.ts)
  → http (FormData parsing, fail/redirect/cookies)
  → app (use cases)
  → domain (pure rules)  and  server/repos (Supabase queries)
  → Postgres (RLS)
```

- **http** (`src/lib/http`): parse form fields, map use-case errors to `fail` / `error` / redirects. No table access.
- **app** (`src/lib/app`): one function per user intention (open group, record expense, claim name, …). Orchestrates repos and domain. No FormData, no cookies.
- **domain** (`src/lib/domain`): settlement math, even split, name uniqueness, expense line sums. No I/O, no SvelteKit.
- **repos** (`src/lib/server/repos`): visitor-JWT Supabase queries and row mapping. No product rules.

Authorization for “may this session see this group” stays in **RLS**. Domain does not reimplement that.

Creating a group calls `insert_public_group`: several inserts in one transaction so the deferred creator FK can succeed. The function does not validate or transform data. Do not put application logic in Postgres functions; RLS helpers, GRANTs, and that insert wrapper stay in SQL. The RPC is wrapped by a repo; routes do not call it.

On first visit, the server signs the browser in **anonymously** (no UI). That session is a real `auth.users` row. `auth.uid()` is what RLS uses. Google later can be linked to the same user.

**Group data on the request path** uses the Supabase server client **with that user’s JWT** (the anon/authenticated key, never `service_role`). Postgres then applies RLS. Do not query as table owner: that role **bypasses** RLS.

The browser still should not query tables itself (performance: one round trip, little JS). The anon key will exist for Auth; **RLS is what stops that key from dumping the database.**

Never use the Supabase `service_role` key on the request path.

---

## Row Level Security

Every application table has RLS enabled. **Policies are real and enforced** for `anon` and `authenticated`. They are declared on the Drizzle tables (`pgPolicy`). Helpers and GRANTs stay in SQL. Request-path access must succeed or fail through those policies, not around them.

Who may do what is [domain.md](./domain.md). Policies implement that with `auth.uid()`, **grants**, and **identities**.

A policy that is true for every public group would leak every UUID. First open of `/g/[groupId]` records a **grant** for this user to this group. Policies key off grants and identities, not `access_mode = public`.

If SvelteKit used a table-owner connection, RLS would not run. That is why the request path uses the visitor’s JWT.

---

## Access (implementation)

Who may do what: [domain.md](./domain.md).

- Group URL: `/g/[groupId]`. UUID is a secret. No list of all groups.
- First visit: anonymous Auth (no UI). `auth.uid()` is the principal.
- First open of a public group: insert a **grant** `(auth.uid(), group_id)` if they do not already have one. Until they have an identity, the group load returns only claim-screen data (name and members).
- After they pick a name: `group_member_identities` (`auth.uid()` → member). The action also sets a readable per-group cookie so the browser can show who they act as without that id in page data. Writes and expense loads still use the identity row.
- Creating a group writes grant + identity for the creator member in the same request, and sets the same cookie, so the creator is not asked who they are.
- Creator admin in RLS: identity for the group’s **creator member**.
- Private groups: Google session; member email matches. Link the anonymous user when they sign in with Google.
- Public-group MVP: anonymous Auth (URL + anon key). Google provider later.

---

## Routes

| Path                    | Purpose                                                                    |
| ----------------------- | -------------------------------------------------------------------------- |
| `/`                     | Home: groups this browser already has, plus create. Later: Google landing. |
| `/new`                  | Create a public group                                                      |
| `/g/[groupId]`          | The group: expenses, copy link, settlement entry, add expense              |
| `/g/[groupId]/expense`  | Add expense                                                                |
| `/g/[groupId]/settle`   | Settlement suggestion                                                      |
| `/g/[groupId]/settings` | Creator: add members                                                       |

Settlement math is a pure TypeScript module in `src/lib/domain`, used on the server, not a SQL view.

---

## Languages

Which languages and default: [product-context.md](./product-context.md).

Use [Paraglide](https://inlang.com/m/gerre34r/library-inlang-paraglideJs). Persist a chosen locale in a cookie; otherwise use `Accept-Language` if it is `de` or `en`. Do not put `de` / `en` in the path (a shared `/g/[groupId]` must not force language).

---

## Environment

### App (server)

| Variable                   | When                                          |
| -------------------------- | --------------------------------------------- |
| `PUBLIC_SUPABASE_URL`      | Always. Auth + user-scoped data access (RLS). |
| `PUBLIC_SUPABASE_ANON_KEY` | Always. Never `service_role`.                 |

### Google (later)

| Variable                                | When                             |
| --------------------------------------- | -------------------------------- |
| Google provider in the Supabase project | Private groups / visible sign-in |

Vercel gets the public Supabase URL and anon key. It does not get a table-owner database URL.

---

## Deployment and migrations

GitHub is the source of truth. Vercel deploys from `main`.

Vercel does **not** run migrations at application startup.

Drizzle Kit **generates** SQL from `src/lib/server/db/schema.ts` using the snapshot and journal in `drizzle/meta/` (baseline tag matches `20261121120000_create_expenses_divider`). Kit uses the `supabase` filename prefix (`YYYYMMDDHHMMSS_name`). Applied migrations live in `supabase/migrations/` and are committed with the code that needs them. Do not keep a second copy of the SQL under `drizzle/`.

After merge:

1. Copy the newly generated `drizzle/*.sql` into `supabase/migrations/` (same timestamp filename), then delete the file from `drizzle/`.
2. Run `pnpm db:push` (`supabase db push --remote`) against the linked project.
3. Deploy or enable the code that depends on the new schema.

Prefer backwards-compatible migrations once real expense data exists (add before removing).

Vercel can attach a custom domain later without changing this architecture.
