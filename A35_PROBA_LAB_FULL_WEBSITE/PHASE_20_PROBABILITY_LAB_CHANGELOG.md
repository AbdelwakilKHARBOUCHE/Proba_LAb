# Phase 20 — Probability Lab: 17 lois + moteur R

## Architecture
- React/Vite reste l'interface du site.
- `backend/api.R` expose le véritable moteur statistique R via Plumber (`/api/simulate`, `/api/console`).
- `public/app(3).R` reste le script Shiny original de référence et peut être lancé séparément dans RStudio.
- Les 17 distributions et les paramètres/théories sont alignés sur les blocs `lois_choix`, `ui` et `loi_obj` de `app(3).R`.

## Prérequis
- R installé
- Packages R : `plumber`, `jsonlite`, `shiny`

Dans R ou RStudio, installer une fois :
```r
install.packages(c("plumber", "jsonlite", "shiny"))
```

## Démarrer le moteur R relié au site
Ouvrir un terminal à la racine du projet :
```bash
Rscript -e "pr <- plumber::plumb('backend/api.R'); pr$run(host='0.0.0.0', port=8000)"
```
Vérifier dans le navigateur : `http://localhost:8000/api/health`

Le fichier `.env.example` indique l'adresse par défaut. Pour une autre machine/serveur, créer `.env` avec `VITE_R_API_URL=https://votre-api`.

## Démarrer le site
```bash
npm install
npm run dev
```

## Lancer l'application Shiny originale
Dans RStudio, ouvrir `public/app(3).R`, puis cliquer sur **Run App**.
Ou depuis la racine du projet :
```r
shiny::runApp("public")
```
`app(3).R` est préservé et téléchargeable depuis le site.

## Console R intégrée
La console React transmet les commandes autorisées au endpoint `/api/console`. Elle accepte les opérations statistiques d'usage pédagogique (génération aléatoire, `mean`, `var`, `sd`, `summary`, `quantile`, `table`, etc.). Ce n'est pas un terminal système ni une console R arbitraire : l'évaluation est limitée à une liste blanche de fonctions.

## Distributions couvertes
Discrètes : Binomiale, Poisson, Géométrique, Binomiale négative, Hypergéométrique.
Continues : Normale, Uniforme, Exponentielle, Gamma, Bêta, Khi-deux, Student, Fisher, Log-normale, Weibull, Cauchy, Logistique.

## Validation
Le build Vite doit être exécuté après installation des dépendances. Le moteur R doit être testé avec `GET /api/health`, puis une simulation de chaque distribution.

### Windows launch shortcut
Run `START_R_API.bat` from the project folder after installing `plumber` and `jsonlite`.
To run the original Shiny app, open `public/app(3).R` in RStudio and click **Run App**.
