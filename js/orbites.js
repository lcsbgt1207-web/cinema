/* CinéProche — Cinémas en orbite autour du point de recherche.
   La distance au centre suit la distance réelle, et la direction est la vraie (nord en haut). */
const ORBITES = (function () {
  const ANNEAUX = [1 / 9, 4 / 9, 1]; // parts du rayon de recherche

  // Racine carrée : les cinémas proches, les plus nombreux, ont ainsi plus de place.
  function rayonEcran(distance, rayonKm) {
    return 12 + 32 * Math.sqrt(Math.min(1, Math.max(0, distance / rayonKm)));
  }

  function formatKm(km) {
    return km < 1 ? `${Math.round(km * 1000)} m` : `${String(Math.round(km * 10) / 10).replace('.', ',')} km`;
  }

  function angle(centre, lieu) {
    const est = (lieu.lng - centre.lng) * Math.cos(centre.lat * Math.PI / 180);
    return Math.atan2(centre.lat - lieu.lat, est);
  }

  // Écarte un peu les points superposés en tournant sur leur orbite, sans changer la distance.
  function ecarter(points) {
    for (let tour = 0; tour < 40; tour++) {
      let bouge = false;
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i];
          const b = points[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) >= 5) continue;
          const sens = Math.sin(b.angle - a.angle) >= 0 ? 1 : -1;
          a.angle -= sens * 0.05;
          b.angle += sens * 0.05;
          placer(a);
          placer(b);
          bouge = true;
        }
      }
      if (!bouge) return;
    }
  }

  function placer(point) {
    point.x = 50 + point.r * Math.cos(point.angle);
    point.y = 50 + point.r * Math.sin(point.angle);
  }

  function seTouchent(a, b) {
    return a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h;
  }

  // Choisit le côté de chaque nom ; un nom qui en recouvrirait un autre reste caché jusqu'au survol.
  function placerNoms(points, largeur, choisi) {
    const px = largeur / 100;
    const occupes = points.map(p => ({ x: p.x * px - 8, y: p.y * px - 8, l: 16, h: 16, p }));
    [22.67, 33.33, 44].forEach(r => occupes.push({ x: largeur / 2 - 34, y: (50 - r) * px - 10, l: 68, h: 20 }));
    occupes.push({ x: largeur / 2 - 24, y: largeur / 2 - 24, l: 48, h: 48 });
    const ordre = points.slice().sort((a, b) => (b.id === choisi) - (a.id === choisi) || a.dist - b.dist);
    ordre.forEach(p => {
      const l = p.nom.length * 7.2 + 6;
      const cotes = p.x >= 50 ? ['droite', 'gauche'] : ['gauche', 'droite'];
      p.cote = '';
      for (const cote of cotes) {
        const boite = { x: cote === 'droite' ? p.x * px + 14 : p.x * px - 14 - l, y: p.y * px - 10, l, h: 20 };
        if (boite.x < 0 || boite.x + l > largeur) continue;
        if (occupes.some(o => o.p !== p && seTouchent(boite, o))) continue;
        occupes.push(boite);
        p.cote = cote;
        break;
      }
    });
  }

  function rendre(element, { centre, cinemas, rayonKm, choisi, surChoix }) {
    const points = (centre ? cinemas : [])
      .filter(c => typeof c.location?.lat === 'number' && typeof c.location?.lng === 'number')
      .map(c => {
        const p = { id: c.id, nom: String(c.nom || 'Cinéma'), dist: Number(c.dist) || 0, cinema: c };
        p.angle = angle(centre, c.location);
        p.r = rayonEcran(p.dist, rayonKm);
        placer(p);
        return p;
      });
    ecarter(points);
    const largeur = element.clientWidth;
    if (largeur >= 460) placerNoms(points, largeur, choisi);

    element.innerHTML = `
      <svg class="orbites-anneaux" viewBox="0 0 100 100" aria-hidden="true">
        ${ANNEAUX.map(part => `<circle cx="50" cy="50" r="${rayonEcran(part, 1).toFixed(2)}"/>`).join('')}
      </svg>
      ${ANNEAUX.map(part => `<span class="orbites-km" style="top:${(50 - rayonEcran(part, 1)).toFixed(2)}%">${formatKm(part * rayonKm)}</span>`).join('')}
      <svg class="orbites-centre" viewBox="10 16 128 128" aria-hidden="true"><path class="croissant" d="M82.6 24.7A56 56 0 1 0 123.4 106.3A46 46 0 0 1 82.6 24.7Z"/><circle cx="106" cy="70" r="15" fill="#E3A545"/></svg>
      ${points.map((p, i) => `
        <button type="button" class="orbites-point ${p.id === choisi ? 'choisi' : ''}" data-i="${i}" aria-pressed="${p.id === choisi}"
          style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%" aria-label="${escapeHTML(p.nom)}, à ${formatKm(p.dist)}">
          <span class="point"></span>
          <span class="nom ${p.cote ? '' : 'cache'} ${p.cote || (p.x >= 50 ? 'gauche' : 'droite')}">${escapeHTML(p.nom)}</span>
        </button>`).join('')}`;
    element.querySelectorAll('.orbites-point').forEach(bouton => {
      bouton.addEventListener('click', () => surChoix(points[Number(bouton.dataset.i)].cinema));
    });
  }

  return { rendre };
})();
