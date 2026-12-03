# Namib Cockpit – Assistance numérique d'un explorateur en conditions extrêmes

Prototype pour la Nuit de l'Info (sujet 2018) et le Frugal AI Challenge 2026 (FST Nouakchott).
Application web **offline-first** (PWA), sans framework ni dépendance : 1 fichier HTML, ~15 Ko.

## Fonctionnalités
- Dashboard : température air/sol, hygrométrie, vent, pouls, eau, batterie du robot QrX16, risque de coup de chaleur, GPS, hélisurface.
- Alertes : serpent (robot CH2019), orage/vent, chaleur.
- Check-list de sortie avec progression.
- Bouton « Appeler le Centre de Sécurité » (compte à rebours annulable, envoi position + constantes).
- Copilote chatbot local (règles + recherche par mots-clés), disponible à tout moment, avec questions prédéfinies.
- Thème désert clair/sombre automatique, navbar, footer, responsive.

## Lancer
```bash
cd namib-cockpit
python3 -m http.server 8080
# ouvrir http://localhost:8080
```
(Le service worker nécessite http://localhost ou HTTPS ; index.html s'ouvre aussi directement en double-clic, sans mode PWA.)

## Tester le mode hors connexion
1. Ouvrir la page une fois en ligne (le cache se remplit).
2. DevTools > Network > « Offline » (ou couper le Wi‑Fi), recharger : l'app et le copilote fonctionnent. Le badge passe à « Hors ligne ».

## Déployer
Pousser le dossier sur GitHub puis activer GitHub Pages (branche main, racine).

## Données et responsabilité
- Aucune donnée envoyée à un serveur ; tout est local et simulé.
- Le copilote répond uniquement à partir de règles vérifiables ; en cas de doute il le dit et renvoie vers la sécurité.

## Limites / perspectives
Capteurs réels (Web Bluetooth, Geolocation), cartes hors ligne, arabe/hassaniya, voix (Web Speech), petit modèle ONNX/WASM pour le copilote.
