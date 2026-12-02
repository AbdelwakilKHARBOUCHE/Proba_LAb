# Phase 36 — Prévision météorologique par Monte-Carlo

- Remplacement de l'application « risque de retard d'un projet » par « Prévision météorologique par Monte-Carlo ».
- Paramètres interactifs : nombre de scénarios, température moyenne, incertitude (écart-type), probabilité initiale de pluie.
- Résultats : température moyenne simulée, intervalle central à 90 %, probabilité empirique de pluie, précipitations moyennes et risque de dépasser 5 mm.
- Script R complet visible, copiable et téléchargeable : `public/monte_carlo_prevision_meteo.R`.
- Modèle pédagogique : température normale, pluie Bernoulli, quantité de pluie Gamma conditionnelle à l'occurrence de pluie.
- Mention explicite des limites : les paramètres doivent être calibrés sur des données locales ; ce modèle n'est pas une prévision opérationnelle.
- Conservation des autres expériences : estimateurs d'intégrale, F1 Abu Dhabi 2021 et marche aléatoire.
