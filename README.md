# FindMe

## Démarrer

```bash
npm start
```

Scannez le QR code avec Expo Go pour ouvrir l’application.

## Navigation et composants

Les écrans Expo Router sont dans `src/app/` : connexion/inscription, les quatre onglets principaux, les détails d’annonce, les conversations et la modération. Les composants partagés (`AppButton`, `AppTextInput`, `CategoryChip`, `ListingCard`, etc.) sont dans `src/components/common/`, et les couleurs communes dans `src/constants/theme.js`.

## Supabase

L’application utilise le projet Supabase FindMe pour l’authentification, les annonces, les conversations, les messages, les signalements et les photos. Le client et les requêtes sont centralisés dans `src/lib/` et `src/services/`.

Les variables locales sont lues depuis `.env.local` :

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Le fichier `.env.local` est ignoré par Git. Une clé publishable/anon est prévue pour l’application cliente ; ne mettez jamais une clé `service_role`, une clé secrète ou un mot de passe de base de données dans l’application.

Les migrations SQL fournies dans `supabase/migrations/` décrivent le schéma déjà créé dans le projet Supabase FindMe. Le projet distant ayant été initialisé avant l’ajout de ces fichiers, ne lancez pas `supabase db push` dessus avant d’avoir réconcilié son historique de migrations : les commandes de migration pourraient tenter de recréer les tables et politiques déjà présentes. Pour un nouvel environnement, appliquez les migrations à une base vide.

Les photos des annonces sont téléversées dans le bucket `listing-photos`. Les données restent protégées par les politiques RLS configurées dans Supabase. Pour les confirmations d’inscription, autorisez `findme://auth/callback` dans les URL de redirection Supabase Auth pour les builds installés. En développement avec Expo Go, autorisez aussi l’URL générée par Expo Linking (`exp://…/--/auth/callback`). Sur le Web, autorisez l’URL de votre domaine avec le chemin `/auth/callback`.

La consultation publique des annonces ne demande pas de compte. La publication, les annonces personnelles, les messages, le contact d’un annonceur et les signalements demandent une session utilisateur. Le propriétaire peut marquer son annonce comme restituée ; cela met `is_resolved` à `true` sans remplacer son statut initial (`Perdu` ou `Retrouvé`).

L’écran de modération (`/moderator`) est réservé aux comptes dont l’UUID est présent dans `public.moderators`. Pour promouvoir un compte existant, récupérez son UUID dans **Authentication → Users**, puis exécutez dans le SQL Editor :

```sql
insert into public.moderators (user_id)
values ('<UUID_DU_COMPTE>');
```

Cette opération doit être exécutée par un administrateur du projet. Les modérateurs peuvent traiter les signalements et retirer une annonce (suppression logique via `deleted_at`).

## Démarrer

```bash
npm install
npm start
```

Exécutez `npm run lint` pour vérifier le code. L’authentification par e-mail peut demander à l’utilisateur de confirmer son adresse avant la première connexion, selon le réglage de Supabase Auth.
