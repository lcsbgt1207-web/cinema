/* CinéProche — Message affiché quand les horaires ne sont pas accessibles.
   AlloCiné refuse souvent les demandes automatiques : on le dit clairement et on donne
   un lien à ouvrir soi-même, au lieu d'annoncer à tort qu'aucun cinéma ne passe le film. */
const SEANCES_INDISPONIBLES = 'Séances indisponibles pour le moment.';

function allocineSearchUrl(query) {
  return `https://www.allocine.fr/recherche/?q=${encodeURIComponent(query || '')}`;
}

// Lien vers la recherche AlloCiné du cinéma (ou du film).
function lienAllocineHTML(query, label) {
  return `<a href="${escapeHTML(allocineSearchUrl(query))}" target="_blank" rel="noopener" style="color:var(--black);font-weight:500;">${escapeHTML(label)}</a>`;
}

// Vrai si l'API des séances a répondu vide parce que toutes ses demandes ont échoué.
function seancesEnErreur(data) {
  const attempts = data?.attempts || [];
  return !data?.seances?.length && attempts.length > 0 && attempts.every(attempt => attempt.error);
}
