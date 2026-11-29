# Phase 51 — Hybrid Vercel + R API deployment fix

## Correctifs
- Suppression du fallback `localhost:8000` en production. Le fallback local n’existe qu’en mode Vite development.
- Si `VITE_R_API_URL` n’est pas défini en production, les fonctions R distantes sont désactivées proprement avec une indication explicite au lieu de générer `ERR_CONNECTION_REFUSED`.
- La console R pédagogique et la console générale indiquent que l’API distante doit être configurée. Les ressources, le contenu pédagogique, les PDF, les scripts et les simulations autonomes dans le navigateur sont conservés.
- Le serveur Plumber écoute sur `0.0.0.0` et utilise `PORT`, pour permettre son hébergement dans un conteneur.
- Ajout d’un `Dockerfile`, d’un `render.yaml`, d’un `.dockerignore` et d’instructions de déploiement dans le README.

## Déploiement requis
1. Déployer le service R séparément (Render ou hébergement Docker équivalent).
2. Tester `/api/health`.
3. Définir `VITE_R_API_URL` dans les variables d’environnement Vercel avec l’URL HTTPS du service, sans suffixe `/api`.
4. Redéployer le frontend Vercel.

## Vérification
- Archive source vérifiée et modifications appliquées.
- Build Vite non exécuté dans cet environnement : l’installation npm a expiré faute d’accès disponible au registre npm. À vérifier localement avec `npm ci`/`npm install`, puis `npm run build`.
- L’API R doit être déployée séparément avant que les fonctions « Exécuter dans R » et les simulations qui requièrent le moteur R soient opérationnelles en production.
