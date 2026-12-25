/* CinéProche — Parties communes à toutes les pages : en-tête, pied de page,
   barre du téléphone et fenêtres de réservation. Une seule copie à modifier.
   Chaque appel insère le bloc à l'endroit exact de sa balise <script>, avant l'affichage. */
const GABARIT = (function () {
  const LUNE = `<svg viewBox="10 16 128 128" aria-hidden="true">
    <path class="croissant" d="M82.6 24.7A56 56 0 1 0 123.4 106.3A46 46 0 0 1 82.6 24.7Z"/>
    <circle cx="106" cy="70" r="15" fill="#E3A545"/>
  </svg>`;

  const MENU = [['nouveautes.html', 'Nouveautés'], ['catalogue.html', 'Catalogue'], ['agenda.html', 'Mon agenda']];
  const BARRE = [
    ['index.html', 'Accueil', 'ti-home'],
    ['resultats.html', 'Cinémas', 'ti-map-pin'],
    ['nouveautes.html', 'Films', 'ti-movie'],
    ['agenda.html', 'Agenda', 'ti-calendar']
  ];

  function inserer(html) {
    document.currentScript.insertAdjacentHTML('beforebegin', html);
  }

  function lien([adresse, texte, icone], page) {
    const actif = adresse === page ? ' class="active" aria-current="page"' : '';
    const image = icone ? `<i class="ti ${icone}" aria-hidden="true"></i>` : '';
    return `<a href="${adresse}"${actif}>${image}${texte}</a>`;
  }

  // page : fichier de la page affichée. nuit : en-tête sombre.
  function enTete(page, nuit = false) {
    inserer(`
      <header class="site-header${nuit ? ' nuit' : ''}">
        <div class="container header-inner">
          <a href="index.html" class="logo" aria-label="CinéProche, accueil">
            ${LUNE}
            <span class="logo-text">Ciné<span>proche</span></span>
          </a>
          <div class="header-right">
            <nav class="nav" aria-label="Navigation principale">
              ${MENU.map(entree => lien(entree, page)).join('')}
              <a href="#contact">Contact</a>
            </nav>
            <button class="btn-menu-mobile" aria-label="Ouvrir le menu" aria-expanded="false">
              <i class="ti ti-menu-2"></i>
            </button>
            <a class="btn-user${page === 'profil.html' ? ' active' : ''}" id="user-btn" href="profil.html" aria-label="Mon profil" title="Mon profil">
              <i class="ti ti-user"></i>
            </a>
          </div>
        </div>
      </header>`);
    const entete = document.currentScript.previousElementSibling;
    const bouton = entete.querySelector('.btn-menu-mobile');
    bouton.addEventListener('click', () => {
      bouton.setAttribute('aria-expanded', entete.querySelector('.nav').classList.toggle('open'));
    });
  }

  function pied(page) {
    inserer(`
      <footer class="site-footer nuit" id="contact">
        <div class="container">
          ${LUNE}
          <p>Vérifiez toujours l’horaire auprès du cinéma avant de partir.</p>
          ${MENU.map(entree => lien(entree, '')).join('')}
        </div>
      </footer>
      <nav class="barre-mobile nuit" aria-label="Navigation rapide">
        ${BARRE.map(entree => lien(entree, page)).join('')}
      </nav>`);
  }

  // Les boutons appellent les fonctions de la page : confirmReservation, addToAgenda…
  function reservation() {
    inserer(`<div class="overlay" id="resa-overlay">
        <div class="popup popup-etroite jour">
          <div class="popup-tete">
            <div class="popup-nom" id="resa-film"></div>
            <div class="popup-detail"><i class="ti ti-building"></i><span id="resa-cinema"></span></div>
          </div>
          <div class="popup-corps">
            <div class="popup-ligne"><i class="ti ti-clock"></i><span class="cle">Séance</span><span class="valeur" id="resa-heure"></span></div>
            <div class="popup-ligne"><i class="ti ti-calendar"></i><span class="cle">Date</span><span class="valeur" id="resa-date"></span></div>
          </div>
          <div class="popup-pied">
            <button class="btn btn-primary btn-large" onclick="confirmReservation()"><i class="ti ti-external-link"></i> Aller à la réservation</button>
            <p class="popup-aide">Vous serez redirigé vers le site de réservation pour finaliser votre réservation.</p>
            <button class="btn btn-secondary btn-large" onclick="closeResaOverlay()">Annuler</button>
          </div>
        </div>
      </div>
      
      <div class="overlay" id="retour-overlay">
        <div class="popup popup-etroite jour">
          <div class="popup-tete popup-centre">
            <svg width="52" height="52" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#E3A545"/></svg>
            <div class="popup-nom">Réservation confirmée !</div>
            <p class="popup-aide">Voulez-vous ajouter cette séance à votre agenda ?</p>
          </div>
          <div class="billet-souvenir nuit">
            <div class="film" id="retour-film"></div>
            <div class="cinema" id="retour-cinema"></div>
            <dl>
              <div><dt>Séance</dt><dd id="retour-heure"></dd></div>
              <div><dt>Date</dt><dd id="retour-date"></dd></div>
            </dl>
          </div>
          <div class="popup-pied">
            <button class="btn btn-primary btn-large" id="btn-add-agenda" onclick="addToAgenda()"><i class="ti ti-calendar-plus"></i> Ajouter à mon agenda</button>
            <button class="btn btn-secondary btn-large" onclick="closeRetourOverlay()">Fermer</button>
          </div>
        </div>
      </div>`);
  }

  return { enTete, pied, reservation };
})();
