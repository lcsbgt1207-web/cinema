/* CinéProche — Affichage sûr des textes venus de l'extérieur
   (adresse de la page, TMDB, Google, AlloCiné, navigateur).
   À charger avant les scripts qui construisent du HTML. */

// Texte affiché dans une page ou dans un attribut entre guillemets.
function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Valeur passée à une fonction dans un attribut onclick : onclick="ouvrir(${argJS(titre)})".
// Ajoute elle-même les guillemets : ne pas l'entourer de '…'.
function argJS(value) {
  return escapeHTML(JSON.stringify(value ?? null));
}

// Les anciennes versions gardaient le mot de passe des profils en clair dans le navigateur :
// on l'efface à la première page ouverte.
(function effacerAnciensMotsDePasse() {
  try {
    const comptes = JSON.parse(localStorage.getItem('cinepro_comptes') || '{}');
    let modifie = false;
    for (const compte of Object.values(comptes || {})) {
      if (compte && typeof compte === 'object' && 'password' in compte) {
        delete compte.password;
        modifie = true;
      }
    }
    if (modifie) localStorage.setItem('cinepro_comptes', JSON.stringify(comptes));
  } catch (_) { /* stockage indisponible ou illisible : rien à effacer */ }
})();
