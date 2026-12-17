/**
 * ==========================================================================
 * ISEF — INSTITUTION SÉNÉGALAISE POUR L'ENSEIGNEMENT ET LA FORMATION
 * Campus de Keur Massar, Sénégal
 * Script principal : interactions, animations, accessibilité et validation
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. SÉLECTEURS PRINCIPAUX & INITIALISATION
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const nav = document.getElementById('main-nav');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinks = document.querySelectorAll('.nav-link');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const currentYearEl = document.getElementById('current-year');

  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. GESTION DU MODE CLAIR / MODE SOMBRE
     ------------------------------------------------------------------------ */
  const THEME_STORAGE_KEY = 'isef_theme_preference';
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    rootEl.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Activer le mode clair' : 'Activer le mode sombre'
      );
      const icon = themeToggleBtn.querySelector('i');
      if (icon) {
        icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      }
    }
  }

  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_STORAGE_KEY, next);
    });
  }

  /* ------------------------------------------------------------------------
     3. MENU HAMBURGER MOBILE
     ------------------------------------------------------------------------ */
  function setMobileMenu(isOpen) {
    if (!nav || !hamburgerBtn) return;
    nav.classList.toggle('open', isOpen);
    hamburgerBtn.classList.toggle('is-active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute(
      'aria-label',
      isOpen ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
    );
  }

  if (hamburgerBtn && nav) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = !nav.classList.contains('open');
      setMobileMenu(isOpen);
    });

    // Fermer le tiroir au clic sur un lien
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    // Fermer si clic en dehors sur mobile
    document.addEventListener('click', (event) => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(event.target) &&
        !hamburgerBtn.contains(event.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. HEADER FIXE, BARRE DE PROGRESSION & BOUTON RETOUR EN HAUT
     ------------------------------------------------------------------------ */
  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.round((scrollY / docHeight) * 100)) : 0;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }

    if (scrollProgress) {
      scrollProgress.style.width = `${progress}%`;
      scrollProgress.setAttribute('aria-valuenow', String(progress));
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 450);
    }

    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateOnScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     5. SUIVI DU LIEN ACTIF DANS LE MENU (SCROLL SPY)
     ------------------------------------------------------------------------ */
  const trackedSections = document.querySelectorAll('main section[id]');

  if (trackedSections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${id}`);
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     6. ANIMATIONS D'APPARITION AU SCROLL (INTERSECTION OBSERVER)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     7. COMPTEURS ANIMÉS (CHIFFRES CLÉS)
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter');

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Courbe ease-out cubique fluide
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(eased * target);
      const formatted = currentValue.toLocaleString('fr-FR');
      el.textContent = `${prefix}${formatted}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* ------------------------------------------------------------------------
     8. MODALE DÉTAILS DES CYCLES ("EN SAVOIR PLUS")
     ------------------------------------------------------------------------ */
  const cycleDetailsData = {
    primaire: {
      badge: 'Cycle Primaire • CI au CM2',
      title: 'Éveiller la curiosité et consolider les fondamentaux',
      desc: 'De la classe d’Initiation (CI) au CM2, nos instituteurs certifiés installent des bases durables en lecture, écriture, calcul et langue anglaise, dans un climat affectif rassurant.',
      hours: 'Lundi à Vendredi : 08h00 – 13h00 et 15h00 – 17h00.',
      points: [
        'Classes à effectif adapté pour un suivi de proximité',
        'Français, mathématiques et apprentissage de l’anglais',
        'Éducation civique et accompagnement personnalisé',
        'Étude dirigée et préparation sereine au CFEE'
      ],
      selectValue: 'primaire'
    },
    college: {
      badge: 'Cycle Collège • 6e à 3e',
      title: 'Structurer la méthode et cultiver l’esprit scientifique',
      desc: 'Le collège marque la transition vers l’autonomie. Les élèves approfondissent les matières scientifiques, l’initiation à l’informatique et les langues vivantes, dont l’apprentissage de l’anglais.',
      hours: 'Lundi à Samedi matin : 08h00 – 13h00 / après-midis selon emploi du temps.',
      points: [
        'Mathématiques, Physique-Chimie et SVT',
        'Français, Histoire-Géographie, apprentissage de l’anglais et Espagnol',
        'Initiation à l’informatique',
        'Examens blancs trimestriels pour préparer le BFEM'
      ],
      selectValue: 'college'
    },
    lycee: {
      badge: 'Cycle Lycée • 2nde à Terminale',
      title: 'Exceller au Baccalauréat',
      desc: 'Nos lycéens bénéficient d’un encadrement rigoureux dans les séries S2 et L2, avec l’enseignement de la philosophie, l’apprentissage de l’anglais et l’initiation à l’informatique.',
      hours: 'Lundi à Samedi : 08h00 – 18h00 selon les séries et séances de travaux dirigés.',
      points: [
        'Séries S2 (Sciences) et L2 (Lettres & Sciences Humaines)',
        'Philosophie, travaux dirigés et devoirs surveillés',
        'Apprentissage de l’anglais et initiation à l’informatique',
        'Bacs blancs encadrés pour la préparation au Baccalauréat'
      ],
      selectValue: 'lycee'
    }
  };

  const cycleModal = document.getElementById('cycle-modal');
  const cycleModalClose = document.getElementById('cycle-modal-close');
  const cycleModalBadge = document.getElementById('cycle-modal-badge');
  const cycleModalTitle = document.getElementById('cycle-modal-title');
  const cycleModalDesc = document.getElementById('cycle-modal-desc');
  const cycleModalHours = document.getElementById('cycle-modal-hours');
  const cycleModalPoints = document.getElementById('cycle-modal-points');
  const cycleModalCta = document.getElementById('cycle-modal-cta');
  const cycleSelectField = document.getElementById('cycle-select');
  let activeCycleKey = 'primaire';
  let lastFocusedEl = null;

  function openCycleModal(key) {
    const data = cycleDetailsData[key];
    if (!data || !cycleModal) return;

    lastFocusedEl = document.activeElement;
    activeCycleKey = key;
    cycleModalBadge.textContent = data.badge;
    cycleModalTitle.textContent = data.title;
    cycleModalDesc.textContent = data.desc;
    cycleModalHours.textContent = data.hours;
    cycleModalPoints.innerHTML = data.points.map((pt) => `<li>${pt}</li>`).join('');

    cycleModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (cycleModalClose) cycleModalClose.focus();
  }

  function closeCycleModal() {
    if (!cycleModal || cycleModal.hidden) return;
    cycleModal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  document.querySelectorAll('.cycle-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCycleModal(btn.dataset.cycle);
    });
  });

  if (cycleModalClose) {
    cycleModalClose.addEventListener('click', closeCycleModal);
  }

  if (cycleModal) {
    cycleModal.addEventListener('click', (event) => {
      if (event.target === cycleModal) closeCycleModal();
    });
  }

  if (cycleModalCta) {
    cycleModalCta.addEventListener('click', () => {
      const data = cycleDetailsData[activeCycleKey];
      if (cycleSelectField && data) {
        cycleSelectField.value = data.selectValue;
      }
      closeCycleModal();
    });
  }

  /* ------------------------------------------------------------------------
     9. CARROUSEL VIE SCOLAIRE
     ------------------------------------------------------------------------ */
  const lifeTrack = document.getElementById('life-track');
  const lifePrevBtn = document.getElementById('life-prev');
  const lifeNextBtn = document.getElementById('life-next');

  if (lifeTrack && lifePrevBtn && lifeNextBtn) {
    const lifeCards = Array.from(lifeTrack.children);
    let lifeIndex = 0;

    function getVisibleLifeCount() {
      if (window.innerWidth >= 1024) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    }

    function updateLifeCarousel() {
      const visibleCount = getVisibleLifeCount();
      const maxIndex = Math.max(0, lifeCards.length - visibleCount);
      lifeIndex = Math.max(0, Math.min(lifeIndex, maxIndex));

      const cardWidth = lifeCards[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(lifeTrack).gap) || 20;
      const offset = lifeIndex * (cardWidth + gap);

      lifeTrack.style.transform = `translateX(-${offset}px)`;
      lifePrevBtn.disabled = lifeIndex === 0;
      lifeNextBtn.disabled = lifeIndex >= maxIndex;
    }

    lifePrevBtn.addEventListener('click', () => {
      lifeIndex -= 1;
      updateLifeCarousel();
    });

    lifeNextBtn.addEventListener('click', () => {
      lifeIndex += 1;
      updateLifeCarousel();
    });

    // Support tactile (swipe sur mobile)
    let touchStartX = 0;
    lifeTrack.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    lifeTrack.addEventListener(
      'touchend',
      (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 45) {
          lifeIndex += diff > 0 ? 1 : -1;
          updateLifeCarousel();
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', updateLifeCarousel);
    updateLifeCarousel();
  }

  /* ------------------------------------------------------------------------
     10. GALERIE PHOTOS : FILTRES & LIGHTBOX
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let visibleGalleryItems = [...galleryItems];
  let currentLightboxIndex = 0;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      galleryItems.forEach((item) => {
        const match = category === 'all' || item.dataset.category === category;
        item.hidden = !match;
      });

      visibleGalleryItems = galleryItems.filter((item) => !item.hidden);
    });
  });

  function showLightboxItem(index) {
    if (!visibleGalleryItems.length || !lightbox || !lightboxImg || !lightboxCaption) return;
    currentLightboxIndex = (index + visibleGalleryItems.length) % visibleGalleryItems.length;
    const item = visibleGalleryItems[currentLightboxIndex];
    const img = item.querySelector('img');

    lightboxImg.src = img ? img.src : '';
    lightboxImg.alt = img ? img.alt : '';
    lightboxCaption.textContent = item.dataset.caption || (img ? img.alt : '');
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    visibleGalleryItems = galleryItems.filter((el) => !el.hidden);
    const idx = visibleGalleryItems.indexOf(item);
    showLightboxItem(idx >= 0 ? idx : 0);

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => showLightboxItem(currentLightboxIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => showLightboxItem(currentLightboxIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  // Navigation clavier globale (Échap / Flèches)
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeLightbox();
      closeCycleModal();
      setMobileMenu(false);
    } else if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowLeft') showLightboxItem(currentLightboxIndex - 1);
      if (event.key === 'ArrowRight') showLightboxItem(currentLightboxIndex + 1);
    }
  });

  /* ------------------------------------------------------------------------
     11. CARROUSEL TÉMOIGNAGES AUTOMATIQUE
     ------------------------------------------------------------------------ */
  const testiSlider = document.getElementById('testimonial-slider');
  const testiTrack = document.getElementById('testimonial-track');
  const testiDotsWrap = document.getElementById('testimonial-dots');
  const testiPrevBtn = document.getElementById('testi-prev');
  const testiNextBtn = document.getElementById('testi-next');

  if (testiTrack && testiDotsWrap) {
    const slides = Array.from(testiTrack.children);
    let testiIndex = 0;
    let autoPlayTimer = null;

    // Création dynamique des points indicateurs
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = idx === 0 ? 'testimonial-dot active' : 'testimonial-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Afficher le témoignage ${idx + 1}`);
      dot.addEventListener('click', () => {
        goToTesti(idx);
        restartAutoPlay();
      });
      testiDotsWrap.appendChild(dot);
    });

    const dots = Array.from(testiDotsWrap.children);

    function goToTesti(index) {
      testiIndex = (index + slides.length) % slides.length;
      testiTrack.style.transform = `translateX(-${testiIndex * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === testiIndex));
    }

    function startAutoPlay() {
      stopAutoPlay();
      autoPlayTimer = setInterval(() => goToTesti(testiIndex + 1), 6000);
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    if (testiPrevBtn) {
      testiPrevBtn.addEventListener('click', () => {
        goToTesti(testiIndex - 1);
        restartAutoPlay();
      });
    }

    if (testiNextBtn) {
      testiNextBtn.addEventListener('click', () => {
        goToTesti(testiIndex + 1);
        restartAutoPlay();
      });
    }

    if (testiSlider) {
      testiSlider.addEventListener('mouseenter', stopAutoPlay);
      testiSlider.addEventListener('mouseleave', startAutoPlay);
      testiSlider.addEventListener('focusin', stopAutoPlay);
      testiSlider.addEventListener('focusout', startAutoPlay);
    }

    startAutoPlay();
  }

  /* ------------------------------------------------------------------------
     12. ACCORDÉON FAQ
     ------------------------------------------------------------------------ */
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const targetId = btn.getAttribute('aria-controls');
      const answerEl = targetId ? document.getElementById(targetId) : null;

      // Fermer les autres éléments pour garder la lecture fluide
      faqQuestions.forEach((otherBtn) => {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          const otherId = otherBtn.getAttribute('aria-controls');
          const otherAns = otherId ? document.getElementById(otherId) : null;
          if (otherAns) otherAns.classList.remove('open');
        }
      });

      btn.setAttribute('aria-expanded', String(!isExpanded));
      if (answerEl) {
        answerEl.classList.toggle('open', !isExpanded);
      }
    });
  });

  /* ------------------------------------------------------------------------
     13. BOUTON "DÉMARRER UNE PRÉ-INSCRIPTION" (PRÉ-SÉLECTION FORMULAIRE)
     ------------------------------------------------------------------------ */
  const startAdmissionBtn = document.getElementById('start-admission-btn');
  if (startAdmissionBtn && cycleSelectField) {
    startAdmissionBtn.addEventListener('click', () => {
      if (cycleSelectField.value === 'information') {
        cycleSelectField.value = 'primaire';
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. VALIDATION DU FORMULAIRE DE CONTACT
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const fullNameInput = document.getElementById('full-name');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const formSuccessBanner = document.getElementById('form-success');

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    const group = input ? input.closest('.form-group') : null;
    if (errorEl) errorEl.textContent = message;
    if (group) group.classList.toggle('has-error', Boolean(message));
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateContactForm() {
    let isValid = true;

    const nameVal = fullNameInput.value.trim();
    if (nameVal.length < 3) {
      setFieldError(fullNameInput, 'error-full-name', 'Veuillez saisir votre nom complet (min. 3 caractères).');
      isValid = false;
    } else {
      setFieldError(fullNameInput, 'error-full-name', '');
    }

    const phoneVal = phoneInput.value.replace(/[\s.-]/g, '');
    const phoneRegex = /^(\+?\d{8,15})$/;
    if (!phoneRegex.test(phoneVal)) {
      setFieldError(phoneInput, 'error-phone', 'Veuillez saisir un numéro de téléphone valide (ex : +221 77 123 45 67).');
      isValid = false;
    } else {
      setFieldError(phoneInput, 'error-phone', '');
    }

    const emailVal = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      setFieldError(emailInput, 'error-email', 'Veuillez saisir une adresse email valide.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'error-email', '');
    }

    const msgVal = messageInput.value.trim();
    if (msgVal.length < 10) {
      setFieldError(messageInput, 'error-message', 'Votre message doit contenir au moins 10 caractères.');
      isValid = false;
    } else {
      setFieldError(messageInput, 'error-message', '');
    }

    return isValid;
  }

  if (contactForm) {
    [
      [fullNameInput, 'error-full-name'],
      [phoneInput, 'error-phone'],
      [emailInput, 'error-email'],
      [messageInput, 'error-message']
    ].forEach(([input, errId]) => {
      if (input) {
        input.addEventListener('input', () => setFieldError(input, errId, ''));
      }
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (formSuccessBanner) formSuccessBanner.hidden = true;

      if (!validateContactForm()) return;

      const cycleSelect = document.getElementById('cycle-select');
      const cycleLabel =
        cycleSelect && cycleSelect.selectedOptions.length
          ? cycleSelect.selectedOptions[0].textContent.trim()
          : 'Demande d\'information';

      const subject = encodeURIComponent(`[Site ISEF] ${cycleLabel} — ${fullNameInput.value.trim()}`);
      const body = encodeURIComponent(
        `Nom complet du parent : ${fullNameInput.value.trim()}\n` +
        `Téléphone : ${phoneInput.value.trim()}\n` +
        `Email : ${emailInput.value.trim()}\n` +
        `Objet / Cycle : ${cycleLabel}\n\n` +
        `Message :\n${messageInput.value.trim()}`
      );

      // Ouvre la messagerie du visiteur pré-remplie vers l'adresse de réception de l'école
      window.location.href = `mailto:gmoustapha810@gmail.com?subject=${subject}&body=${body}`;

      // Affichage du message de confirmation et réinitialisation propre
      if (formSuccessBanner) {
        formSuccessBanner.hidden = false;
        formSuccessBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     15. FALLBACK AUTOMATIQUE DES IMAGES EN CAS D'ABSENCE DE RÉSEAU
     ------------------------------------------------------------------------ */
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = 'true';
        const label = encodeURIComponent(img.alt || 'Campus ISEF Keur Massar');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
          <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0F2C59"/>
              <stop offset="100%" stop-color="#1E4B8F"/>
            </linearGradient>
          </defs>
          <rect width="800" height="600" fill="url(#g)"/>
          <circle cx="400" cy="240" r="54" fill="#F59E0B" opacity="0.22"/>
          <text x="400" y="254" text-anchor="middle" font-family="Poppins,sans-serif" font-size="36" font-weight="700" fill="#FBBF24">ISEF</text>
          <text x="400" y="325" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" fill="#FFFFFF">${decodeURIComponent(label).slice(0, 48)}</text>
        </svg>`;
        img.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
      },
      { once: true }
    );
  });
});
