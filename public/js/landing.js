/* ==========================================================================
   HOMEBOUND — Cinematic Spatial Landing Page Interactions
   Zero dependencies beyond Bootstrap modal (already loaded in boilerplate).
   ========================================================================== */
(function () {
    'use strict';

    // Ensure fallback class for browsers without :has()
    document.body.classList.add('hb-is-landing');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Navbar scroll glass transition + Hero subtle parallax
    const navbar = document.querySelector('.hb-navbar');
    const heroBg = document.querySelector('.hbl-hero-bg');

    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
            const y = window.scrollY || window.pageYOffset;
            if (navbar) {
                navbar.classList.toggle('is-scrolled', y > 32);
            }
            if (heroBg && !prefersReduced && y < window.innerHeight * 1.4) {
                heroBg.style.transform = `translate3d(0, ${y * 0.16}px, 0) scale(1.06)`;
            }
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 2. Scroll-triggered reveal animations
    const revealItems = document.querySelectorAll('.hbl-reveal');
    if ('IntersectionObserver' in window && !prefersReduced) {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '0px 0px -10px 0px' });

        revealItems.forEach((el) => revealObserver.observe(el));
    } else {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    }

    // 3. Left floating quick-dock active state tracking
    const dockLinks = Array.from(document.querySelectorAll('.hbl-dock-btn[href^="#"]'));
    if (dockLinks.length && 'IntersectionObserver' in window) {
        const sections = dockLinks
            .map((a) => document.querySelector(a.getAttribute('href')))
            .filter(Boolean);

        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = `#${entry.target.id}`;
                    dockLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
                }
            });
        }, { threshold: 0.35 });

        sections.forEach((s) => navObserver.observe(s));
    }

    // 4. 3D Fanned Spatial Card Deck Controller
    const stage = document.getElementById('hblDeckStage');
    const cards = Array.from(document.querySelectorAll('.hbl-spatial-card'));
    const dots = Array.from(document.querySelectorAll('.hbl-dot'));
    const prevBtn = document.getElementById('hblPrevBtn');
    const nextBtn = document.getElementById('hblNextBtn');
    const ctrlThumb = document.getElementById('hblCtrlThumb');
    const ctrlTitle = document.getElementById('hblCtrlTitle');
    const ctrlSub = document.getElementById('hblCtrlSub');
    const ctrlLink = document.getElementById('hblCtrlLink');

    if (!stage || !cards.length) return;

    const total = cards.length;
    let activeIndex = 0;
    let autoplayTimer = null;

    function circularOffset(index, active) {
        let diff = index - active;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff;
    }

    function renderDeck() {
        cards.forEach((card, i) => {
            const offset = circularOffset(i, activeIndex);
            card.setAttribute('data-offset', String(offset));
            card.setAttribute('aria-hidden', offset === 0 ? 'false' : 'true');
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle('is-active', i === activeIndex);
            dot.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
        });

        const active = cards[activeIndex];
        if (active) {
            if (ctrlThumb) ctrlThumb.src = active.dataset.image || '';
            if (ctrlThumb) ctrlThumb.alt = active.dataset.title || '';
            if (ctrlTitle) ctrlTitle.textContent = active.dataset.title || '';
            if (ctrlSub) ctrlSub.textContent = active.dataset.tagline || '';
            if (ctrlLink) ctrlLink.href = active.dataset.href || '/explore';
        }
    }

    function goTo(index) {
        activeIndex = (index + total) % total;
        renderDeck();
    }

    function startAutoplay() {
        if (prefersReduced) return;
        stopAutoplay();
        autoplayTimer = window.setInterval(() => goTo(activeIndex + 1), 6800);
    }

    function stopAutoplay() {
        if (autoplayTimer) {
            window.clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    // Click side cards to bring them into focus
    cards.forEach((card, i) => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.hbl-card-expand') || e.target.closest('.hbl-card-link-dot')) return;
            if (i !== activeIndex) {
                goTo(i);
                startAutoplay();
            }
        });
    });

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            goTo(i);
            startAutoplay();
        });
    });

    prevBtn?.addEventListener('click', () => {
        goTo(activeIndex - 1);
        startAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
        goTo(activeIndex + 1);
        startAutoplay();
    });

    // Touch / swipe support
    let touchStartX = 0;
    stage.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
        stopAutoplay();
    }, { passive: true });

    stage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 42) {
            goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        }
        startAutoplay();
    }, { passive: true });

    // Keyboard arrow support when deck is focused
    stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            goTo(activeIndex - 1);
            startAutoplay();
        } else if (e.key === 'ArrowRight') {
            goTo(activeIndex + 1);
            startAutoplay();
        }
    });

    // Pause autoplay on hover/focus
    stage.addEventListener('mouseenter', stopAutoplay);
    stage.addEventListener('mouseleave', startAutoplay);

    // 5. Expand Modal Preview
    const expandModalEl = document.getElementById('hblExpandModal');
    const modalImg = document.getElementById('hblModalImg');
    const modalTitle = document.getElementById('hblModalTitle');
    const modalLocation = document.getElementById('hblModalLocation');
    const modalCoords = document.getElementById('hblModalCoords');
    const modalDesc = document.getElementById('hblModalDesc');
    const modalExploreLink = document.getElementById('hblModalExploreLink');

    document.querySelectorAll('.hbl-card-expand').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.hbl-spatial-card');
            if (!card || !expandModalEl) return;
            if (modalImg) {
                modalImg.src = card.dataset.image || '';
                modalImg.alt = card.dataset.title || 'Destination preview';
            }
            if (modalTitle) modalTitle.textContent = card.dataset.title || '';
            if (modalLocation) modalLocation.textContent = card.dataset.location || '';
            if (modalCoords) modalCoords.textContent = card.dataset.coords || '';
            if (modalDesc) modalDesc.textContent = card.dataset.description || '';
            if (modalExploreLink) modalExploreLink.href = card.dataset.href || '/explore';
            stopAutoplay();
            const modal = bootstrap.Modal.getOrCreateInstance(expandModalEl);
            modal.show();
        });
    });

    expandModalEl?.addEventListener('hidden.bs.modal', startAutoplay);

    // Initial render
    renderDeck();
    startAutoplay();
})();
