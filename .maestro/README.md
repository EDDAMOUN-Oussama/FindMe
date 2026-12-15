# Test système Maestro

Le flux `home.yaml` lance FindMe et vérifie que l’écran d’accueil et la section des annonces récentes s’affichent.

La build iOS de développement nécessite Metro. Dans un premier terminal, démarrez l’application sur le simulateur et laissez cette commande active :

```bash
npm run ios -- --device=SIMULATOR_UDID
```

Dans un deuxième terminal, exécutez Maestro sur le même simulateur :

```bash
npm run test:system -- -e APP_ID=com.assabir.findme --device=SIMULATOR_UDID .maestro/home.yaml
```

Remplacez `SIMULATOR_UDID` par l’identifiant du simulateur cible si plusieurs sont démarrés. Si l’écran affiche « No script URL provided », Metro ne tourne pas : relancez la première commande et laissez-la ouverte. Le serveur Supabase configuré dans `.env.local` est utilisé pour charger le flux.
