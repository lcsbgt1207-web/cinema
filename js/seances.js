/* CinéProche — Séances : lecture des horaires, liens de réservation et messages communs aux pages.
   Les horaires viennent d'API Cinéma, par notre API cinepro-api (la clé reste sur le serveur). */
const SEANCES_INDISPONIBLES = 'Séances indisponibles pour le moment.';
const CINEMA_NON_COUVERT = 'Les horaires de ce cinéma ne sont pas disponibles ici.';

// Mention demandée par API Cinéma, à placer sous chaque liste d'horaires.
const CREDIT_SEANCES = `<p class="credit-seances" style="font-size:11px;color:#777;margin:10px 0 0;">Horaires : <a href="https://api-cinema.com" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">API Cinéma</a>. À vérifier auprès du cinéma avant de vous déplacer.</p>`;

function allocineSearchUrl(query) {
  return `https://www.allocine.fr/recherche/?q=${encodeURIComponent(query || '')}`;
}

// Lien vers la recherche AlloCiné du cinéma (ou du film).
function lienAllocineHTML(query, label) {
  return `<a href="${escapeHTML(allocineSearchUrl(query))}" target="_blank" rel="noopener" style="color:var(--black);font-weight:500;">${escapeHTML(label)}</a>`;
}

// Date locale AAAA-MM-JJ, décalée de quelques jours. toISOString() donnerait la veille après minuit en France.
function dateLocale(decalage = 0) {
  const d = new Date();
  d.setDate(d.getDate() + decalage);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Horaires d'un jour, dans l'ordre, sans doublon et sans les séances déjà commencées.
function horairesDuJour(showtimes, jour) {
  const parCle = new Map();
  for (const seance of showtimes || []) {
    const debut = seance.startsAt || '';
    if (!debut.startsWith(jour) || new Date(debut) < new Date()) continue;
    const heure = debut.slice(11, 16).replace(':', 'h');
    const version = (seance.diffusionVersion || '').toUpperCase();
    const label = version ? `${heure} ${version}` : heure;
    if (!parCle.has(label)) parCle.set(label, { heure, version, label, jour, lien: seance.bookingUrl || '' });
  }
  return [...parCle.values()].sort((a, b) => a.label.localeCompare(b.label));
}

// { "Aujourd'hui": [...], "Demain": [...] }, sans les jours vides.
function horairesProches(showtimes) {
  const jours = [["Aujourd'hui", dateLocale(0)], ['Demain', dateLocale(1)]];
  return Object.fromEntries(jours
    .map(([nom, jour]) => [nom, horairesDuJour(showtimes, jour)])
    .filter(([, horaires]) => horaires.length));
}

// Page à ouvrir pour réserver : celle du cinéma si on la connaît, sinon une recherche.
function lienReservation(reservation) {
  return reservation?.lien || allocineSearchUrl(reservation?.film);
}

// Cinémas qui passent un film près d'un point, en une seule demande.
async function chargerSeancesFilm(tmdbId, position) {
  const params = new URLSearchParams({ tmdb_id: tmdbId, lat: position.lat, lng: position.lng, date: dateLocale() });
  const reponse = await fetch(`${CONFIG.SEANCES_API_BASE_URL}/seances?${params}`);
  if (!reponse.ok) throw new Error(`Séances : réponse ${reponse.status}`);
  const { cinemas = [] } = await reponse.json();
  return cinemas
    .map(c => ({
      cinema: { id: '', nom: c.name, adresse: c.address, location: { lat: c.lat, lng: c.lng }, dist: c.distanceKm },
      seances: horairesProches(c.showtimes)
    }))
    .filter(c => Object.keys(c.seances).length);
}
