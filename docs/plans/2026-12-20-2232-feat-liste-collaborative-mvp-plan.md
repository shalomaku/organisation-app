---
title: Liste collaborative MVP - Plan
type: feat
date: 2026-12-20
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
deepened: 2026-12-20
---

# Liste collaborative MVP - Plan

## Goal Capsule

- **Objective:** un groupe d'amis prépare un événement à plusieurs depuis un simple lien. L'organisateur crée l'événement en une minute. Chaque invité tape son prénom, sans compte, puis voit et complète la même liste « qui apporte quoi », mise à jour en direct, sur mobile comme sur ordinateur.
- **Means:** SPA Vite/React branchée directement sur Supabase, avec la RLS comme seule frontière d'accès et une session anonyme par appareil (KTD1, KTD2).
- **Authority:** la maquette Design « Liste collaborative – maquettes MVP » (https://claude.ai/artifact/ASLd6eMcvtpcZoSoy9JWeg) fait foi pour l'apparence et les libellés. Ce plan fait foi pour le comportement et les données. En cas de désaccord entre les deux, les R-IDs l'emportent.
- **Execution profile:** une seule branche `feat/liste-collaborative`. Un petit commit par unité, voire plusieurs quand une unité se découpe naturellement. Le dépôt distant `origin` est configuré, mais ce run ne pousse pas et n'ouvre pas de PR sans demande explicite. Le scaffold existant est commité d'abord sur `main` comme commit initial.
- **Stop conditions:** arrêter et demander si une règle de sécurité (RLS, RPC) ne peut pas tenir R7–R10 telle que planifiée, ou si une maquette contredit un R-ID d'une façon que ce plan ne tranche pas.
- **Who finishes:** `ce-work` implémente et vérifie localement. L'utilisateur relit et décide du déploiement, qui est hors périmètre.

---

## Product Contract

### Summary

Brancher sur Supabase les 9 écrans du canvas : créer, rejoindre, liste avec ou sans catégories, ajout et détail d'un élément, chacun en version mobile et web. La liste se met à jour en direct entre les membres. L'accès repose uniquement sur le lien d'invitation et l'identité sur un prénom choisi. Toutes les pages portent une balise noindex.

### Problem Frame

Pour un week-end ou une fête, savoir qui apporte quoi se règle aujourd'hui par messages ou dans un tableur partagé. Les doublons et les oublis arrivent vite, et demander à chacun de créer un compte freine l'adoption. Les maquettes décrivent l'alternative : un lien unique, un prénom, une liste groupée par catégorie où chacun se positionne d'un geste, et une barre d'avancement qui montre ce qui reste à prendre. Le dépôt ne contient pour l'instant que le scaffold technique. Rien du produit n'existe encore.

### Requirements

**Créer un événement**
- R1. Un visiteur crée un événement avec : un nom, une date de début, une date de fin optionnelle (au plus tôt le jour du début), une teinte, un emoji et son prénom. Il arrive ensuite sur la liste de l'événement en tant que premier participant.
- R2. L'écran de création propose les catégories Nourriture, Boissons, Matériel, Jeux, Transport et Couchage. Aucune n'est sélectionnée au départ, et seules celles sélectionnées sont créées comme catégories de l'événement.
- R3. La couleur de l'événement se règle par la teinte seule. Saturation et luminosité sont fixes, pour que le texte blanc posé dessus reste lisible.
- R4. L'emoji se choisit parmi six suggestions (🏔️ 🏖️ ⛺ 🎂 ✈️ 🎉). Le bouton « … » ouvre un panneau de sélection d'emoji avec recherche, en bottom sheet sur mobile et en popover sur ordinateur. Les données de ce panneau sont servies depuis le site lui-même, sans CDN tiers.

**Rejoindre**
- R5. Ouvrir le lien d'un événement dont on n'est pas membre affiche l'écran « Rejoindre ». On y voit l'emoji, le nom, les dates, la couleur de l'événement, qui invite, les participants et le nombre d'éléments.
- R6. On rejoint en saisissant un prénom, qui doit être unique dans l'événement, ou en sélectionnant un nom déjà présent dans « Déjà dans le groupe ? » puis en confirmant « Continuer en tant que <nom> ». Un membre qui rouvre le lien arrive directement sur la liste.

**Accès et identité**
- R7. Toute personne ayant le lien peut rejoindre l'événement. Le lien contient un identifiant impossible à deviner. Un non-membre ne peut lire ni modifier aucune donnée de l'événement, à l'exception de l'aperçu de R5.
- R8. Choisir un nom existant donne l'identité de ce participant sur l'appareil courant, sans vérification, et les autres appareils de ce participant gardent leur accès.
- R9. Aucun compte n'est demandé. Chaque appareil obtient une session anonyme, réutilisée tant que le navigateur la conserve.
- R10. Tout membre peut ajouter, modifier ou supprimer un élément, ajouter une catégorie, et cocher ou décocher n'importe quel participant sur un élément.

**La liste**
- R11. La liste affiche l'en-tête (nom, dates, nombre de participants, avatars), la progression (« X sur Y éléments pris », « N à prendre ») et les vues Tout / Mes éléments / À prendre. On peut aussi filtrer par catégorie.
- R12. Dès qu'une catégorie existe, les éléments sont groupés par catégorie, et les éléments sans catégorie vont sous « Sans catégorie ». Sans aucune catégorie, la liste est à plat.
- R13. Chaque élément montre son titre, sa quantité, ses participants ou « Personne pour l'instant », et un bouton « Je participe » / « C'est moi » qui bascule ma participation d'un geste.
- R14. « Inviter » copie le lien de l'événement. Sur un appareil tactile qui le permet, il ouvre le partage natif.
- R15. Une modification faite par un membre apparaît chez les autres membres sans recharger la page.

**Ajouter et modifier un élément**
- R16. Ajouter un élément demande un titre. La catégorie, la quantité, la note et les participants sont optionnels.
- R17. Le détail d'un élément affiche qui l'a ajouté. Ses champs s'éditent directement avec enregistrement automatique et un indicateur « Enregistré ». On peut supprimer l'élément après confirmation.
- R18. Sur mobile, l'ajout et le détail s'ouvrent en bottom sheet. Sur ordinateur, ils s'affichent dans le panneau à droite de la liste.

**Transverse**
- R19. Toutes les pages portent `noindex, nofollow`.
- R20. La mise en page suit la maquette en mobile d'abord, avec les jetons du canvas : fond #F6F5F2, surface #FFFFFF, texte #1B1B1F, texte secondaire #5F5F6B, bordure #E6E4DF, accent #4338CA, les paires de couleurs des catégories, Inter pour le texte et Space Grotesk pour les titres. Elle passe à la mise en page web à partir de la largeur ordinateur.

### Key Decisions

- **Le lien est la seule clé d'accès.** Pas de code d'invitation ni de validation par l'organisateur. Governs R7. (session-settled: user-directed — chosen over une validation des nouveaux membres : un groupe d'amis partage déjà le lien en privé)
- **Revendiquer un nom existant sans vérification.** Cela permet de retrouver sa place sur un autre appareil, au prix d'une usurpation possible entre personnes qui ont le lien. Governs R6, R8. (session-settled: user-approved — chosen over un prénom figé par appareil : perdre sa session ne doit pas bloquer)
- **Catégories de départ proposées, aucune imposée.** Governs R2, R12. (session-settled: user-directed — chosen over la maquette qui en montre quatre cochées : on doit pouvoir créer un événement sans catégorie)
- **Un vrai sélecteur d'emoji, auto-hébergé.** Governs R4. (session-settled: user-directed — chosen over un champ texte qui ouvre le clavier : le web ne sait pas ouvrir l'onglet emoji du clavier, et un panneau donne la même expérience partout ; données servies par le site plutôt que par le CDN jsDelivr)
- **« Inviter » copie, partage natif sur mobile.** Governs R14. (session-settled: user-approved — chosen over la copie seule)

### Acceptance Examples

- AE1. **Covers R6.** **Given** l'événement a déjà une participante « Camille », **when** un nouvel appareil tente de rejoindre avec « camille », **then** il est refusé avec un message qui l'invite à choisir « Camille » dans « Déjà dans le groupe ? ».
- AE2. **Covers R7.** **Given** un utilisateur anonyme non membre qui connaît l'identifiant d'un élément, **when** il lit ou modifie cet élément via l'API, **then** il ne reçoit aucune ligne et sa modification n'a aucun effet.
- AE3. **Covers R8.** **Given** Léa est membre sur son téléphone, **when** elle choisit « Léa » depuis son ordinateur, **then** les deux appareils agissent comme Léa, et « C'est moi » apparaît sur ses éléments des deux côtés.
- AE4. **Covers R12.** **Given** un événement sans catégorie, **when** un membre ajoute une catégorie « Boissons », **then** la liste passe en vue groupée et les éléments existants vont sous « Sans catégorie ».
- AE5. **Covers R15.** **Given** Hugo et Sam ont la liste ouverte, **when** Sam supprime « Pain », **then** « Pain » disparaît chez Hugo sans rechargement, et la progression se recalcule.
- AE6. **Covers R17.** **Given** le détail d'un élément est ouvert, **when** on vide le titre, **then** rien n'est enregistré, le champ affiche une erreur et l'indicateur ne passe pas à « Enregistré ».

### Scope Boundaries

- Vrais comptes : liaison e-mail ou OAuth d'une session anonyme, connexion sur un autre appareil sans le lien.
- Modifier ou supprimer l'événement lui-même : nom, dates, couleur, emoji après création.
- Renommer, supprimer ou réordonner une catégorie, et renommer ou retirer un participant. Le modèle et la RLS permettent de renommer ou supprimer une catégorie, mais pas de la réordonner (aucune colonne d'ordre) ni de renommer un participant (aucune écriture directe sur `participants`). La maquette ne dessine aucun écran pour ça.
- Notifications, historique des modifications, annulation.
- Révoquer ou régénérer un lien d'invitation. Considéré, non construit : le lien est l'identifiant de l'événement, et un lien révocable devient utile seulement si un lien fuit hors du groupe.
- Limite du nombre de participants ou d'éléments. Considérée, non construite : la limite d'inscriptions anonymes de Supabase (30/h par IP) borne la création de sessions, pas les écritures d'une session. Les champs texte ont en revanche une longueur maximale en base (U2).
- Mise à jour optimiste de « Je participe ». Considérée, non construite : l'aller-retour réseau suffit pour un groupe d'amis, et elle compliquerait l'interaction avec le temps réel.

#### Deferred to Follow-Up Work

- Déploiement : hébergement, variables de production, en-tête `X-Robots-Tag` côté serveur en complément de la balise.
- Gestion des catégories (renommer, supprimer) une fois l'écran dessiné.

---

## Planning Contract

### Key Technical Decisions

- KTD1. **Tout passe par la RLS de Postgres, sans backend.** Les tables sont lues et écrites directement par le client via PostgREST. Les seules RPC `security definer` sont celles qui doivent franchir la frontière d'appartenance : créer un événement, lire l'aperçu, rejoindre, revendiquer un nom. Une cinquième fonction, `add_item`, est en `security invoker` : elle crée un élément et ses participants dans une seule transaction, sous la RLS de l'appelant. Raison : moins de code, et une seule frontière de sécurité à tester (R7, R10).
- KTD2. **Session anonyme créée dans `beforeLoad` de la route racine** (existant, `src/routes/__root.tsx`). Chaque appareil a son `auth.uid()`. L'appartenance relie un `auth.uid()` à un participant via `event_members`, plusieurs appareils pouvant pointer vers le même participant (R8, R9).
- KTD3. **L'URL de l'événement est `/e/<uuid de l'événement>`.** `gen_random_uuid()` produit un UUID v4 de 122 bits aléatoires, impossible à deviner. Aucun jeton séparé, puisque la révocation est hors périmètre (R7).
- KTD4. **Cohérence entre événements garantie par des clés étrangères composites.** `items`, `categories`, `participants` et `item_assignees` portent `event_id`, et les références incluent `(id, event_id)`. Un élément ne peut donc pas pointer vers la catégorie ou le participant d'un autre événement. La suppression d'une catégorie remet `category_id` à null via `ON DELETE SET NULL (category_id)` (Postgres 15+). Raison : la RLS n'a plus à vérifier la cohérence ligne à ligne.
- KTD5. **Fonctions d'aide RLS dans un schéma `private`**, `security definer` et `stable`. Elles renvoient les événements et le participant de l'utilisateur courant, et les policies les appellent via `(select …)`. Raison : éviter la récursion entre policies et mettre le résultat en cache une fois par requête, comme le recommande la doc Supabase sur les performances RLS.
- KTD6. **Une requête TanStack Query par événement** charge l'événement, les participants, les catégories, les éléments avec leurs participants, et mon participant. Les écrans dérivent tout le reste (groupes, filtres, progression) par des fonctions pures. Raison : une seule clé à invalider quand un changement arrive en direct.
- KTD7. **Temps réel par `postgres_changes`.** Un canal par événement, filtré sur `event_id`, sert les INSERT et UPDATE. Un changement déclenche l'invalidation de la requête de KTD6. Realtime n'applique pas la RLS aux DELETE et ne transmet que la clé primaire, donc les DELETE ne sont pas filtrables par événement. On écoute les DELETE sans filtre et on n'invalide que si l'identifiant reçu figure dans le cache de l'événement ouvert (R15) : `id` pour `items`, `categories` et `participants`, `item_id` pour `item_assignees`. Aucune table publiée n'a `event_id` dans sa clé primaire, pour que ces DELETE ne diffusent jamais l'identifiant d'un événement. On a écarté Realtime Broadcast, alimenté par des triggers avec des canaux privés autorisés : il passe mieux à l'échelle, mais demande des triggers et des policies sur `realtime.messages` en plus. À l'échelle d'un groupe d'amis, `postgres_changes` suffit, et la RLS existante protège les INSERT et UPDATE sans travail supplémentaire.
- KTD8. **Le panneau d'ajout ou de détail est piloté par un paramètre de recherche** (`?element=<id>` ou `?element=nouveau`), validé par Zod. Sur mobile, ce paramètre ouvre une bottom sheet (React Aria `Modal`). Sur ordinateur, il remplit le panneau latéral. La « largeur ordinateur » est un seul seuil, `lg` (1024 px) : en dessous, tablettes comprises, la mise en page mobile avec sheet s'applique. Raison : un seul état pour les deux mises en page, et le bouton retour du téléphone ferme la sheet (R18).
- KTD9. **Formulaires avec TanStack Form `createFormHook`**, champs React Aria liés par `useFieldContext`, validation par schémas Zod. L'enregistrement automatique du détail passe par les `listeners` de champ avec un délai, et non par une soumission (R17). L'éditeur est rendu avec `key` égal à l'identifiant de l'élément, pour qu'un formulaire ne serve qu'un élément : TanStack Form ne réapplique pas ses valeurs par défaut à un formulaire déjà touché, et annule les délais en attente au démontage. Une modification valide encore en attente est donc envoyée tout de suite à la fermeture de l'éditeur ou au changement d'élément. Le hook est créé avec le premier formulaire, dans U5, conformément à `CLAUDE.md`.
- KTD10. **Les données emoji sont copiées au build depuis le paquet npm `emojibase-data`**, avec `vite-plugin-static-copy`. Elles sont servies sous `/emojibase-data/fr/` et branchées via `emojibaseUrl` de Frimousse. On n'utilise pas `resolveEmojiData`, qui désactiverait le filtrage des emoji trop récents pour l'appareil (R4). (session-settled: user-approved — chosen over le CDN jsDelivr par défaut : garder les données chez nous)
- KTD11. **La balise noindex se met une seule fois dans `index.html`.** La SPA n'a qu'un document, donc toutes les routes la portent. Pas de `robots.txt` qui bloquerait l'exploration : un robot qui ne peut pas explorer une page ne voit pas son noindex (R19).
- KTD12. **Polices auto-hébergées via Fontsource et icônes Lucide**, conformément à la note « Stack front » du canvas. Les jetons de couleur de R20 sont déclarés dans le `@theme` Tailwind de `src/index.css`.
- KTD13. **La stack Supabase locale de ce projet utilise les ports 553xx**, car la stack de credit-advisor occupe déjà les ports par défaut (543xx). `.env.example` et `CLAUDE.md` suivent.

### High-Level Technical Design

Modèle de données. Toutes les tables ont la RLS activée, et toutes sauf `events` portent `event_id`.

```mermaid
erDiagram
  events ||--o{ participants : "a"
  events ||--o{ event_members : "a"
  events ||--o{ categories : "a"
  events ||--o{ items : "a"
  participants ||--o{ event_members : "incarné par"
  participants ||--o{ item_assignees : "participe"
  items ||--o{ item_assignees : "a"
  categories |o--o{ items : "classe"
  participants ||--o{ items : "ajouté par"
  events {
    uuid id PK
    text name
    date starts_on
    date ends_on "null, >= starts_on"
    smallint hue "0-359"
    text emoji
    uuid created_by "participant"
  }
  participants {
    uuid id PK
    uuid event_id FK
    text name "unique par événement, insensible à la casse"
    smallint color "index de palette"
  }
  event_members {
    uuid event_id FK
    uuid user_id "auth.uid(), unique avec event_id"
    uuid participant_id FK
  }
  categories {
    uuid id PK
    uuid event_id FK
    text name "unique par événement, insensible à la casse"
    smallint color "index de palette"
    text icon "clé d'icône, null = défaut"
  }
  items {
    uuid id PK
    uuid event_id FK
    uuid category_id "null, FK composite"
    text title
    text quantity "null"
    text note "null"
    uuid created_by FK
  }
  item_assignees {
    uuid item_id PK,FK
    uuid participant_id PK,FK
    uuid event_id
  }
```

Arrivée sur un lien. Le serveur gère l'appartenance ; le client choisit seulement l'écran à afficher.

```mermaid
flowchart TB
  A[Ouvre /e/id] --> B[Racine : session anonyme existante ou créée]
  B --> C{Membre de l'événement ?}
  C -->|oui| D[Liste]
  C -->|non| E[/e/id/rejoindre : RPC aperçu/]
  E --> F{Événement trouvé ?}
  F -->|non| G[Message : lien invalide]
  F -->|oui| H{Choix}
  H -->|nouveau prénom| I[RPC rejoindre]
  H -->|nom existant| J[RPC revendiquer]
  I -->|prénom déjà pris| E
  I --> D
  J --> D
```

Accès par table. La colonne RPC indique les écritures possibles uniquement via une fonction `security definer`.

| Table | Lecture | Écriture directe par un membre | Via RPC |
|---|---|---|---|
| `events` | membres | aucune | création |
| `participants` | membres | aucune | création, rejoindre |
| `event_members` | membres de l'événement | aucune | création, rejoindre, revendiquer |
| `categories` | membres | insert, update, delete | création (suggestions cochées) |
| `items` | membres | insert (avec `created_by` = mon participant), update, delete | `add_item` (invoker) |
| `item_assignees` | membres | insert, delete | — |

### Assumptions

- Le moteur Postgres local de Supabase est en version 17 (image `supabase/postgres:17.x` téléchargée pendant l'installation), ce qui permet `ON DELETE SET NULL (colonne)` (KTD4).
- `navigator.share` est considéré comme disponible sur mobile quand `navigator.canShare` l'accepte et que le pointeur est grossier (`pointer: coarse`). Ailleurs, on copie dans le presse-papiers.

### Risks & Dependencies

| Risque | Décision |
|---|---|
| Frimousse est en 0.x : son API peut changer d'une version mineure à l'autre | Version exacte figée dans `package.json`. Le panneau est isolé dans `EmojiPicker.tsx` (U6), donc une montée de version ne touche qu'un fichier. |
| Les DELETE Realtime arrivent sans filtre à tous les abonnés, avec leur clé primaire | Accepté : les clés primaires diffusées ne contiennent jamais `event_id`, aucune RPC n'accorde l'accès à partir d'un `participant_id` seul, et le contrôle de présence dans le cache (KTD7) évite les rechargements inutiles. À revoir avec Broadcast si le volume de suppressions devient visible. |
| La limite Supabase d'inscriptions anonymes (30 par heure et par IP) peut gêner un grand groupe réuni sur le même Wi-Fi | Accepté pour le MVP. Le réglage `rate_limit.anonymous_users` se relève dans la config si un test réel bute dessus. |
| Vider les données du navigateur fait perdre la session anonyme | Couvert par la revendication d'un nom existant (R8) : on rouvre le lien et on choisit son nom. |

### Sources & Research

- Doc Supabase, Realtime Postgres Changes : publication `supabase_realtime` obligatoire, RLS appliquée aux INSERT/UPDATE mais pas aux DELETE, `old` réduit à la clé primaire sur une table avec RLS (KTD7).
- Doc Supabase, RLS : fonctions `security definer` dans un schéma privé pour l'appartenance, appels enveloppés dans `select`, index sur les colonnes filtrées (KTD5).
- Doc Supabase, tests pgTAP avec `supabase test db`, en jouant les rôles `anon`/`authenticated` et le claim `request.jwt.claim.sub` (Verification Contract).
- Doc Supabase, connexion anonyme : `enable_anonymous_sign_ins`, utilisateur anonyme de rôle `authenticated`, claim `is_anonymous` (KTD2).
- Doc Frimousse : `emojibaseUrl` sert `${emojibaseUrl}/${locale}/data.json` et `messages.json`, mis en cache dans `localStorage` et revalidés par ETag (KTD10).
- Doc TanStack Router : plugin avant `react()`, `QueryClient` dans le contexte du routeur, `validateSearch` pour les paramètres de recherche (KTD8).
- Doc React Aria : `ColorSlider` avec `channel="hue"`, `ToggleButtonGroup` en sélection multiple, `Modal`/`ModalOverlay`/`Dialog`, `Popover` (U4–U9).

---

## Output Structure

```text
docs/plans/
supabase/
  config.jsonc                      (ports 553xx)
  migrations/<horodatage>_liste_collaborative.sql
  tests/
    access_rls_test.sql
    rpc_test.sql
src/
  index.css                         (@theme : jetons, polices)
  lib/
    supabase.ts                     (typé avec Database)
    database.types.ts               (généré)
  components/
    ui/                             (Button, TextField, Chip, Sheet, Avatar, DateField…)
    form.ts                         (createFormHook)
  features/
    events/
      api.ts                        (RPC + requête événement)
      realtime.ts
      domain.ts                     (groupes, filtres, progression, palettes)
      domain.test.ts
      schemas.ts                    (Zod)
      schemas.test.ts
      EmojiPicker.tsx
      CreateEventForm.tsx
      JoinForm.tsx
    items/
      api.ts
      ItemList.tsx
      ItemEditor.tsx                (ajout + détail, sheet ou panneau)
  routes/
    __root.tsx
    index.tsx                       (créer)
    e/$eventId/index.tsx            (liste)
    e/$eventId/rejoindre.tsx
```

---

## Implementation Units

| U-ID | Titre | Fichiers principaux | Dépend de |
|---|---|---|---|
| U1 | Commit initial et socle visuel | `index.html`, `src/index.css`, `supabase/config.jsonc`, `CLAUDE.md` | — |
| U2 | Schéma, RLS et RPC | `supabase/migrations/…`, `supabase/tests/*.sql` | U1 |
| U3 | Types, requête événement et logique pure | `src/lib/*`, `src/features/events/{api,domain,schemas}.ts` | U2 |
| U4 | Composants UI de base | `src/components/ui/*` | U1 |
| U5 | Écran Créer un événement | `src/routes/index.tsx`, `src/components/form.ts`, `CreateEventForm.tsx` | U3, U4 |
| U6 | Panneau emoji auto-hébergé | `EmojiPicker.tsx`, `vite.config.ts` | U5 |
| U7 | Écran Rejoindre et garde d'accès | `src/routes/e/$eventId/*`, `JoinForm.tsx` | U3, U4 |
| U8 | La liste (mobile et web) | `src/routes/e/$eventId/index.tsx`, `ItemList.tsx` | U7 |
| U9 | Ajouter et modifier un élément | `ItemEditor.tsx`, `src/features/items/api.ts` | U8 |
| U10 | Temps réel | `src/features/events/realtime.ts` | U8 |
| U11 | Inviter | `ItemList.tsx` (en-tête) | U8 |

### U1. Commit initial et socle visuel

- **Goal:** poser le scaffold existant comme commit initial, puis installer le socle partagé par tous les écrans : noindex, jetons, polices, icônes, ports Supabase.
- **Requirements:** R19, R20; KTD11, KTD12, KTD13.
- **Dependencies:** aucune.
- **Files:** `index.html`, `src/index.css`, `src/routes/__root.tsx`, `package.json`, `supabase/config.jsonc`, `.env.example`, `CLAUDE.md`, `README.md`.
- **Approach:**
  1. Commit initial du scaffold tel quel sur `main`, puis création de la branche `feat/liste-collaborative`.
  2. `<meta name="robots" content="noindex, nofollow">` et titre de l'app dans `index.html`.
  3. Jetons de couleur, paires de catégories et familles de polices dans le `@theme` de `src/index.css`. Ajout de Fontsource (Inter, Space Grotesk) et de `lucide-react`.
  4. Seuil unique `lg` (1024 px) pour la mise en page ordinateur (KTD8) : U5 à U9 n'en utilisent pas d'autre.
  5. Composant d'erreur de la route racine : si la session anonyme ne peut pas être créée (limite d'inscriptions, réseau), il affiche « Impossible de démarrer votre session pour l'instant » avec « Réessayer », sans détail technique.
  6. Ports 553xx dans `supabase/config.jsonc` et URL de l'API dans `.env.example`. Mise à jour des commandes et ports dans `CLAUDE.md`, et remplacement du README du template par l'installation locale.
- **Test expectation:** none -- configuration et styles. La vérification est un contrôle à l'exécution.
- **Verification:** `pnpm db:start` démarre sans conflit de ports à côté de la stack credit-advisor. Le HTML servi pour `/` et `/e/x` contient la balise robots. Les polices se chargent depuis l'origine du site.

### U2. Schéma, RLS et RPC

- **Goal:** créer en une migration tout le modèle de données, ses règles d'accès et les cinq RPC, avec des tests de base de données qui prouvent R7 à R10.
- **Requirements:** R1, R2, R5–R10, R12, R15; KTD1, KTD3, KTD4, KTD5, KTD7.
- **Dependencies:** U1.
- **Files:** `supabase/migrations/<horodatage>_liste_collaborative.sql`, `supabase/tests/access_rls_test.sql`, `supabase/tests/rpc_test.sql`.
- **Approach:**
  1. Tables, contraintes et index du diagramme ci-dessus. La clé primaire de `item_assignees` est `(item_id, participant_id)` : une table publiée pour Realtime doit avoir une identité de réplication pour accepter les DELETE. `event_members` référence `participants(id, event_id)` par clé étrangère composite (KTD4). Unicité du nom de participant par événement sur `lower(trim(name))`, Unicité du nom de catégorie par événement sur `lower(trim(name))`. `check` sur `ends_on >= starts_on`, `hue between 0 and 359`, et longueur maximale des champs texte : 80 caractères pour les noms d'événement, de participant et de catégorie et pour le titre d'élément, 40 pour la quantité, 500 pour la note.
  2. Schéma `private` avec les fonctions d'appartenance (KTD5). Policies par table selon le tableau d'accès, Dans la même migration, `revoke all` sur chaque table de `public` pour `anon` et `authenticated` (Supabase les accorde par défaut), puis `grant` des seuls droits du tableau d'accès à `authenticated`.
  3. RPC `create_event`, `get_event_invite`, `join_event` et `claim_participant`, en `security definer` avec `search_path = ''` et refus si `auth.uid()` est nul. `join_event` lève une erreur identifiable quand le prénom est pris (AE1). `claim_participant(p_event_id, p_participant_id)` refuse si le participant n'appartient pas à cet événement, et remplace l'appartenance de l'appareil courant à cet événement s'il en avait déjà une. Les couleurs de participant et de catégorie sont attribuées par index de palette, dans l'ordre d'arrivée. `add_item(p_event_id, titre, catégorie, quantité, note, participants)` en `security invoker` insère l'élément avec mon participant comme auteur, puis ses participants, dans une seule transaction.
  4. `items`, `item_assignees`, `categories` et `participants` ajoutés à la publication `supabase_realtime`.
- **Execution note:** écrire les tests pgTAP d'accès en même temps que les policies, table par table. Une policy sans test n'est pas terminée.
- **Patterns to follow:** exemples pgTAP de la doc Supabase (`set local role`, `request.jwt.claim.sub`, `throws_ok`, `results_eq`).
- **Test scenarios:**
  - `anon` ne peut ni lire ni écrire aucune table (`42501`).
  - Un utilisateur authentifié non membre lit zéro ligne de `events`, `items`, `participants`, `categories` et `item_assignees` d'un événement existant. Covers AE2.
  - Un non-membre qui tente un update ou un delete sur un élément n'affecte aucune ligne. Covers AE2.
  - Un membre lit, crée, modifie et supprime des éléments de son événement, et ne voit rien d'un autre événement dont il n'est pas membre.
  - Un membre ne peut pas créer d'élément dont `created_by` est le participant de quelqu'un d'autre.
  - Lier un élément à la catégorie ou au participant d'un autre événement échoue (clé étrangère composite).
  - Supprimer une catégorie remet à null la catégorie de ses éléments sans les supprimer.
  - `create_event` crée l'événement, le participant créateur, l'appartenance et exactement les catégories passées. Avec une liste vide, aucune catégorie n'est créée.
  - `create_event` refuse une date de fin antérieure au début, un nom vide et un nom de plus de 80 caractères.
  - Créer une catégorie « boissons » quand « Boissons » existe dans l'événement échoue sur l'unicité.
  - `add_item` crée l'élément et ses participants ; si un participant appartient à un autre événement, rien n'est créé.
  - `add_item` appelé par un non-membre ne crée rien.
  - `get_event_invite` renvoie l'aperçu à un non-membre, et rien pour un identifiant inconnu.
  - `join_event` avec « camille » quand « Camille » existe lève l'erreur de prénom pris. Covers AE1.
  - `claim_participant` donne à un second utilisateur l'identité d'un participant existant, et le premier garde son accès. Covers AE3.
  - `claim_participant` avec l'identifiant de l'événement X et un participant de l'événement Y échoue et ne crée aucune appartenance.
  - Retirer une participation (DELETE sur `item_assignees`) réussit alors que la table est publiée pour Realtime.
  - Un membre qui appelle `join_event` une seconde fois sur le même événement ne crée pas de doublon d'appartenance.
- **Verification:** `pnpm db:reset` applique la migration à vide, et `supabase test db` passe en entier.

### U3. Types, requête événement et logique pure

- **Goal:** donner au client un accès typé aux données d'un événement et toutes les dérivations d'affichage, testées sans réseau.
- **Requirements:** R11, R12, R13, R16; KTD6.
- **Dependencies:** U2.
- **Files:** `src/lib/database.types.ts`, `src/lib/supabase.ts`, `src/features/events/api.ts`, `src/features/events/domain.ts`, `src/features/events/domain.test.ts`, `src/features/events/schemas.ts`, `src/features/events/schemas.test.ts`.
- **Approach:**
  1. Générer les types (`pnpm db:types`) et typer le client Supabase.
  2. Dans `api.ts` : une fabrique de requête TanStack Query par événement (KTD6), plus des fonctions fines pour chaque RPC. Une erreur Supabase est levée telle quelle, sans valeur de repli.
  3. Dans `domain.ts` : groupement par catégorie avec « Sans catégorie » en dernier, liste à plat quand il n'y a aucune catégorie, filtres de vue et de catégorie, progression, palettes de couleurs et teinte vers couleur CSS.
  4. Dans `schemas.ts` : schémas Zod de création, de rejoindre, d'élément et de catégorie, partagés par les formulaires, avec les mêmes longueurs maximales que la base.
- **Execution note:** écrire `domain.ts` en commençant par les tests : ce sont des fonctions pures, et le comportement des écrans en dépend.
- **Test scenarios:**
  - Sans catégorie, le groupement renvoie une seule liste à plat. Covers AE4.
  - Avec une catégorie, les éléments non classés tombent sous « Sans catégorie », placé en dernier. Covers AE4.
  - La vue « Mes éléments » ne garde que les éléments où mon participant figure, et « À prendre » ceux sans participant.
  - Un filtre de catégorie combiné à la vue « À prendre » renvoie l'intersection, et des groupes vides ne sont pas rendus.
  - La progression compte un élément comme pris dès qu'il a au moins un participant, et donne 0 % sur une liste vide sans division par zéro.
  - Le schéma de création refuse un nom vide, une fin avant le début et une teinte hors de 0–359, et accepte l'absence de date de fin.
  - Le schéma d'élément refuse un titre vide ou composé d'espaces, ou de plus de 80 caractères. Covers AE6.
- **Verification:** `pnpm test:run` et `pnpm typecheck` passent. La requête événement renvoie les données d'un événement de test créé via la RPC.

### U4. Composants UI de base

- **Goal:** fournir les briques React Aria stylées aux jetons, réutilisées par au moins deux écrans chacune.
- **Requirements:** R18, R20.
- **Dependencies:** U1.
- **Files:** `src/components/ui/Button.tsx`, `src/components/ui/TextField.tsx`, `src/components/ui/Chip.tsx`, `src/components/ui/Sheet.tsx`, `src/components/ui/Avatar.tsx`, `src/components/ui/DateField.tsx`, `src/components/ui/Toast.tsx`.
- **Approach:**
  1. États stylés par les modificateurs du plugin (`pressed:`, `selected:`, `focus-visible:`, `invalid:`, `disabled:`), sans render props `className`.
  2. `Chip` sert les catégories et les participants, en `ToggleButton` dans un `ToggleButtonGroup`. `Sheet` est un `ModalOverlay` + `Modal` + `Dialog` ancré en bas, avec poignée.
  3. `DateField` s'appuie sur `DatePicker` avec `I18nProvider` en `fr-FR`. Les cibles tactiles font au moins 44 px, comme dans la maquette.
  4. Un seul mécanisme de message passager, basé sur le Toast de React Aria Components et annoncé aux lecteurs d'écran. U8, U9 et U11 l'utilisent pour « Lien copié », les échecs et l'élément supprimé par quelqu'un d'autre. Les boutons ont un état d'attente (désactivé, libellé d'attente) pendant un appel.
  5. Ne créer que les composants que U5–U9 utilisent à au moins deux endroits, conformément à la règle de `CLAUDE.md` sur les abstractions.
- **Test expectation:** none -- composants de présentation sans logique propre. Leur comportement (focus, sélection, fermeture de la sheet) est vérifié dans les écrans en U5–U9.
- **Verification:** les composants s'affichent dans les écrans de U5 avec les états de la maquette. La navigation au clavier et le focus visible fonctionnent sur chaque composant interactif.

### U5. Écran Créer un événement

- **Goal:** l'écran 1 de la maquette, du formulaire jusqu'à l'arrivée sur la liste.
- **Requirements:** R1, R2, R3, R4 (suggestions uniquement), R20; KTD9.
- **Dependencies:** U3, U4.
- **Files:** `src/routes/index.tsx`, `src/components/form.ts`, `src/features/events/CreateEventForm.tsx`.
- **Approach:**
  1. Créer `useAppForm` (KTD9) en liant les champs de U4.
  2. Utiliser un `ColorSlider` en `channel="hue"` avec saturation et luminosité fixes (R3), et un aperçu de couleur à côté. La valeur du curseur va de 0 à 360 inclus : elle est ramenée à `Math.round(hue) % 360` avant d'alimenter le champ, puisque 360° et 0° sont la même couleur. Les suggestions d'emoji et de catégories utilisent des `Chip` en sélection simple et en sélection multiple, rien de sélectionné au départ pour les catégories (R2).
  3. La soumission appelle la RPC de création, puis navigue vers `/e/<id>`. Le bouton « Créer l'événement » est désactivé pendant l'appel. En cas d'erreur, le formulaire affiche un message et garde sa saisie.
  4. Sur ordinateur, le formulaire est une carte centrée, comme dans la maquette web.
- **Test scenarios:**
  - Un formulaire valide sans catégorie crée un événement sans catégorie et arrive sur la liste à plat.
  - Cocher Boissons et Transport crée exactement ces deux catégories.
  - Soumettre sans nom affiche l'erreur sur le champ Nom, et aucun appel réseau ne part.
  - Une date de fin antérieure au début est refusée sur le champ Au.
  - Si la RPC échoue, le message d'erreur apparaît et les champs gardent leur valeur.
  - Un double clic sur « Créer l'événement » ne crée qu'un événement.
  - Pousser le curseur de teinte tout à droite crée l'événement avec la teinte 0.
- **Verification:** dans le navigateur, en mobile (390 px) puis en ordinateur (1440 px), on crée un événement de bout en bout et on arrive sur sa liste. Les schémas qui portent ces règles sont couverts par `schemas.test.ts` (U3).

### U6. Panneau emoji auto-hébergé

- **Goal:** le bouton « … » ouvre un vrai sélecteur d'emoji avec recherche, alimenté par des données servies par le site.
- **Requirements:** R4; KTD10.
- **Dependencies:** U5.
- **Files:** `src/features/events/EmojiPicker.tsx`, `vite.config.ts`, `package.json`, `src/features/events/CreateEventForm.tsx`.
- **Approach:**
  1. Ajouter `frimousse`, `emojibase-data` et `vite-plugin-static-copy`. Copier `emojibase-data/fr/data.json` et `messages.json` vers `/emojibase-data/fr/` en développement comme au build.
  2. Frimousse en `locale="fr"` avec `emojibaseUrl="/emojibase-data"`, stylé en Tailwind. Il s'affiche dans la `Sheet` de U4 en dessous de la largeur ordinateur, et dans un `Popover` React Aria au-dessus.
  3. L'emoji choisi devient la valeur du champ emoji et ferme le panneau. S'il ne fait pas partie des six suggestions, il s'affiche à la place du bouton « … », sélectionné.
- **Test scenarios:**
  - Ouvrir « … » puis chercher « gâteau » propose 🎂. Le choisir ferme le panneau et sélectionne 🎂.
  - Choisir un emoji hors suggestions l'affiche sélectionné, et la création enregistre cet emoji.
  - Toutes les requêtes de données emoji visent l'origine du site, jamais `cdn.jsdelivr.net`.
- **Verification:** dans le navigateur, l'onglet réseau ne montre aucun appel vers un CDN à l'ouverture du panneau, et `pnpm build` produit `dist/emojibase-data/fr/data.json`.

### U7. Écran Rejoindre et garde d'accès

- **Goal:** un lien ouvert par un non-membre mène à « Rejoindre », et par un membre directement à la liste.
- **Requirements:** R5, R6, R7, R8; KTD2, KTD3.
- **Dependencies:** U3, U4.
- **Files:** `src/routes/e/$eventId/index.tsx` (garde uniquement), `src/routes/e/$eventId/rejoindre.tsx`, `src/features/events/JoinForm.tsx`.
- **Approach:**
  1. Le `beforeLoad` de la liste vérifie l'appartenance de la session et redirige vers `rejoindre` si elle manque. `rejoindre` redirige vers la liste si la session est déjà membre.
  2. `rejoindre` charge l'aperçu par RPC, avec une carte neutre pendant le chargement. Un identifiant inconnu ou mal formé affiche « Ce lien ne correspond à aucun événement ». Une erreur réseau affiche un message avec « Réessayer ».
  3. Le formulaire prénom appelle `join_event`. L'erreur de prénom pris s'affiche sur le champ (AE1). Toucher une puce « Déjà dans le groupe ? » la sélectionne, puis le bouton « Continuer en tant que <nom> » appelle `claim_participant`. Les boutons sont désactivés pendant l'appel.
  4. La carte d'en-tête prend la couleur de l'événement (R3). Sur ordinateur, l'écran est une carte centrée.
- **Test scenarios:**
  - Un non-membre qui ouvre `/e/<id>` arrive sur `/e/<id>/rejoindre`. Un membre qui ouvre `/e/<id>/rejoindre` arrive sur la liste.
  - Rejoindre avec un prénom libre mène à la liste, et le nouveau participant apparaît dans l'en-tête.
  - Rejoindre avec « camille » quand « Camille » existe affiche l'erreur sur le champ et reste sur l'écran. Covers AE1.
  - Toucher « Léa » ne fait que la sélectionner. Confirmer « Continuer en tant que Léa » depuis un second navigateur mène à la liste en tant que Léa. Covers AE3.
  - `/e/<uuid inexistant>` et `/e/pas-un-uuid` affichent le message de lien invalide sans erreur technique.
- **Verification:** dans deux navigateurs, ou un navigateur et une fenêtre privée, les cinq scénarios se vérifient à la main. Les règles serveur correspondantes sont prouvées par `rpc_test.sql` (U2).

### U8. La liste (mobile et web)

- **Goal:** les écrans 3, 3b et « Web – La liste », alimentés par la requête événement, avec la participation en un geste.
- **Requirements:** R11, R12, R13, R18, R20; KTD6, KTD8.
- **Dependencies:** U7.
- **Files:** `src/routes/e/$eventId/index.tsx`, `src/features/items/ItemList.tsx`, `src/features/items/api.ts`.
- **Approach:**
  1. Composer l'écran à partir des fonctions de `domain.ts` (U3). L'en-tête affiche « Vous êtes <nom> ». Pendant le chargement, un squelette d'en-tête et de lignes s'affiche ; une requête en échec affiche un message avec « Réessayer », distinct de l'état vide. Les vues utilisent des `Tabs` sur mobile et une liste latérale sur ordinateur. Les filtres de catégorie utilisent des `Chip` défilants sur mobile et la barre latérale avec compteurs sur ordinateur.
  2. « Je participe » / « C'est moi » insère ou supprime la ligne `item_assignees` de mon participant. Le bouton est en attente pendant l'appel, la requête de l'événement est invalidée à la réussite, et un message passager s'affiche en cas d'échec. Le titre de l'élément est le seul lien qui ouvre le détail (zone cliquable étendue à la ligne) ; le bouton de participation est posé au-dessus, porte `aria-pressed` et le nom accessible « Je participe à <titre> ».
  3. Le bouton « + » de catégorie ouvre un champ en ligne (rangée des filtres sur mobile, barre latérale sur ordinateur), validé par le schéma Zod de catégorie, et crée la catégorie avec la couleur suivante de la palette. Un nom déjà pris affiche « Cette catégorie existe déjà » sur le champ.
  4. Cliquer sur un élément, ou sur « Ajouter », écrit le paramètre `element` dans l'URL (KTD8). Le rendu du panneau ou de la sheet appartient à U9.
  5. Les états vides suivent la maquette : « Rien ici pour l'instant. ».
- **Test scenarios:**
  - Un événement sans catégorie s'affiche à plat. Après ajout d'une catégorie, la liste passe en groupes avec « Sans catégorie ». Covers AE4.
  - « Je participe » ajoute mon avatar et bascule le bouton en « C'est moi », et la progression passe à X+1.
  - Si l'appel de participation échoue, le bouton garde son état et un message s'affiche.
  - Ajouter la catégorie « boissons » quand « Boissons » existe affiche l'erreur sur le champ.
  - Au clavier, Tab atteint le titre puis le bouton de participation de chaque ligne, séparément.
  - La vue « À prendre » combinée au filtre Boissons ne montre que les boissons sans participant.
  - À 1440 px, la barre latérale, la liste et le panneau sont côte à côte. À 390 px et à 800 px, l'écran mobile s'affiche avec le bouton flottant « Ajouter ».
- **Verification:** la logique de filtre et de groupement est couverte par `domain.test.ts` (U3). Les scénarios d'interaction se vérifient dans le navigateur aux deux largeurs.

### U9. Ajouter et modifier un élément

- **Goal:** les écrans 4 et 5 sur mobile, et le panneau droit de « Web – La liste », pour créer, éditer, assigner et supprimer un élément.
- **Requirements:** R16, R17, R18; KTD8, KTD9.
- **Dependencies:** U8.
- **Files:** `src/features/items/ItemEditor.tsx`, `src/features/items/api.ts`, `src/routes/e/$eventId/index.tsx`.
- **Approach:**
  1. Un seul éditeur sert à l'ajout (`element=nouveau`) et au détail (`element=<id>`). Il est rendu dans la `Sheet` en dessous de la largeur ordinateur et dans le panneau latéral au-dessus.
  2. Ajout : formulaire soumis par « Ajouter à la liste », qui appelle `add_item` (élément et participants en une transaction). Le bouton est désactivé pendant l'appel. En cas de succès, il ferme la sheet ou sélectionne le nouvel élément dans le panneau ; en cas d'échec, l'éditeur reste ouvert avec la saisie et un message d'erreur.
  3. Détail : chaque champ s'enregistre seul après un court délai. L'indicateur affiche « Enregistrement… », puis « Enregistré », ou « Échec de l'enregistrement » avec une action « Réessayer » ; en cas d'échec la valeur reste dans le champ. Une modification en attente part immédiatement à la fermeture ou au changement d'élément (KTD9). Un titre vide n'est jamais envoyé (AE6). Les puces participants s'enregistrent immédiatement. Quand la requête de l'événement se recharge (temps réel), un champ qui a le focus ou une modification non envoyée garde sa valeur locale ; les autres champs prennent la nouvelle valeur. À l'ouverture du panneau, le focus va sur son titre ; à sa fermeture, il revient à la ligne d'origine.
  4. Supprimer passe par un `AlertDialog` de confirmation, puis ferme l'éditeur.
  5. Si l'élément ouvert est supprimé par quelqu'un d'autre, l'éditeur se ferme et un message l'indique.
- **Test scenarios:**
  - Ajouter « Charbon », catégorie Matériel, quantité « 2 sacs », assigné à Hugo : il apparaît dans le groupe Matériel avec Hugo et « 2 sacs ».
  - Ajouter un élément sans participant le fait apparaître dans « À prendre ».
  - Si l'ajout échoue, l'éditeur reste ouvert avec la saisie, et aucun élément partiel n'apparaît.
  - Hugo tape dans la note pendant que Sam change la quantité du même élément : la note de Hugo n'est pas modifiée, et la quantité de Sam s'affiche.
  - Dans le détail, modifier la quantité puis attendre affiche « Enregistré », et la valeur persiste après rechargement.
  - Vider le titre affiche l'erreur et n'enregistre rien. Covers AE6.
  - Annuler la confirmation de suppression garde l'élément. La confirmer le retire de la liste et ferme l'éditeur.
  - Le bouton retour du téléphone, ou Échap, ferme la sheet sans perdre les modifications déjà enregistrées.
  - Modifier la quantité puis fermer aussitôt la sheet conserve la nouvelle valeur après rechargement.
  - Sur ordinateur, modifier A puis cliquer B laisse B intact et affiche les valeurs de B.
  - Si l'enregistrement échoue, la valeur reste dans le champ et « Réessayer » la renvoie.
- **Verification:** les scénarios se vérifient dans le navigateur aux deux largeurs. La validation du titre est couverte par `schemas.test.ts` (U3).

### U10. Temps réel

- **Goal:** les changements d'un membre apparaissent chez les autres sans recharger.
- **Requirements:** R15; KTD7.
- **Dependencies:** U8.
- **Files:** `src/features/events/realtime.ts`, `src/routes/e/$eventId/index.tsx`.
- **Approach:**
  1. Ouvrir un canal par événement tant que la liste est montée, et le fermer au démontage.
  2. Les INSERT et UPDATE filtrés sur `event_id` invalident la requête de l'événement. Les DELETE sans filtre ne l'invalident que si l'identifiant reçu est dans le cache de l'événement (KTD7).
  3. Une mutation locale déclenche aussi un événement en retour. L'invalidation qui en résulte n'écrase pas un champ en cours d'édition dans l'éditeur (U9).
- **Test scenarios:**
  - Sam ajoute un élément : il apparaît chez Hugo sans rechargement.
  - Sam supprime « Pain » : il disparaît chez Hugo et la progression se recalcule. Covers AE5.
  - Un membre rejoint : le compte de participants et les avatars se mettent à jour chez les autres.
  - Une suppression dans un autre événement ne provoque aucune nouvelle requête de l'événement ouvert.
- **Verification:** deux navigateurs sur la même liste, chaque scénario observé à la main, avec l'onglet réseau pour le dernier.

### U11. Inviter

- **Goal:** partager le lien de l'événement depuis la liste.
- **Requirements:** R14.
- **Dependencies:** U8.
- **Files:** `src/features/items/ItemList.tsx`.
- **Approach:**
  1. Le bouton « Inviter » (mobile) et « Copier le lien d'invitation » (web) construisent l'URL absolue `/e/<id>`.
  2. Sur un appareil tactile où `navigator.canShare` l'accepte, le partage natif s'ouvre. Sinon, le lien est copié et le bouton affiche brièvement « Lien copié ».
  3. Si l'utilisateur ferme la feuille de partage, rien ne se passe. Si la copie échoue, un message s'affiche.
- **Test scenarios:**
  - Sur ordinateur, cliquer copie l'URL exacte de l'événement et affiche « Lien copié ».
  - Sur mobile, toucher ouvre le partage natif avec cette URL.
  - Fermer le partage natif sans choisir n'affiche aucune erreur.
- **Verification:** vérification à la main sur ordinateur, et dans un navigateur mobile ou en émulation tactile.

---

## Verification Contract

| Porte | Commande | Prouve |
|---|---|---|
| Types | `pnpm typecheck` | Le code et les types générés de la base sont cohérents |
| Lint | `pnpm lint` | Règles oxlint du projet |
| Tests unitaires | `pnpm test:run` | Logique de domaine et schémas Zod (U3) |
| Tests base de données | `pnpm exec supabase test db` | RLS et RPC : R7–R10, AE1–AE3 (U2) |
| Migration à vide | `pnpm db:reset` | La migration s'applique sur une base vierge |
| Build | `pnpm build` | Build de production, données emoji copiées (U6) |
| Navigateur | `pnpm dev` + Chrome à 390 px et 1440 px, deux sessions | Scénarios d'interaction de U5–U11 et balise noindex sur chaque route |

Les tests unitaires ne prouvent pas le rendu des écrans. Les tests de base de données ne prouvent pas le temps réel. Ces deux trous sont couverts par la vérification navigateur à deux sessions.

---

## Definition of Done

- Les portes du Verification Contract passent toutes.
- Chaque unité respecte sa ligne Verification, et chaque AE a été observé au moins une fois, par un test ou dans le navigateur.
- Chaque écran du canvas a son équivalent fonctionnel aux deux largeurs, avec les libellés de la maquette.
- La balise `noindex, nofollow` est présente dans le HTML servi pour `/`, `/e/<id>` et `/e/<id>/rejoindre`.
- `CLAUDE.md` décrit les ports, les commandes de test de base de données et l'architecture effectivement livrée.
- L'historique est fait de petits commits, un par unité au minimum.
- Aucun code mort, essai abandonné ou commentaire de code ne reste dans le diff.
