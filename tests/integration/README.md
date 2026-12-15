# Tests d’intégration Supabase

Ces tests appellent le vrai projet Supabase indiqué dans `.env.test`. Ils lisent le flux public et vérifient qu’un client anonyme ne peut pas appeler le RPC `is_moderator`. Ils ne nécessitent pas de compte utilisateur et ne créent, ne modifient et ne suppriment aucune donnée.

1. Créez un projet Supabase réservé aux tests et appliquez-y le schéma et les migrations FindMe.
2. Copiez `.env.test.example` vers `.env.test` à la racine du dépôt et renseignez l’URL et la clé publique (publishable/anon).
3. Vérifiez que le projet de test est différent de celui utilisé par l’application.
4. Lancez `npm run test:integration`.

Le test échoue explicitement si la configuration est absente ou si la confirmation `CONFIRM_TEST_SUPABASE=YES` manque. N’utilisez jamais de clé `service_role` ou les identifiants d’un compte de production.
