/* ==========================================================================
   ATELIER TERRA – interakcije
   1. Zaglavlje (puna pozadina pri skrolovanju) i aktivni link
   2. Mobilni meni
   3. Animacije pojavljivanja sekcija
   4. Reference na formu
   5. Galerija / lightbox
   6. Forma za prijavu (validacija i slanje)
   ========================================================================== */
(() => {
  'use strict';

  /* Pismo strane: ćirilična verzija (lang="sr-Cyrl") dobija i poruke
     skripte na ćirilici. Email adrese ostaju latinicom. */
  const IS_CYR = document.documentElement.lang === 'sr-Cyrl';
  const CYR_PAIRS = [['LJ', 'Љ'], ['Lj', 'Љ'], ['lj', 'љ'], ['NJ', 'Њ'], ['Nj', 'Њ'], ['nj', 'њ'],
    ['DŽ', 'Џ'], ['Dž', 'Џ'], ['dž', 'џ']];
  const LAT = 'ABVGDĐEŽZIJKLMNOPRSTĆUFHCČŠabvgdđežzijklmnoprstćufhcčš';
  const CYR = 'АБВГДЂЕЖЗИЈКЛМНОПРСТЋУФХЦЧШабвгдђежзијклмнопрстћуфхцчш';
  function toCyr(part) {
    CYR_PAIRS.forEach(([l, c]) => { part = part.split(l).join(c); });
    return Array.from(part, (ch) => { const i = LAT.indexOf(ch); return i < 0 ? ch : CYR[i]; }).join('');
  }
  function t(text) {
    if (!IS_CYR) return text;
    text = text.replace(/\bEmail\b(?!@)/g, 'Imejl').replace(/\bemail\b(?!@)/g, 'imejl');
    return text.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).map((part, i) => (i % 2 ? part : toCyr(part))).join('');
  }

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Zaglavlje ---------------------------------------------------------- */
  const header = $('[data-header]');
  const updateHeader = () => header.classList.toggle('is-solid', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Aktivni link u navigaciji prema sekciji koja je trenutno na ekranu
  const navLinks = $$('.nav-link');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['pocetak', 'o-nama', 'radionice', 'cene', 'proces', 'galerija', 'pitanja', 'kontakt']
    .map((id) => document.getElementById(id))
    .filter(Boolean)
    .forEach((section) => sectionObserver.observe(section));

  /* 2. Mobilni meni ------------------------------------------------------- */
  const toggle = $('[data-nav-toggle]');
  const nav = $('[data-nav]');
  const toggleLabel = $('.nav-toggle-label', toggle);
  const mobileQuery = window.matchMedia('(max-width: 1279px)');

  const setMenu = (open, { returnFocus = true } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = t(open ? 'Zatvori' : 'Meni');
    nav.classList.toggle('is-open', open);
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    if (open) {
      const first = $('a', nav);
      if (first) first.focus();
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  toggle.addEventListener('click', () => {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Zatvaranje klikom na link (link sam vodi do sekcije)
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a') && mobileQuery.matches) setMenu(false, { returnFocus: false });
  });

  // Esc zatvara meni; Tab ostaje unutar otvorenog menija
  document.addEventListener('keydown', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      setMenu(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = [toggle, ...$$('a', nav)];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Pri prelasku na desktop širinu meni se resetuje
  mobileQuery.addEventListener('change', (e) => {
    if (!e.matches && nav.classList.contains('is-open')) setMenu(false, { returnFocus: false });
  });

  /* 3. Animacije pojavljivanja ------------------------------------------- */
  const reveals = $$('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* Najčešća pitanja: u jednom trenutku otvoren je samo jedan odgovor.
     Novi pregledači to rade sami (atribut name na <details>), a ovo je
     rezerva za starije. */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => { if (other !== item && other.open) other.open = false; });
    });
  });

  /* 4. Forma: reference koje koriste i ostali delovi skripte ------------ */
  const form = $('[data-signup-form]');
  const workshopSelect = $('#radionica', form);

  /* 5. Lightbox ----------------------------------------------------------- */
  const lightbox = $('[data-lightbox]');
  const galleryButtons = $$('[data-gallery] .g-btn');

  if (lightbox && typeof lightbox.showModal === 'function' && galleryButtons.length) {
    const lbImg = $('[data-lightbox-img]', lightbox);
    const lbCaption = $('[data-lightbox-caption]', lightbox);
    const lbCount = $('[data-lightbox-count]', lightbox);
    let current = 0;
    let opener = null;

    const show = (index) => {
      current = (index + galleryButtons.length) % galleryButtons.length;
      const btn = galleryButtons[current];
      const thumb = $('img', btn);
      lbImg.src = btn.dataset.full;
      lbImg.alt = thumb.alt;
      lbCaption.textContent = thumb.alt;
      lbCount.textContent = `${current + 1} / ${galleryButtons.length}`;
    };

    galleryButtons.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        opener = btn;
        show(i);
        lightbox.showModal();
        document.body.classList.add('is-locked');
      });
    });

    $('[data-lightbox-prev]', lightbox).addEventListener('click', () => show(current - 1));
    $('[data-lightbox-next]', lightbox).addEventListener('click', () => show(current + 1));
    $('[data-lightbox-close]', lightbox).addEventListener('click', () => lightbox.close());

    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
    });

    // Klik na tamnu pozadinu (van fotografije i dugmadi) zatvara prikaz
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('close', () => {
      document.body.classList.remove('is-locked');
      lbImg.removeAttribute('src');
      if (opener) opener.focus();
    });
  } else {
    // Bez podrške za <dialog>: dugme otvara veću fotografiju direktno
    galleryButtons.forEach((btn) => {
      btn.addEventListener('click', () => { window.location.href = btn.dataset.full; });
    });
  }

  /* 6. Forma za prijavu --------------------------------------------------- */
  const statusBox = $('[data-form-status]', form);
  const submitBtn = $('[data-submit]', form);
  const submitLabel = $('[data-submit-label]', form);
  const config = window.ATELIER_FORM_CONFIG || {};

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Pravila provere za svako obavezno polje: vraća tekst greške ili ''
  const rules = {
    ime: (v) => {
      if (!v.trim()) return 'Upiši svoje ime i prezime.';
      if (v.trim().length < 3) return 'Ime i prezime treba da ima najmanje 3 znaka.';
      return '';
    },
    email: (v) => {
      if (!v.trim()) return 'Upiši email adresu.';
      if (!EMAIL_RE.test(v.trim())) return 'Email adresa nije ispravna. Primer: ime@domen.rs';
      return '';
    },
    telefon: (v) => {
      const value = v.trim();
      if (!value) return 'Upiši broj telefona.';
      const digits = value.replace(/\D/g, '');
      if (!/^[+\d\s()/-]+$/.test(value) || digits.length < 8 || digits.length > 15) {
        return 'Broj telefona nije ispravan. Primer: 06x xxx xxxx';
      }
      return '';
    },
    radionica: (v) => (v ? '' : 'Izaberi radionicu.'),
    termin: (v) => (v ? '' : 'Izaberi termin.'),
    saglasnost: (_, el) => (el.checked ? '' : 'Potrebna je saglasnost za obradu podataka o ličnosti.')
  };

  function fieldWrap(el) { return el.closest('.field'); }

  function showError(el, message) {
    const wrap = fieldWrap(el);
    const errorEl = document.getElementById(`${el.id}-greska`);
    wrap.classList.add('is-invalid');
    el.setAttribute('aria-invalid', 'true');
    if (errorEl) errorEl.textContent = t(message);
  }

  function clearError(el) {
    const wrap = fieldWrap(el);
    const errorEl = document.getElementById(`${el.id}-greska`);
    wrap.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    if (errorEl) errorEl.textContent = '';
  }

  function validateField(el) {
    const rule = rules[el.name];
    if (!rule) return true;
    const message = rule(el.value, el);
    if (message) { showError(el, message); return false; }
    clearError(el);
    return true;
  }

  const validatedFields = Object.keys(rules).map((name) => form.elements[name]);

  // Provera pri napuštanju polja; greška nestaje čim se ispravi
  validatedFields.forEach((el) => {
    const evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
    el.addEventListener(evt, () => validateField(el));
    el.addEventListener('input', () => {
      if (fieldWrap(el).classList.contains('is-invalid')) validateField(el);
    });
  });

  /* Nacrt prijave: uneti podaci se čuvaju u sessionStorage (samo u ovoj
     kartici pregledača), pa ostaju u formi kada korisnik ode na stranu
     „Politika privatnosti“ i vrati se. Brišu se posle uspešnog slanja. */
  const DRAFT_KEY = 'atelierTerraPrijava';
  const draftFields = Array.from(form.elements).filter((el) =>
    el.name && el.name !== 'web_adresa' && el.type !== 'submit' && el.type !== 'button');

  function saveDraft() {
    const data = {};
    draftFields.forEach((el) => { data[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (_) { /* skladište nedostupno */ }
  }
  function clearDraft() {
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (_) { /* skladište nedostupno */ }
  }
  function restoreDraft() {
    let data = null;
    try { data = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch (_) { data = null; }
    if (!data) return;
    draftFields.forEach((el) => {
      if (!(el.name in data)) return;
      if (el.type === 'checkbox') el.checked = Boolean(data[el.name]);
      else el.value = data[el.name];
    });
  }

  restoreDraft();
  // Dolazak sa druge strane (npr. „Nazad na prijavu“): odmah na formu,
  // bez dugog klizanja od vrha strane.
  if (location.hash === '#prijava') {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    requestAnimationFrame(() => {
      document.getElementById('prijava').scrollIntoView({ block: 'start' });
      requestAnimationFrame(() => { root.style.scrollBehavior = ''; });
    });
  }
  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);
  // Kada se strana vrati iz keša pregledača (dugme „nazad“), podaci su već tu;
  // kada se učita ponovo (link „Nazad na prijavu“), vraćamo ih iz nacrta.
  window.addEventListener('pageshow', (e) => { if (!e.persisted) restoreDraft(); });

  function setStatus(type, title, text) {
    statusBox.hidden = false;
    statusBox.className = `form-status is-${type}`;
    statusBox.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = t(title);
    const p = document.createElement('span');
    p.textContent = t(text);
    statusBox.append(strong, p);
  }

  function setSending(sending) {
    submitBtn.disabled = sending;
    submitBtn.setAttribute('aria-busy', String(sending));
    submitLabel.textContent = t(sending ? 'Slanje…' : 'Pošalji prijavu');
  }

  async function sendForm(data) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), config.timeoutMs || 15000);
    try {
      const response = await fetch(config.endpoint, {
        method: config.method || 'POST',
        headers: config.headers || {},
        body: data,
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Server je odgovorio statusom ${response.status}`);
      return true;
    } finally {
      window.clearTimeout(timer);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusBox.hidden = true;

    const invalid = validatedFields.filter((el) => !validateField(el));
    if (invalid.length) {
      setStatus('error', 'Prijava nije poslata.',
        invalid.length === 1 ? 'Proveri označeno polje.' : `Proveri ${invalid.length} označena polja.`);
      invalid[0].focus();
      return;
    }

    // Zamka za botove: ako je skriveno polje popunjeno, ništa se ne šalje
    if (form.elements.web_adresa && form.elements.web_adresa.value) return;

    // Forma još nije povezana sa servisom – ne prikazujemo lažnu potvrdu
    if (!config.endpoint) {
      setStatus('info', 'Slanje prijava još nije aktivno.',
        'Podaci su ispravno uneti, ali forma još nije povezana sa servisom za prijem prijava, pa prijava nije poslata. Do tada nam se možeš javiti na info@atelierterra.example.');
      statusBox.focus();
      console.info('[ATELIER TERRA] Forma nije povezana: upišite endpoint u js/form-config.js (vidi README.md).');
      return;
    }

    const data = new FormData(form);
    data.delete('web_adresa');
    const selected = workshopSelect.options[workshopSelect.selectedIndex];
    data.set('radionica_naziv', selected ? selected.text : '');
    const termSelect = $('#termin', form);
    const term = termSelect.options[termSelect.selectedIndex];
    data.set('termin_naziv', term && term.value ? term.text : '');

    setSending(true);
    try {
      await sendForm(data);
      form.reset();
      clearDraft();
      // Uspešno slanje: prelazak na stranu „Hvala na prijavi“ u istoj kartici
      window.location.assign(IS_CYR ? 'prijava-uspesna-cir.html' : 'prijava-uspesna.html');
      return;
    } catch (err) {
      console.error('[ATELIER TERRA] Slanje prijave nije uspelo:', err);
      setStatus('error', 'Slanje nije uspelo.',
        'Došlo je do greške pri slanju prijave. Tvoji podaci su sačuvani u formi – pokušaj ponovo za nekoliko trenutaka.');
    } finally {
      setSending(false);
      statusBox.focus();
    }
  });

  /* Mapa (Leaflet, lokalno) -------------------------------------------------
     Leaflet i podloga se učitavaju tek kada se mapa približi ekranu. */
  const mapEl = $('[data-map]');
  if (mapEl) {
    const lat = parseFloat(mapEl.dataset.lat);
    const lng = parseFloat(mapEl.dataset.lng);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const loadLeaflet = () => new Promise((resolve, reject) => {
      if (window.L) return resolve(window.L);
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'assets/vendor/leaflet/leaflet.css';
      document.head.appendChild(css);
      const js = document.createElement('script');
      js.src = 'assets/vendor/leaflet/leaflet.js';
      js.onload = () => resolve(window.L);
      js.onerror = reject;
      document.head.appendChild(js);
    });

    const initMap = () => {
      loadLeaflet().then((L) => {
        const map = L.map(mapEl, {
          center: [lat, lng],
          zoom: 16,
          minZoom: 12,
          maxZoom: 19,
          scrollWheelZoom: false,
          dragging: !L.Browser.mobile,
          tap: false,
          zoomAnimation: !reduce,
          fadeAnimation: !reduce,
          markerZoomAnimation: !reduce,
          attributionControl: true
        });
        map.attributionControl.setPrefix(false);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
        }).addTo(map);

        const icon = L.divIcon({
          className: 'map-pin',
          html: '<span class="map-pin-dot"></span><span class="map-pin-label">ATELIER TERRA · ' + t('Katanićeva 12a') + '</span>',
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });
        L.marker([lat, lng], { icon, keyboard: false, interactive: false }).addTo(map);
      }).catch(() => { /* bez mape ostaje dugme za navigaciju */ });
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); initMap(); }
      }, { rootMargin: '400px 0px' });
      io.observe(mapEl);
    } else {
      initMap();
    }
  }

  /* Godina u footeru ------------------------------------------------------ */
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
