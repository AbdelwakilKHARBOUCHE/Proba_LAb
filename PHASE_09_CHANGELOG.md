# Phase 09 — QR-code & partage

## Objectif
Permettre de générer un QR-code PNG à partir de l’URL publique de A35 PROBA LAB pour faciliter l’accès des étudiants pendant les présentations et les TP.

## Fonctionnalités
- Saisie et validation d’une URL HTTP/HTTPS.
- Génération du QR-code en direct dans le navigateur avec la bibliothèque `qrcode`.
- Export du QR-code en PNG haute résolution (640 × 640) avec correction d’erreur élevée.
- Copie de l’URL et possibilité d’utiliser l’adresse actuelle du navigateur.
- Avertissement explicite pour les adresses locales (`localhost`).
- Instructions de déploiement, génération et diffusion.
- Module 09 marqué comme disponible dans le Dashboard.

## Utilisation
1. Déployer le projet sur un hébergeur et copier son URL publique.
2. Ouvrir le module QR-code et coller l’URL.
3. Vérifier l’aperçu, puis télécharger le PNG.
4. Scanner le code avec un téléphone avant de le distribuer.

## Limites et sécurité
- Aucun QR-code final n’est préconfiguré : l’URL publique définitive n’était pas fournie lors de cette phase.
- Le QR-code est généré localement dans le navigateur via la dépendance `qrcode`; aucune API externe de génération n’est appelée.
- Une URL `localhost` ou `127.0.0.1` est refusée, car elle n’est pas accessible aux autres appareils.
- Le QR-code encode le lien fourni ; il ne vérifie pas que le site est effectivement déployé ou accessible.

## Vérification
La structure des fichiers et le contenu du ZIP sont vérifiés. Le build Vite et l’exécution dans un navigateur réel doivent être confirmés dans l’environnement local après `npm install`.
