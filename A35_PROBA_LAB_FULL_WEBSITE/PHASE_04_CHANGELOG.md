# Phase 04 — Apprendre R

## Objectif
Transformer la section « Apprendre R » en parcours pédagogique progressif et interactif, tout en conservant l'architecture React + Vite et l'identité Light Mode Hybrid Academic.

## Contenu livré
- Six leçons : variables/types, vecteurs, matrices/data frames, conditions/boucles, fonctions, statistiques descriptives/graphiques.
- Objectifs pédagogiques et explications courtes pour chaque leçon.
- Exemples R copiables et conçus pour une exécution réelle dans RStudio.
- Navigation entre les leçons et suivi de progression local à la session.
- Quiz de cinq questions avec correction et explications.
- Mémo des fonctions essentielles.
- Script complet téléchargeable : `public/apprendre_R_fondamentaux.R`.
- Mise en page responsive et palette claire orange/or.

## Vérification
- Contrôle de cohérence des modifications JSX effectué (structure et délimiteurs équilibrés).
- Intégrité ZIP à vérifier après génération.
- `npm install` n'a pas terminé dans le temps disponible ; le build Vite n'a donc pas pu être exécuté. Il reste à lancer localement `npm install`, `npm run build`.

## Limites explicites
- Les exemples de code sont destinés à être exécutés dans RStudio Desktop ; la plateforme ne prétend pas exécuter un moteur R dans le navigateur.
- La progression est conservée dans l'état React pendant la session, pas encore dans une base de données ou un compte utilisateur.
