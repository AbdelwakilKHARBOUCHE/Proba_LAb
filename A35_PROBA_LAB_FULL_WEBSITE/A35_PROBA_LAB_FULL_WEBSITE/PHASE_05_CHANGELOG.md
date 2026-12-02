# Phase 05 — Probability Lab

## Objectif
Renforcer l'espace Probability Lab pour permettre à l'étudiant de configurer une loi, générer un échantillon, comparer les moments empiriques aux moments théoriques et calculer une probabilité théorique sur un intervalle.

## Contenu
- Six lois : normale, uniforme, Bernoulli, binomiale, Poisson et exponentielle.
- Paramètres interactifs et taille d'échantillon configurable.
- Simulation côté navigateur (les calculs ne nécessitent pas de serveur R).
- Comparaison graphique empirique / théorique.
- Moyenne et variance empiriques, comparées aux valeurs théoriques.
- Calculateur de P(a ≤ X ≤ b) pour les six lois ; les bornes entières sont incluses pour les lois discrètes.
- Rappel pédagogique des familles d(), p(), q(), r().
- Script R téléchargeable dans `public/probability_lab_simulations.R` utilisant les fonctions natives de R.

## Limites explicites
- Les simulations interactives du site s'exécutent dans le navigateur en JavaScript.
- Le script `.R` est destiné à être exécuté séparément dans RStudio Desktop.
- La fonction de répartition normale du calculateur web utilise une approximation numérique de la fonction erf ; pour un résultat de référence haute précision, utiliser `pnorm()` dans R.

## Vérifications
- Préservation de React + Vite et du thème Light Mode.
- Vérification d'intégrité de l'archive après génération.
- Exécuter `npm install`, `npm run build` et `npm run dev` dans l'environnement du projet pour valider localement.
