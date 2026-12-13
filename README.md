# FindMe

## Démarrer

```bash
npm start
```

Scannez le QR code avec Expo Go pour ouvrir l’application.

## Navigation et composants

Les écrans Expo Router sont dans `src/app/` : connexion/inscription, les quatre onglets principaux, les détails d’annonce, les conversations et la modération. Les composants partagés (`AppButton`, `AppTextInput`, `CategoryChip`, `ListingCard`, etc.) sont dans `src/components/common/`, et les couleurs communes dans `src/constants/theme.js`.

Les écrans utilisent actuellement des données d’exemple ; l’authentification, les publications et les messages ne sont pas encore reliés à un service.
