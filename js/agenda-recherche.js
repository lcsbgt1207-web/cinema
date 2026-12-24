/* CinéProche — Recherche de film dans l'agenda.
   Les films viennent de TMDB. Aucune source ne donne les séances à l'avance :
   la personne indique donc elle-même l'heure de sa séance.
   Utilise agenda, activeDayIdx, isAdded et renderAgenda, définis dans agenda.html. */
const RECHERCHE_AGENDA = (function () {
  const COULEURS = ['c1', 'c2', 'c3', 'c4', 'c5'];
  const DELAI_FRAPPE = 300;
  const MAX_RESULTATS = 8;

  let minuteur = null;
  let numero = 0; // repère la dernière recherche, pour ignorer les réponses en retard
  let films = [];

  function message(icone, texte) {
    const zone = document.getElementById('search-results');
    zone.innerHTML = `<div class="search-hint"><i class="ti ${icone}"></i>${escapeHTML(texte)}</div>`;
  }

  function accueil() {
    clearTimeout(minuteur);
    numero++;
    message('ti-movie', 'Tapez le nom d’un film pour l’ajouter à ce jour');
  }

  function ligne(film) {
    const titre = escapeHTML(film.title);
    const annee = escapeHTML(String(film.release_date || '').slice(0, 4));
    return `
      <div class="result-film">
        <div class="result-film-head">
          <div class="result-film-info">
            <div class="result-film-name">${titre}</div>
            <div class="result-film-meta">${annee}</div>
          </div>
        </div>
        <form class="heure-form" data-film="${Number(film.id)}">
          <label>Heure de la séance <input type="time" name="heure" required /></label>
          <button type="submit" class="h-btn" aria-label="Ajouter ${titre}">Ajouter</button>
        </form>
      </div>`;
  }

  async function chercher(texte) {
    const monNumero = ++numero;
    message('ti-loader', 'Recherche en cours…');
    try {
      const trouves = await TMDB.searchMovie(texte);
      if (monNumero !== numero) return;
      films = trouves.slice(0, MAX_RESULTATS);
      if (!films.length) {
        message('ti-mood-sad', 'Aucun film trouvé pour cette recherche');
        return;
      }
      document.getElementById('search-results').innerHTML = films.map(ligne).join('');
    } catch (erreur) {
      console.warn('[Agenda] Recherche impossible :', erreur);
      if (monNumero === numero) message('ti-alert-circle', 'Recherche indisponible, réessayez dans un instant');
    }
  }

  function saisie() {
    const texte = document.getElementById('search-input').value.trim();
    accueil();
    if (texte) minuteur = setTimeout(() => chercher(texte), DELAI_FRAPPE);
  }

  function ajouter(evenement) {
    evenement.preventDefault();
    const formulaire = evenement.target;
    const film = films.find(f => f.id === Number(formulaire.dataset.film));
    const heure = formulaire.elements.heure.value.replace(':', 'h');
    if (!film || !heure) return;

    if (!isAdded(activeDayIdx, film.id, heure)) {
      agenda[activeDayIdx] = agenda[activeDayIdx] || [];
      agenda[activeDayIdx].push({ filmId: film.id, titre: film.title, heure, color: COULEURS[film.id % COULEURS.length] });
      localStorage.setItem('cinepro_agenda', JSON.stringify(agenda));
      renderAgenda();
    }
    const bouton = formulaire.querySelector('button');
    bouton.classList.add('done');
    bouton.textContent = `${heure} ajouté`;
  }

  // Changer l'heure permet d'ajouter une autre séance du même film.
  function changerHeure(evenement) {
    const bouton = evenement.target.closest('form').querySelector('button');
    bouton.classList.remove('done');
    bouton.textContent = 'Ajouter';
  }

  const zone = document.getElementById('search-results');
  zone.addEventListener('submit', ajouter);
  zone.addEventListener('input', changerHeure);
  document.getElementById('search-input').addEventListener('input', saisie);

  return { accueil };
})();
