# cinema
## Mise en ligne

- Une demande = une branche = une pull request. La CI (`build-and-smoke`) et SonarCloud doivent être verts avant fusion.
- Le code du site est servi par `cinema-web` (nginx) et le backend Node par `cinema-backend`, sur le serveur omen.
- Les changements de code se déploient par un ordre `deployer` déposé dans le dépôt `omen-status` (branche `ordres`) : omen refuse l'ordre si la CI de `main` n'est pas verte ou si le diff touche des réglages dangereux (`privileged`, montage du disque, etc.).
- Tout tourne sur omen, sous une seule adresse accessible par Tailscale. Render, Railway et GitHub Pages ne servent plus. En local : `docker compose up`, puis http://localhost:8081.
- Le backend lit `TMDB_API_KEY` dans `.env.docker` (modèle : `backend/.env.example`) ; aucune clé n'est dans le code.
