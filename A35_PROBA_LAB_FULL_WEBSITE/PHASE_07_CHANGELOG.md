# Phase 07 — Monte-Carlo Lab

## Objectif
Étudier cinq estimateurs Monte-Carlo qui ciblent la même intégrale et comparer leur précision sur des répétitions indépendantes.

## Problème étudié
I = intégrale de 0 à 1 de cos(x^3) exp(-x) dx.

La valeur de référence est calculée dans l'interface par une quadrature de Simpson numérique. Le script R utilise `integrate()` pour obtenir sa propre référence numérique.

## Cinq estimateurs
1. **Uniforme** : U ~ U(0,1), moyenne de f(U).
2. **Exponentielle** : X ~ Exp(1), moyenne de cos(X^3) 1{X ≤ 1}.
3. **Variables antithétiques** : moyenne de [f(U) + f(1-U)] / 2.
4. **Variable de contrôle** : g(U) = exp(-U), avec E[g(U)] = 1-exp(-1).
5. **Importance sampling** : densité q(x) = exp(-x)/(1-exp(-1)) sur [0,1], poids correspondant C cos(X^3).

## Fonctionnalités
- Paramétrage de la taille n et du nombre M de répétitions.
- Estimation moyenne, biais empirique, variance et RMSE.
- Graphique comparatif des RMSE.
- Étude de convergence du RMSE selon plusieurs tailles d'échantillon.
- Explications des cinq constructions et formules.
- Copie et téléchargement du script R.
- Script R autonome conservé dans `backend/R/monte_carlo_extensions.R` et distribué dans `public/monte_carlo_extensions.R`.

## Interprétation
Les résultats sont aléatoires dans l'interface web. Une seule exécution ne permet pas de déclarer universellement une méthode meilleure : la comparaison dépend de n, de M et des tirages. Le RMSE plus faible indique une meilleure précision empirique pour la configuration testée.

## Limites et vérifications
- Les simulations interactives s'exécutent dans le navigateur, pas via un moteur R connecté.
- Le script R est exécutable séparément dans RStudio Desktop.
- L'interface et les fichiers conservent React + Vite et le thème Light Mode.
- Le build Vite et l'exécution R doivent être confirmés localement, car les dépendances Node et R ne sont pas installées dans l'environnement de préparation.

Les curseurs de l'interface limitent les paramètres à n ≤ 10 000 et M ≤ 500 afin de garder une charge de calcul raisonnable dans le navigateur.
