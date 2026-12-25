(() => {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const getPath = (obj, path) => path.split('.').reduce((acc, k) => acc && acc[k], obj);

  if (cfg.couleurs?.primaire) document.documentElement.style.setProperty('--color-dark', cfg.couleurs.primaire);
  if (cfg.couleurs?.accent) document.documentElement.style.setProperty('--color-accent', cfg.couleurs.accent);

  document.querySelectorAll('[data-bind]').forEach((el) => {
    const val = getPath(cfg, el.getAttribute('data-bind'));
    if (val !== undefined && val !== null && val !== '') el.textContent = val;
  });
  document.querySelectorAll('[data-tel-link]').forEach((a) => a.setAttribute('href', `tel:${cfg.contact.telephoneLien}`));

  const mark = document.getElementById('brand-mark');
  if (mark) {
    mark.innerHTML = cfg.identite.logoUrl
      ? `<img src="${esc(cfg.identite.logoUrl)}" alt="${esc(cfg.identite.nom)}">`
      : esc(cfg.identite.initiales || cfg.identite.nom.slice(0, 2).toUpperCase());
  }

  document.title = `${cfg.identite.nom} — ${cfg.identite.metier} à ${cfg.contact.ville} (${cfg.contact.codePostal})`;
  const heroImg = document.getElementById('hero-image');
  if (heroImg && cfg.hero.image) {
    heroImg.src = cfg.hero.image;
    heroImg.alt = cfg.hero.imageAlt || cfg.identite.nom;
  }

  const metrics = document.getElementById('hero-metrics');
  if (metrics && Array.isArray(cfg.hero.chiffresCles)) {
    metrics.innerHTML = cfg.hero.chiffresCles.map((m) => `<div><dt>${esc(m.valeur)}</dt><dd>${esc(m.label)}</dd></div>`).join('');
  }

  document.getElementById('services-grid').innerHTML = (cfg.services.liste || []).map((s, idx) => `
    <article class="spec-card">
      <div class="spec-top">
        <span class="spec-idx">${String(idx + 1).padStart(2, '0')}</span>
        <span class="spec-tag">${esc(s.tag || 'TECH')}</span>
      </div>
      <h3>${esc(s.titre)}</h3>
      <p>${esc(s.description)}</p>
      ${Array.isArray(s.details) && s.details.length ? `<ul class="spec-details">${s.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    </article>
  `).join('');

  document.getElementById('cert-list').innerHTML = (cfg.identite.certifications || []).map((c) => `<span class="cert-chip">${esc(c)}</span>`).join('');
  document.getElementById('engagements-list').innerHTML = (cfg.engagements || []).map((e) => `
    <article class="guarantee-item">
      <h3>${esc(e.titre)}</h3>
      <p>${esc(e.texte)}</p>
    </article>
  `).join('');

  const gallery = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox-dialog');
  gallery.innerHTML = (cfg.realisations.items || []).map((item, idx) => `
    <figure class="gallery-item">
      <button type="button" class="gallery-btn" data-gallery-idx="${idx}" aria-label="Agrandir : ${esc(item.titre)}">
        <div class="gallery-photo">
          <img src="${esc(item.image)}" alt="${esc(item.alt || (item.titre + ' — ' + item.lieu))}" loading="lazy">
        </div>
        <figcaption class="gallery-caption">
          <div class="gallery-meta"><span>${esc(item.categorie)}</span><span>${esc(item.lieu)}</span></div>
          <h3>${esc(item.titre)}</h3>
          <p>${esc(item.description)}</p>
        </figcaption>
      </button>
    </figure>
  `).join('');
  gallery.querySelectorAll('[data-gallery-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = cfg.realisations.items[Number(btn.dataset.galleryIdx)];
      if (!item || !lightbox) return;
      document.getElementById('lightbox-img').src = item.image;
      document.getElementById('lightbox-img').alt = item.alt || item.titre;
      document.getElementById('lightbox-meta').textContent = `${item.categorie} · ${item.lieu}`;
      document.getElementById('lightbox-title').textContent = item.titre;
      document.getElementById('lightbox-desc').textContent = item.description;
      lightbox.showModal();
    });
  });

  document.getElementById('reviews-score').textContent = cfg.avisGoogle.note;
  document.getElementById('reviews-count').textContent = `${cfg.avisGoogle.nombre} avis Google`;
  document.getElementById('reviews-google-link').href = cfg.contact.lienAvisGoogle || '#';
  document.getElementById('footer-maps-link').href = cfg.contact.lienGoogleMaps || '#';
  document.getElementById('reviews-grid').innerHTML = (cfg.avisGoogle.liste || []).map((a) => `
    <article class="review-card">
      <div>
        <span class="stars" aria-label="${esc(a.note)} sur 5">${'★'.repeat(Math.round(a.note || 5))}</span>
        <p>« ${esc(a.texte)} »</p>
      </div>
      <div class="review-author">
        <strong>${esc(a.auteur)}</strong>
        <span>${esc(a.ville)} · ${esc(a.date)}</span>
      </div>
    </article>
  `).join('');

  document.getElementById('contact-address').textContent = `${cfg.contact.adresse}, ${cfg.contact.codePostal} ${cfg.contact.ville}`;
  const mail = document.getElementById('contact-email');
  mail.href = `mailto:${cfg.contact.email}`;
  mail.textContent = cfg.contact.email;
  document.getElementById('zone-list').innerHTML = (cfg.contact.villesIntervention || []).map((v) => `<li>${esc(v)}</li>`).join('');
  document.getElementById('f-service').innerHTML = (cfg.formulaire.optionsService || []).map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
  document.getElementById('form-submit').textContent = cfg.formulaire.boutonTexte || 'Envoyer';
  document.getElementById('current-year').textContent = String(new Date().getFullYear());

  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  navToggle.addEventListener('click', () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    navToggle.setAttribute('aria-expanded', String(open));
  });
  mobileMenu.querySelectorAll('a').forEach((l) => l.addEventListener('click', () => {
    mobileMenu.hidden = true;
    navToggle.setAttribute('aria-expanded', 'false');
  }));

  document.querySelectorAll('.modal-dialog').forEach((dlg) => {
    dlg.querySelectorAll('[data-close-dialog]').forEach((b) => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });
  document.getElementById('open-legal').addEventListener('click', () => {
    document.getElementById('legal-body').innerHTML = `
      <h3>Éditeur du site</h3>
      <p><strong>${esc(cfg.identite.nom)}</strong> (${esc(cfg.identite.formeJuridique)})<br>
      Dirigeant : ${esc(cfg.identite.dirigeant)}<br>
      SIREN : ${esc(cfg.identite.siren)}<br>
      Adresse : ${esc(cfg.contact.adresse)}, ${esc(cfg.contact.codePostal)} ${esc(cfg.contact.ville)}<br>
      Tél. : ${esc(cfg.contact.telephoneAffiche)} · E-mail : ${esc(cfg.contact.email)}</p>
      ${cfg.creditsPhotos ? `<h3>Crédits photographiques</h3><p>${esc(cfg.creditsPhotos)}</p>` : ''}
        <h3>Hébergement</h3>
      <p>Cloudflare Pages — Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.</p>
      <h3>Données personnelles</h3>
      <p>Les informations envoyées servent uniquement à préparer votre devis électrique et ne sont transmises à aucun tiers.</p>
    `;
    document.getElementById('legal-dialog').showModal();
  });

  const form = document.getElementById('devis-form');
  const errBox = document.getElementById('form-error');
  const okBox = document.getElementById('form-success');
  const submitBtn = document.getElementById('form-submit');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    const nom = form.nom.value.trim();
    const tel = form.telephone.value.trim();
    const ville = form.ville.value.trim();
    const service = form.service.value;
    const message = form.message.value.trim();
    if (!nom || !tel || !ville || !message) {
      errBox.textContent = 'Merci de compléter tous les champs obligatoires (*).';
      errBox.hidden = false;
      return;
    }
    if (cfg.formulaire.endpoint) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours…';
      try {
        const res = await fetch(cfg.formulaire.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ nom, telephone: tel, ville, service, message, entreprise: cfg.identite.nom })
        });
        if (!res.ok) throw new Error();
      } catch {
        errBox.innerHTML = `Envoi impossible. Appelez le <a href="tel:${esc(cfg.contact.telephoneLien)}">${esc(cfg.contact.telephoneAffiche)}</a>.`;
        errBox.hidden = false;
        submitBtn.disabled = false;
        submitBtn.textContent = cfg.formulaire.boutonTexte;
        return;
      }
    }
    form.hidden = true;
    okBox.innerHTML = `
      <h3>Demande bien enregistrée, ${esc(nom)}.</h3>
      <p>${cfg.formulaire.endpoint ? 'Nous revenons vers vous sous 48 h ouvrées.' : 'Mode démonstration : sur le site final, le message arrive directement dans la messagerie de l\'entreprise.'}</p>
      <a class="btn btn-amber" href="tel:${esc(cfg.contact.telephoneLien)}">Appeler le ${esc(cfg.contact.telephoneAffiche)}</a>
    `;
    okBox.hidden = false;
  });
})();
