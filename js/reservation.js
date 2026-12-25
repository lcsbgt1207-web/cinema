/* CinéProche — Réservation : fenêtre de confirmation, ouverture de la page du cinéma, billet gardé. */
let pendingReservation = null;

function jourLisible(jour, options) {
  return new Date(`${jour}T12:00:00`).toLocaleDateString('fr-FR', options);
}

function ouvrirFenetre(id, ouverte) {
  document.getElementById(id).classList.toggle('open', ouverte);
  document.body.style.overflow = ouverte ? 'hidden' : '';
}

function remplirReservation(prefixe) {
  for (const champ of ['film', 'cinema', 'heure']) {
    document.getElementById(`${prefixe}-${champ}`).textContent = pendingReservation[champ];
  }
}

function openReservation(film, cinema, heure, lien = '', jour = dateLocale()) {
  pendingReservation = { film, cinema, heure, lien, jour };
  remplirReservation('resa');
  document.getElementById('resa-date').textContent =
    jourLisible(jour, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  ouvrirFenetre('film-overlay', false);
  ouvrirFenetre('resa-overlay', true);
}

function closeResaOverlay() { ouvrirFenetre('resa-overlay', false); }

function confirmReservation() {
  if (!pendingReservation) return;
  window.open(lienReservation(pendingReservation), '_blank', 'noopener');
  closeResaOverlay();
  setTimeout(() => {
    remplirReservation('retour');
    document.getElementById('retour-date').textContent = jourLisible(pendingReservation.jour);
    ouvrirFenetre('retour-overlay', true);
  }, 800);
}

function closeRetourOverlay() {
  ouvrirFenetre('retour-overlay', false);
  pendingReservation = null;
}

function addToAgenda() {
  const btn = document.getElementById('btn-add-agenda');
  btn.innerHTML = '<i class="ti ti-check"></i> Ajouté à votre agenda !';
  btn.style.cssText = 'background:var(--green-bg);color:var(--green);border:0.5px solid #c8e6c9;width:100%;justify-content:center;';
  btn.onclick = null;
  if (!pendingReservation) return;
  const billets = JSON.parse(localStorage.getItem('cinepro_billets') || '[]');
  billets.unshift({ ...pendingReservation, date: jourLisible(pendingReservation.jour) });
  localStorage.setItem('cinepro_billets', JSON.stringify(billets));
}
