// Marque d'une donne de belote classique, règlement FFB. Fonction pure, comparée au moteur du jeu par site/controle.mjs.
(() => {
  // points : ceux des preneurs, dix de der compris, belote non comprise. capot et belote : '', 'preneurs' ou 'defense'.
  function marque({ points, capot = '', belote = '', litige = 0 }) {
    if (!capot && !(Number.isInteger(points) && points >= 0 && points <= 162)) return { erreur: 'total' };
    if (!capot && (points === 1 || points === 161)) return { erreur: 'un' };
    if (!Number.isInteger(litige) || litige < 0) return { erreur: 'litige' };
    const faits = capot === 'preneurs' ? [252, 0] : capot === 'defense' ? [0, 252] : [points, 162 - points];
    const b = [belote === 'preneurs' ? 20 : 0, belote === 'defense' ? 20 : 0];
    const total = [faits[0] + b[0], faits[1] + b[1]];
    const r = { faits, b, total, reste: 0 };
    if (total[0] === total[1]) return { ...r, issue: 'litige', preneurs: 0, defense: total[1], reste: litige + total[0] };
    if (total[0] > total[1]) return { ...r, issue: 'reussi', preneurs: total[0] + litige, defense: total[1] };
    return { ...r, issue: 'chute', preneurs: b[0], defense: (capot ? 252 : 162) + b[1] + litige };
  }
  if (typeof document === 'undefined') { globalThis.marque = marque; return; }

  const T = document.documentElement.lang === 'fr' ? {
    total: 'Indique un total entre 0 et 162.', un: 'Aucune carte ne vaut un point : ce total est impossible. Recompte les plis.', litige: 'Les points en litige sont un nombre entier.',
    verifier: 'Total à vérifier', reussi: 'Contrat réussi', chute: 'Contrat chuté', egal: 'Litige', capotP: 'Capot des preneurs', capotD: 'Capot de la défense',
    der: (p, d) => `Preneurs : ${p}. Défense : ${d}.`, belote: ' + 20 de belote = ',
    pChute: 'Les preneurs n’ont pas dépassé la défense, qui marque toute la donne.', pLitige: n => `Égalité : ${n} points sont remis en jeu.`,
    ajout: n => `${n} points en litige vont aux gagnants de la donne.`, reste: n => `En litige pour la donne suivante : ${n} points.`,
    annonce: (v, p, d) => `${v}. Preneurs ${p}, défense ${d}.`,
  } : {
    total: 'Enter a total between 0 and 162.', un: 'No card is worth one point, so this total is impossible. Count the tricks again.', litige: 'Points held over must be a whole number.',
    verifier: 'Check the total', reussi: 'Contract made', chute: 'Contract failed', egal: 'Tie', capotP: 'Capot by the takers', capotD: 'Capot by the defenders',
    der: (p, d) => `Takers: ${p}. Defenders: ${d}.`, belote: ' + 20 for belote = ',
    pChute: 'The takers did not beat the defenders, who score the whole deal.', pLitige: n => `Tie: ${n} points are held over.`,
    ajout: n => `The ${n} points held over go to the side that wins the deal.`, reste: n => `Held over for the next deal: ${n} points.`,
    annonce: (v, p, d) => `${v}. Takers ${p}, defenders ${d}.`,
  };
  const $ = id => document.getElementById(id), f = $('calcul'), v = n => f.elements[n].value;
  const entier = s => /^\d+$/.test(s.trim()) ? +s : NaN;

  function afficher(fini) {
    const capot = v('capot');
    f.elements.points.disabled = !!capot;
    const l = v('litige').trim(), litige = l ? entier(l) : 0;
    const r = marque({ points: entier(v('points')), capot, belote: v('belote'), litige });
    $('resultat').classList.toggle('attente', !!r.erreur);
    f.elements.points.toggleAttribute('aria-invalid', fini && ['total', 'un'].includes(r.erreur));
    $('erreur').textContent = r.erreur && fini ? T[r.erreur] : '';
    if (r.erreur) {
      $('preneurs').textContent = $('defense').textContent = '…'; $('detail').textContent = ''; $('verdict').textContent = T.verifier;
      return;
    }
    const verdict = r.issue === 'litige' ? T.egal : capot === 'preneurs' ? T.capotP : capot === 'defense' ? T.capotD : T[r.issue];
    const somme = i => r.b[i] ? `${r.faits[i]}${T.belote}${r.total[i]}` : `${r.total[i]}`;
    $('verdict').textContent = verdict;
    $('preneurs').textContent = r.preneurs; $('defense').textContent = r.defense;
    $('detail').textContent = [(r.preneurs !== r.faits[0] || r.defense !== r.faits[1]) && T.der(somme(0), somme(1)), r.issue === 'chute' && T.pChute, r.issue === 'litige' && T.pLitige(r.total[0]),
      litige && r.issue !== 'litige' && T.ajout(litige), r.reste && T.reste(r.reste)].filter(Boolean).join(' ');
    if (fini) $('annonce').textContent = T.annonce(verdict, r.preneurs, r.defense);
  }
  f.addEventListener('input', () => afficher(false));
  f.addEventListener('change', () => afficher(true));
  f.addEventListener('submit', e => { e.preventDefault(); afficher(true); });
  afficher(false); // Le navigateur peut avoir rétabli une saisie précédente.
})();
