/* ═══════════════════════════════════════
   CinéProche — Configuration API
   ═══════════════════════════════════════ */

const CONFIG = {
  GOOGLE_API_KEY: 'AIzaSyAx4ILK4VPFvYxaZX-HwpUPMEOpkQLJEmE',
  TMDB_IMG_BASE:  'https://image.tmdb.org/t/p/w500',
  TMDB_IMG_LARGE: 'https://image.tmdb.org/t/p/w780',
  OMDB_BASE_URL:   'https://www.omdbapi.com/',
  OMDB_API_KEY:    '', // Optionnel côté navigateur. Le synopsis passe surtout par backend/.env
  LANGUAGE:       'fr-FR',
  REGION:         'FR',
  SEARCH_RADIUS:  15000, // mètres autour de l'utilisateur (défaut 15km)

  // Tout est servi par omen sous la même adresse : nginx envoie /api au backend Node,
  // et /search-cinema, /seances et /seances-auto à cinepro-api (voir deploy/nginx.conf).
  // Une adresse vide veut donc dire « le site lui-même ».
  BACKEND_BASE_URL: '',
  SEANCES_API_BASE_URL: '',

  // Le catalogue lit le programme des 5 cinémas les plus proches : la source gratuite est limitée
  // à 100 demandes par semaine.
  CATALOGUE_LOOKAHEAD_DAYS: 7,
  CATALOGUE_MAX_CINEMAS: { tiny: 5, small: 5, medium: 5, large: 5 }
};

// TMDB passe par notre backend, qui ajoute la clé : elle n'est jamais envoyée au navigateur.
CONFIG.TMDB_BASE_URL = `${CONFIG.BACKEND_BASE_URL}/api/tmdb`;

// Rend la config disponible aussi via window.CONFIG pour les pages inline.
if (typeof window !== 'undefined') window.CONFIG = CONFIG;
