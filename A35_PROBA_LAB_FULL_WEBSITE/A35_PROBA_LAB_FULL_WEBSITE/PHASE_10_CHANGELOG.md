# Phase 10 — Quiz & évaluation

## Objectif
Ajouter un espace de révision autonome pour vérifier les acquis du parcours A35 PROBA LAB.

## Contenu
- 10 questions à choix unique couvrant R/RStudio, syntaxe R, fonctions d/p/q/r, lois de Bernoulli et binomiale, statistiques descriptives, simulation et Monte-Carlo.
- Progression des réponses et validation uniquement lorsque les 10 questions sont répondues.
- Score final sur 10 et pourcentage de réussite.
- Correction détaillée après validation, avec explication pour chaque question.
- Possibilité de recommencer le quiz.
- Module 10 ajouté à la navigation et au Dashboard.

## Fonctionnement
Le quiz est exécuté côté client dans React. Les réponses et le score restent dans l’état de la page : aucune donnée n’est envoyée à un serveur et la progression n’est pas persistée entre les sessions.

## Vérification
Les fichiers et la structure de l’archive sont contrôlés. Le build Vite complet doit être exécuté localement après installation des dépendances.
