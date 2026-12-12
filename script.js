// Script commun à tout le site : l'accueil (index.html, ro.html) et les pages par métier.
(function () {
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mètre ruban : graduations chiffrées tous les 10 cm, la bande se déroule au défilement.
  var bande = document.querySelector('.metre-bande');
  if (bande) {
    for (var i = 1; i < 64; i++) {
      var chiffre = document.createElement('span');
      chiffre.textContent = i * 10;
      chiffre.style.left = (i * 100 + 7) + 'px';
      bande.appendChild(chiffre);
    }
    if (!calme) {
      var enAttente = false;
      window.addEventListener('scroll', function () {
        if (enAttente) return;
        enAttente = true;
        requestAnimationFrame(function () {
          var decalage = Math.min(window.scrollY * 0.35, 2400);
          bande.style.transform = 'translate3d(' + (-decalage) + 'px, 0, 0)';
          enAttente = false;
        });
      }, { passive: true });
    }
  }

  // Bouton d'appel flottant (téléphone) : masqué tant que le bandeau ou le contact, qui ont
  // déjà leurs propres boutons, sont à l'écran.
  var flottant = document.querySelector('.appel-flottant');
  if (flottant && 'IntersectionObserver' in window) {
    var aLecran = new Set();
    var veille = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) aLecran.add(e.target); else aLecran.delete(e.target);
      });
      flottant.classList.toggle('is-cache', aLecran.size > 0);
    });
    document.querySelectorAll('.hero, #contact').forEach(function (zone) { veille.observe(zone); });
  }

  // « Par exemple » : les savoir-faire défilent sous le titre et l'outil correspondant s'anime.
  var mot = document.querySelector('.proof-word');
  var panneau = document.querySelector('.outils');
  // La liste (texte, outil) est écrite dans chaque page, dans sa langue : attribut data-exemples.
  var exemples = [];
  try { exemples = JSON.parse(mot.parentNode.getAttribute('data-exemples')) || []; } catch (e) {}
  function montrer(nom) {
    if (!panneau) return;
    var actif = panneau.querySelector('.is-actif');
    if (actif) actif.classList.remove('is-actif');
    var outil = panneau.querySelector('[data-outil="' + nom + '"]');
    if (outil) outil.classList.add('is-actif');
  }
  if (mot && !calme && exemples.length > 1) {
    var rang = 0;
    setTimeout(function () { montrer(exemples[0][1]); }, 1300);
    setInterval(function () {
      mot.classList.add('is-out');
      setTimeout(function () {
        rang = (rang + 1) % exemples.length;
        mot.textContent = exemples[rang][0];
        mot.classList.remove('is-out');
        montrer(exemples[rang][1]);
      }, 300);
    }, 2400);
  }

  // Fichier ouvert directement depuis l'ordinateur, sans serveur : un lien « ./ » afficherait le dossier.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href^="./"]').forEach(function (lien) {
      lien.setAttribute('href', 'index.html' + lien.getAttribute('href').slice(2));
    });
  }

  // Changement de langue : on arrive sur la même rubrique dans l'autre version de la page.
  document.querySelectorAll('a[hreflang]').forEach(function (lien) {
    lien.addEventListener('click', function () {
      var rubrique = '';
      document.querySelectorAll('main section[id], footer[id]').forEach(function (zone) {
        if (zone.getBoundingClientRect().top < window.innerHeight / 2) rubrique = '#' + zone.id;
      });
      lien.href = lien.getAttribute('href').split('#')[0] + rubrique;
    });
  });
})();
