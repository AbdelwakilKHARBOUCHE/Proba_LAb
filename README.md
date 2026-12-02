# A35 PROBA LAB — Light Edition

**R & RStudio · Interactive Learning Experience**

Version finale orientée mode clair, avec une identité A35 Orange & Gold et une interface responsive.

## Lancer le projet

Prérequis : Node.js 18+ et npm.

```bash
npm install
npm run dev
```

Pour générer la version de production :

```bash
npm run build
npm run preview
```


## Déploiement hybride Vercel + API R distante

Le frontend React/Vite est hébergé sur Vercel. Le moteur R Plumber est un service séparé : Vercel ne lance pas R et ne doit jamais appeler `localhost` en production.

### 1. Déployer le backend R

- Déployer ce dépôt sur Render en utilisant le fichier `render.yaml` (ou créer un Web Service avec Dockerfile).
- Le service utilise `backend/start-api.R`, écoute sur `0.0.0.0` et respecte la variable `PORT` fournie par l’hébergeur.
- Vérifier `https://VOTRE-SERVICE.onrender.com/api/health` : la réponse doit contenir `status: success`.

### 2. Configurer Vercel

Dans **Project → Settings → Environment Variables**, ajouter :

```env
VITE_R_API_URL=https://VOTRE-SERVICE.onrender.com
```

Ajouter la variable pour Production (et Preview si nécessaire), puis redéployer le frontend. Ne pas ajouter `/api` à la fin de l’URL.

### 3. Développement local

- Terminal 1 : `npm install` puis `npm run dev`.
- Terminal 2 : installer une fois les paquets R `plumber` et `jsonlite`, puis lancer `Rscript backend/start-api.R` depuis la racine du projet (ou `START_R_API.bat` sous Windows).
- En développement, si `VITE_R_API_URL` est vide, le frontend utilise `http://localhost:8000`. En production, il ne fait **aucun** fallback vers localhost.

Si l’API distante n’est pas encore configurée, les modules pédagogiques, ressources, fichiers PDF et scripts R restent accessibles. Seules l’exécution du code dans la console web et les simulations du laboratoire qui requièrent le moteur R affichent un message de configuration au lieu de provoquer un appel à localhost. Les simulations autonomes Monte-Carlo/cas pratiques qui sont déjà calculées dans le navigateur restent inchangées.

## Contenu

- Vue générale et parcours pédagogique
- Installation de R et RStudio
- Apprendre R et exemples de syntaxe
- Probability Lab : lois normale, uniforme, Bernoulli, binomiale, Poisson et exponentielle
- Simulations, statistiques empiriques et code R reproductible
- Laboratoire Monte-Carlo : comparaison de cinq estimateurs
- Présentation et ressources

## Note technique

Les simulations interactives du Probability Lab et du Monte-Carlo Lab s'exécutent dans le navigateur. Les scripts R fournis sont destinés à être exécutés séparément dans R/RStudio. L'API R optionnelle du dossier `backend/` n'est pas connectée automatiquement à l'interface.

## Phase 02 — Présentation interactive

The Présentation interactive section now contains six guided chapters with objectives, explanations, R code examples, key takeaways, chapter navigation, and completion progress. Copy the examples into RStudio Desktop to execute them; the web presentation itself does not execute R code.

See `PHASE_02_CHANGELOG.md` for the phase details.

## Phase 03 — Installation R / RStudio

The Installation module now contains official download links, OS-specific setup guidance (Windows, macOS and Linux), an interactive checklist, a guide to the four main RStudio panes, troubleshooting tips, and a downloadable verification script at `public/verification_installation.R`.

## Phase 04 — Apprendre R
La section Apprendre R propose six leçons guidées, des exemples à copier dans RStudio, un quiz corrigé et un script complet téléchargeable (`public/apprendre_R_fondamentaux.R`). La progression est suivie dans l'interface pendant la session. Le code R s'exécute dans RStudio Desktop, pas dans le navigateur.

## Phase 05 — Probability Lab

The Probability Lab supports six distributions (normal, uniform, Bernoulli, binomial, Poisson, exponential), browser-based sampling, empirical/theoretical moment comparison, and an interval probability calculator. The downloadable `probability_lab_simulations.R` script reproduces the exercises with base R in RStudio. Browser simulations are not a live R backend.

## Phase 06 — Travaux pratiques (TP)

Le module TP propose trois activités guidées : statistiques descriptives et simulation, comparaison théorie/expérience pour la loi binomiale, puis théorème central limite et approximation de Moivre–Laplace avec correction de continuité. Les scripts sont disponibles individuellement dans `public/TP01_A35_PROBA_LAB.R`, `public/TP02_A35_PROBA_LAB.R`, `public/TP03_A35_PROBA_LAB.R` et réunis dans `public/TP_A35_PROBA_LAB_COMPLET.R`.

Les scripts doivent être exécutés dans RStudio Desktop. Les réponses d'auto-évaluation sont comparées à des éléments attendus ; elles ne sont pas notées automatiquement par un correcteur sémantique.

## Phase 07 — Monte-Carlo Lab

Le Monte-Carlo Lab compare cinq estimateurs pour l'intégrale de `cos(x^3) * exp(-x)` sur [0,1] : uniforme, exponentiel, variables antithétiques, variable de contrôle et importance sampling. L'interface permet de choisir la taille d'échantillon et le nombre de répétitions, puis d'étudier moyenne, biais empirique, variance, RMSE et convergence. Le script autonome se trouve dans `public/monte_carlo_extensions.R` et `backend/R/monte_carlo_extensions.R`; exécute-le dans RStudio Desktop. Le moteur R n'est pas connecté en direct à la simulation du navigateur.

## Phase 08 — Ressources

La bibliothèque de ressources est désormais interactive : recherche plein texte, filtres par catégorie, favoris locaux à la session, niveau conseillé, type de ressource, mots-clés et ouverture des références dans un nouvel onglet. Les liens couvrent R/CRAN, RStudio/Posit, les manuels R, les fonctions de distributions, les ouvrages d’apprentissage, les cheatsheets, la visualisation et les méthodes de Monte-Carlo.

Les favoris sont conservés dans l’état de la page pendant la session ; ils ne sont pas synchronisés avec un compte ou une base de données. Les ressources externes nécessitent une connexion Internet.

## Phase 09 — QR-code & partage

Le module QR-code permet de coller l’URL publique du site, de générer un QR-code PNG haute résolution, puis de télécharger l’image ou de copier le lien. La génération utilise la bibliothèque `qrcode` côté navigateur, sans API externe. Une URL locale (`localhost`) est refusée pour éviter de distribuer un code inaccessible aux étudiants. Le QR-code encode l’URL fournie mais ne vérifie pas la disponibilité du site : testez toujours le lien sur un autre appareil avant diffusion.

Voir `PHASE_09_CHANGELOG.md`.

## Phase 10 — Quiz & évaluation

Un quiz général de 10 questions à choix unique couvre les fondamentaux R/RStudio, les lois de probabilité, les statistiques, les simulations et Monte-Carlo. Après avoir répondu aux dix questions, l’étudiant valide ses réponses et obtient un score sur 10 accompagné d’explications. Le quiz fonctionne côté navigateur ; aucune réponse n’est envoyée à un serveur et la progression n’est pas sauvegardée entre les sessions.

Voir `PHASE_10_CHANGELOG.md`.


## Phase 11 — Educational design refresh
The interface now uses a light academic palette optimized for classroom projection: navy and scientific blue for structure, green for successful learning states, and restrained orange highlights. See `PHASE_11_EDUCATIONAL_DESIGN_CHANGELOG.md`.


## Phase 12 — Nordic Minimalist
The interface uses Ice Grey `#F4F6F9`, White `#FFFFFF`, Cobalt Blue `#2563EB`, Soft Indigo `#6366F1`, Ink `#0F172A`, and Cool Grey `#475569`. See `PHASE_12_NORDIC_MINIMALIST_CHANGELOG.md`.


## Phase 13 — Presenter mode
Dashboard auto-graphs and projector mode: hide navigation, enlarge text and expand the app. User slide deck can be integrated when supplied. See `PHASE_13_PRESENTATION_MODE_CHANGELOG.md`.

## Phase 14 — Guided classroom presentation
Le parcours de navigation suit maintenant l'ordre de présentation demandé : Introduction → QR-code → Installation → Bases de R → Probability Lab → Monte-Carlo → TP → Quiz → Ressources. En mode présentation, les flèches gauche/droite permettent de naviguer entre les modules et un contrôleur inférieur affiche l'étape courante. Les scripts R sources fournis par le groupe sont disponibles dans `public/app_probability_lab_source.R` et `public/monte_carlo_extensions_source.R`. Le cours détaillé des bases de R reste à élaborer avec le binôme.

Voir `PHASE_14_GUIDED_PRESENTATION_CHANGELOG.md`.


## Phase 19 — Presenter Experience

See `PHASE_19_PRESENTER_EXPERIENCE_CHANGELOG.md` for speaker notes, dual-display presentation, animated timeline, references, interactive R demonstration, and navigation/progress improvements.


## Phase 20 — Probability Lab (17 distributions)

See `PHASE_20_PROBABILITY_LAB_CHANGELOG.md` for the R backend, console setup, Shiny launch, and distribution coverage.

Pour lancer le moteur R sous Windows : exécuter `START_R_API.bat` après avoir installé `plumber` et `jsonlite`.


## Phase 21 — Readability and Formula 1 case study
See `PHASE_21_READABILITY_AND_F1_MONTE_CARLO_CHANGELOG.md`. The Monte-Carlo Lab now includes an explicitly hypothetical F1 strategy simulation inspired by the Abu Dhabi 2021 context.

## Phase 23 — Complete R course and practical work

- The R Console exposes `d*`, `p*`, `q*`, and `r*` functions for all 17 distributions. Choose a law in the selector to load a complete example.
- The course in **Les bases de R** now contains 20 lessons. The full script is available at `public/apprendre_R_fondamentaux.R`.
- The TP module now contains six guided practicals. Downloadable scripts are in `public/TP01_A35_PROBA_LAB.R` through `public/TP06_A35_PROBA_LAB.R`; the combined script is `public/TP_A35_PROBA_LAB_COMPLET.R`.
- The Formula 1 Abu Dhabi 2021 section includes a teaching animation and an explicitly hypothetical Monte-Carlo strategy model.
- Run the Vite frontend and R API in separate terminals. The browser console is intentionally restricted to approved educational/statistical expressions; use RStudio for full R language features and graphics.
