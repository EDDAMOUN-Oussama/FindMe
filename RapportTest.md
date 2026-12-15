# Rapport complet des tests — FindMe

**Date :** 15 décembre 2026  
**Projet :** FindMe — application Expo / React Native avec Supabase  
**Statut global :** tests unitaires, tests d’intégration, test système et lint réussis.

## 1. Synthèse des résultats

| Type de vérification | Outil | Résultat |
|---|---|---|
| Tests unitaires | Jest, preset `jest-expo`, React Native Testing Library | Réussi : 3 suites, 7 tests |
| Tests d’intégration | Jest et client Supabase réel | Réussi : 1 suite, 2 tests sur `FindMe-test` |
| Test système iOS | Maestro 2.14.0, Xcode Simulator | Réussi : 2 assertions sur iPhone 17 Pro, iOS 26.5 |
| Analyse statique | `expo lint` | Réussi |
| Syntaxe du test d’intégration | `node --check` | Réussi |
| Vérification des espaces Git | `git diff --check` | Réussi |
| Vérification TypeScript | `npx tsc --noEmit` | Non applicable : projet JavaScript, sans `tsconfig.json` |

## 2. Environnement et configuration

- **Expo :** SDK 58 (`expo` `~58.1.3`), React Native `0.88.2`.
- **Unitaires et intégration :** Jest `30.5.2`, `jest-expo` et React Native Testing Library.
- **Système :** Maestro `2.14.0`, Xcode et simulateur iOS 26.5.
- **Identifiant de l’application :** `com.assabir.findme`, défini pour iOS et Android dans [app.json](./app.json).
- **Projet Supabase de test :** `FindMe-test`, région `eu-north-1`.
- Les migrations du schéma FindMe, du stockage de photos et du RPC de modération ont été appliquées au projet de test.
- La configuration locale `.env.test` est ignorée par Git. Aucune clé Supabase n’est enregistrée dans ce rapport.
- Aucun utilisateur ou aucune annonce de test n’a été créé dans Supabase.

## 3. Tests unitaires

**Commande :**

```bash
npm test
# ou
npm run test:unit
```

Les deux commandes lancent Jest dans `src/`. Dernière exécution : **3 suites réussies, 7 tests réussis, aucun échec**.

### Couverture

1. **Protection d’une action nécessitant une connexion** — [AuthGate-test.js](./src/components/common/__tests__/AuthGate-test.js)  
   Avec React Native Testing Library, vérifie le message de connexion, le bouton de connexion et le paramètre de retour vers l’annonce. Le routeur est simulé.

2. **Services d’annonces** — [listingService-test.js](./src/services/__tests__/listingService-test.js)  
   Vérifie les filtres du flux public, les champs autorisés lors d’une mise à jour, la restriction au propriétaire et la propagation des erreurs. Supabase est mocké.

3. **Service de modération** — [moderatorService-test.js](./src/services/__tests__/moderatorService-test.js)  
   Vérifie la réponse à un refus de rôle, l’appel du RPC de retrait et le rejet d’un statut de signalement invalide. Supabase est mocké.

**Limite :** les mocks valident la logique côté client, pas les règles RLS ni les données distantes.

## 4. Tests d’intégration Supabase

**Outils :** Jest, `@supabase/supabase-js`, `cross-fetch` et le projet Supabase réel `FindMe-test`.

**Commande :**

```bash
npm run test:integration
```

Le test [listings.integration.test.js](./tests/integration/listings.integration.test.js) utilise la configuration locale `.env.test` et le service réel `getListings`.

**Résultat : 1 suite et 2 tests réussis.**

- Le flux public est interrogé sur Supabase. Il renvoie actuellement une liste vide, car aucune annonce de test n’a été insérée.
- L’appel anonyme au RPC `is_moderator` est refusé avec le code attendu `42501`.
- Ces tests sont en lecture seule : ils ne créent, ne modifient et ne suppriment aucune donnée.

La suite demande `CONFIRM_TEST_SUPABASE=YES` et refuse un projet identique à l’URL Supabase déjà configurée pour l’application.

## 5. Test système iOS

**Outils :** Xcode, simulateur iOS, build de développement Expo et Maestro 2.14.0.  
**Scénario :** [home.yaml](./.maestro/home.yaml)

Le scénario lance FindMe et vérifie que **« Trouvez vos objets »** et **« Annonces récentes »** sont visibles.

**Résultat final : réussi — 2 assertions sur iPhone 17 Pro (iOS 26.5).**

La build de développement nécessite Metro. Procédure utilisée, dans deux terminaux :

```bash
# Terminal 1 : démarrer l’application et laisser Metro actif
npm run ios -- --device=1EBCFDC2-4B70-48FC-8924-9E8E329D9550

# Terminal 2 : exécuter Maestro sur le même simulateur
npm run test:system -- -e APP_ID=com.assabir.findme --device=1EBCFDC2-4B70-48FC-8924-9E8E329D9550 .maestro/home.yaml
```

Un premier lancement de Maestro a échoué avec **« No script URL provided »**, car Metro avait été arrêté. Après avoir redémarré Metro et laissé le premier terminal actif, les deux assertions ont réussi. Les captures et journaux de diagnostic Maestro sont enregistrés sous `~/.maestro/tests/` en cas d’échec.

**Limite :** c’est un test de fumée de l’écran d’accueil, pas un test complet des parcours. La vérification utilise la configuration Expo locale `.env.local` pour le chargement du flux ; elle ne réalise aucune action d’écriture.

## 6. Autres contrôles

| Commande / outil | Résultat |
|---|---|
| `npm run lint` (`expo lint`) | Réussi |
| `node --check tests/integration/listings.integration.test.js` | Réussi |
| `git diff --check` | Réussi, aucune erreur d’espacement |
| `npx expo config --type public` | Réussi, identifiants iOS/Android résolus |
| `npx expo install --check` | Réussi lors de la vérification précédente : dépendances Expo compatibles |
| `npx tsc --noEmit` | Non applicable : aucun `tsconfig.json`, code de l’application en JavaScript |

La compilation iOS a été réalisée avec `npx expo run:ios`; CocoaPods a été installé via Homebrew car il n’était pas présent. Les dossiers natifs générés par Expo ne sont pas suivis dans Git.

## 7. Limites et suites recommandées

La couverture actuelle ne vérifie pas encore :

- les permissions RLS avec des sessions visiteur, propriétaire, membre et modérateur ;
- l’inscription/connexion réelle avec un compte de test ;
- les parcours complets de publication avec photo, messagerie, signalement et modération ;
- les tests système Android ou les scénarios complets iOS.

Pour renforcer la validation avant publication :

1. Ajouter des données et comptes dédiés dans Supabase de test.
2. Étendre les tests d’intégration aux différents rôles et aux RPC protégés.
3. Ajouter des scénarios Maestro pour les parcours essentiels.
4. Lancer `npm run lint`, `npm run test:unit`, `npm run test:integration` et les tests système avant livraison.

## 8. Commandes à retenir

```bash
npm run test:unit
npm run test:integration
npm run lint
```

Pour les tests système, voir les instructions à deux terminaux dans [.maestro/README.md](./.maestro/README.md).
