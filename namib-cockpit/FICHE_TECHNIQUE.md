# Fiche technique
**Architecture** : SPA statique (HTML/CSS/JS vanilla) + manifest + service worker (cache-first).
**IA** : copilote hybride règles + mots-clés normalisés, alimenté par l'état du dashboard. Pas de LLM : zéro réseau, réponse < 5 ms.
**Frugalité** : ~15 Ko, aucune requête externe, fonctionne sur smartphone bas de gamme.
**Mesures à compléter** : temps de réponse, mémoire (DevTools), poids total (Network).
**Limites** : données simulées, compréhension limitée aux mots-clés. **Perspectives** : voir README.
