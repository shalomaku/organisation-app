# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

SPA Vite + React 19 + TypeScript, sans serveur applicatif : le navigateur parle directement à Supabase (Postgres, RLS, Realtime, Auth anonyme).

- Routage : TanStack Router, routes fichiers (`src/routes/`).
- Données serveur : TanStack Query.
- Formulaires : TanStack Form, validation par schéma Zod.
- UI : React Aria Components. Pas de shadcn ni d'autre kit de composants.
- Styles : Tailwind CSS v4 + plugin `tailwindcss-react-aria-components`.

## Commandes

pnpm, Node ≥ 26.

```bash
pnpm dev                 # Vite sur http://localhost:5173
pnpm build               # tsc -b puis vite build
pnpm typecheck           # tsc -b
pnpm lint                # oxlint (pas ESLint)
pnpm test                # vitest en watch
pnpm test:run            # vitest run
pnpm vitest run src/chemin/fichier.test.ts -t "nom du test"   # un seul test

pnpm db:start | db:stop | db:status   # stack Supabase locale (Docker)
pnpm db:migration <nom>               # nouvelle migration dans supabase/migrations/
pnpm db:reset                         # rejoue migrations + supabase/seed.sql
pnpm db:types                         # génère src/lib/database.types.ts depuis la base locale
pnpm exec supabase test db            # tests pgTAP de supabase/tests/ (RLS, RPC)
```

Première installation : `cp .env.example .env.local`, `pnpm db:start`, puis copier la clé publishable affichée par `pnpm db:status` dans `.env.local`. La stack locale écoute sur les ports 553xx (API sur 55321) pour cohabiter avec une autre stack Supabase sur les ports par défaut.

## Architecture

### Session anonyme

Chaque visiteur a une session Supabase. `beforeLoad` de la route racine (`src/routes/__root.tsx`) réutilise la session existante ou appelle `signInAnonymously()`, puis place `session` dans le contexte du routeur. Les routes enfants y accèdent via `context.session` : ne pas rappeler `getSession()` ou `signInAnonymously()` ailleurs.

Un utilisateur anonyme a le rôle Postgres `authenticated`, pas `anon`. Les politiques RLS ciblent donc `to authenticated` et s'appuient sur `auth.uid()`. Pour distinguer anonyme et compte permanent, utiliser le claim `(select (auth.jwt()->>'is_anonymous')::boolean)`.

### Routage et données

- `src/routeTree.gen.ts` est généré par le plugin Vite `tanstackRouter` : ne pas l'éditer. Il est versionné parce que `tsc -b` en a besoin avant que Vite tourne. Dans `vite.config.ts`, le plugin doit rester avant `react()`.
- Le `QueryClient` est injecté dans le contexte du routeur (`src/main.tsx`). Les loaders préchargent via `context.queryClient.ensureQueryData(...)`, et les composants lisent la même requête avec `useQuery`/`useSuspenseQuery`. `defaultPreloadStaleTime: 0` laisse TanStack Query seul maître du cache.
- `autoCodeSplitting` est actif : un fichier de route exporte seulement `Route`. La règle oxlint `only-export-components` est désactivée dans `src/routes/**` pour cette raison.

### Supabase

- Client unique : `src/lib/supabase.ts`. Il lève une erreur au chargement si `VITE_SUPABASE_URL` ou `VITE_SUPABASE_PUBLISHABLE_KEY` manquent.
- Après une migration, lancer `pnpm db:types` et typer le client avec `createClient<Database>`.
- La config locale est dans `supabase/config.jsonc` (et non `config.toml`). Elle active les connexions anonymes et pointe `site_url` vers `localhost:5173`.
- Le schéma évolue uniquement par migrations SQL dans `supabase/migrations/`. Chaque table exposée active la RLS dans la même migration.
- Realtime `postgres_changes` : la table doit être ajoutée à la publication (`alter publication supabase_realtime add table ...`) dans une migration. La RLS filtre aussi les événements reçus.

### UI et formulaires

- Composants : React Aria Components. Les états se stylent avec les modificateurs du plugin Tailwind (`selected:`, `focus-visible:`, `pressed:`, `disabled:`, `invalid:`…), plutôt qu'avec des render props `className={({ isSelected }) => ...}`.
- Formulaires : `useAppForm` (`src/components/form.ts`), issu de `createFormHook`. Les champs React Aria y sont liés via `useFieldContext`.
- Styles : thème Tailwind fermé dans `src/index.css`. Les échelles par défaut (espacements, couleurs, tailles de texte, rayons, ombres, largeurs) sont remises à `initial` : seules les valeurs déclarées génèrent une classe. Espacements sur une grille de 4 px, en pas entiers (`p-3`, `gap-2`, jamais `p-3.5`). Pas de valeur entre crochets : une valeur qui manque s'ajoute au thème (`--spacing-*`, `--container-*`, `--color-*`…) ou devient un `@utility` (`focus-ring`). Un état sélectionné ou focalisé épaissit la bordure avec `inset-ring`, sans changer le padding.
- Variantes de composants : `cva` (class-variance-authority). Classes reçues en prop : fusionnées avec `twMerge`.

### Imports

Toujours depuis la racine `src` avec `#/` (`import { supabase } from '#/lib/supabase'`), jamais en relatif. L'alias est dans `tsconfig.app.json` (`paths`) et Vite le lit via `resolve.tsconfigPaths`. La règle oxlint `no-restricted-imports` refuse `./` et `../`.
