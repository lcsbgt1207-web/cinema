/* CinéProche — Notes en phases de lune.
   Une note faible donne un mince croissant, une excellente note une lune pleine.
   Les couleurs viennent de css/style.css (.lune-note), donc suivent le jour ou la nuit. */

// Dessine la lune éclairée à « part » (de 0 à 1).
function luneSVG(part, taille = 18) {
  const rayon = 9;
  const large = (Math.abs(1 - 2 * part) * rayon).toFixed(2);
  const sens = part > 0.5 ? 1 : 0;
  return `<svg class="lune-note" width="${taille}" height="${taille}" viewBox="0 0 20 20" aria-hidden="true">
    <circle class="fond" cx="10" cy="10" r="${rayon}"/>
    <path class="lumiere" d="M10 1A9 9 0 0 1 10 19A${large} 9 0 0 ${sens} 10 1Z"/>
  </svg>`;
}

// Presque toutes les notes sont entre 60 et 98 % : on étale cette plage pour que les lunes se distinguent.
function luneNoteSVG(note, max, taille = 18) {
  const ratio = Number(note) / max;
  if (!Number.isFinite(ratio) || ratio <= 0) return '';
  return luneSVG(Math.min(1, Math.max(0.04, (ratio - 0.6) / 0.38)), taille);
}
