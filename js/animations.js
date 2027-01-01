/* HUSHÉ Motion Architecture — Stage Bottle Choreography, 3D Curved-Arc Carousel, Lenis + GSAP */
window.HUSHE = window.HUSHE || {};

window.HUSHE.initAnimations = function initAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader = document.getElementById('preloader');

  // Lenis Smooth Scroll (native touch inertia on mobile for 60fps smoothness)
  let lenis = null;
  if (!prefersReduced && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.2
    });

    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }

  window.HUSHE.lenis = lenis;

  // --------------------------------------------------------------------------
  // 3D Curved-Arc Product Carousel (inspired by lumera1.netlify.app)
  // --------------------------------------------------------------------------
  function initArcCarousel() {
    const stage = document.querySelector('[data-carousel]');
    if (!stage) return null;

    const cards = [...stage.querySelectorAll('[data-card]')];
    const N = cards.length;
    const dotsWrap = document.querySelector('[data-carousel-dots]');
    const prevBtn = document.querySelector('[data-carousel-prev]');
    const nextBtn = document.querySelector('[data-carousel-next]');
    const counter = document.querySelector('[data-collection-counter]');
    if (!N) return null;

    let offset = 0;
    let dragOffset = 0;
    let activeIdx = -1;
    let metrics = { spacing: 340, k: 1, rot: 1, lift: 1 };

    const dots = cards.map((card, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-label', card.querySelector('.product-card__name')?.textContent || `Fragrance ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      if (dotsWrap) dotsWrap.appendChild(btn);
      return btn;
    });

    const wrapDelta = (d) => {
      const half = N / 2;
      return ((d + half) % N + N) % N - half;
    };

    function measure() {
      const w = cards[0].offsetWidth || 320;
      if (window.innerWidth < 640) {
        metrics = { spacing: w * 1.05, k: w / 300, rot: 0.45, lift: 0.55 };
      } else if (window.innerWidth < 1024) {
        metrics = { spacing: w * 1.12, k: w / 250, rot: 0.85, lift: 0.85 };
      } else {
        metrics = { spacing: w * 1.18, k: w / 230, rot: 1, lift: 1 };
      }
      layout(offset);
    }

    function layout(pos = offset) {
      const current = pos + dragOffset;
      for (let i = 0; i < N; i++) {
        const t = wrapDelta(i - current);
        const absT = Math.abs(t);
        const x = t * metrics.spacing;
        const y = (5.5 * t * t + 16.5 * absT) * metrics.k * metrics.lift - 18 * metrics.k * Math.max(0, 1 - absT);
        const r = (13 * t - t * absT) * metrics.rot;
        const s = Math.max(0.72, 1 - 0.14 * Math.min(absT, 1.8));
        const op = Math.max(0, 1 - Math.max(0, absT - 1.6) / 0.5);

        const card = cards[i];
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`;
        card.style.opacity = op.toFixed(3);
        card.style.zIndex = String(100 - Math.round(absT * 10));
        card.style.visibility = op < 0.02 ? 'hidden' : 'visible';
        card.inert = absT > 0.55;
      }

      const nearest = ((Math.round(current) % N) + N) % N;
      if (nearest !== activeIdx) {
        activeIdx = nearest;
        cards.forEach((c, idx) => c.toggleAttribute('data-active', idx === nearest));
        dots.forEach((d, idx) => d.setAttribute('aria-selected', String(idx === nearest)));
        if (counter) counter.textContent = `0${nearest + 1} / 0${N}`;
      }
    }

    function goTo(targetIdx) {
      const target = { val: offset };
      const delta = wrapDelta(targetIdx - (((Math.round(offset) % N) + N) % N));
      const dest = Math.round(offset) + delta;
      if (typeof gsap !== 'undefined') {
        gsap.to(target, {
          val: dest,
          duration: 0.65,
          ease: 'power3.out',
          onUpdate: () => {
            offset = target.val;
            layout(offset);
          }
        });
      } else {
        offset = dest;
        layout(offset);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo((((Math.round(offset) - 1) % N) + N) % N));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo((Math.round(offset) + 1) % N));

    // Pointer Drag / Swipe
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let lockedAxis = false;

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      lockedAxis = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!lockedAxis) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        lockedAxis = true;
        if (Math.abs(dy) > Math.abs(dx)) {
          dragging = false;
          return;
        }
      }
      dragOffset = -dx / metrics.spacing;
      layout(offset);
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      offset += dragOffset;
      dragOffset = 0;
      if (Math.abs(dx) > 36) {
        goTo(Math.round(offset + (dx < 0 ? 0.35 : -0.35)));
      } else {
        goTo(Math.round(offset));
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('resize', measure);

    measure();
    return {
      setOffset: (v) => { offset = v; layout(offset); },
      snapTo: (idx) => { offset = idx; layout(offset); },
      goTo,
      N
    };
  }

  const carousel = initArcCarousel();
  const PRODUCT_ORDER = ['noir-sculpt', 'amber-crystal', 'rose-crystal', 'sovereign-gold'];
  let activeProductId = 'noir-sculpt';

  window.HUSHE.setActiveProduct = (id) => {
    if (!PRODUCT_ORDER.includes(id)) return;
    activeProductId = id;
    if (carousel) {
      const idx = PRODUCT_ORDER.indexOf(id);
      if (idx >= 0) carousel.snapTo(idx);
    }
  };

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    if (preloader) preloader.style.display = 'none';
    document.documentElement.classList.remove('is-loading');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Reduced motion fallback
  if (prefersReduced) {
    if (preloader) preloader.style.display = 'none';
    document.documentElement.classList.remove('is-loading');
    const stageBottle = document.getElementById('stage-bottle');
    if (stageBottle) stageBottle.style.display = 'none';
    return;
  }

  // --------------------------------------------------------------------------
  // 1. Fixed Stage Bottle Placement & Live-Locked Scroll Choreography
  // --------------------------------------------------------------------------
  const stageBottle = document.getElementById('stage-bottle');
  const stageNoir = document.querySelector('[data-stage-img="noir"]');
  const heroSlot = document.querySelector('[data-hero-slot]');
  const storySpacer = document.querySelector('.story__bottle-spacer');
  const ingSlot = document.querySelector('[data-ing-slot]');
  const collSection = document.getElementById('collection');
  const expSection = document.getElementById('experience');
  const familyImgEl = document.querySelector('[data-family-img]');

  let pStory = 0; // 0 = Hero, 1 = Story
  let pIng = 0;   // 0 = Story, 1 = Ingredients
  let mouseTilt = { x: 0, y: 0 };

  function syncStageSize() {
    if (!stageBottle || !heroSlot) return;
    const hRect = heroSlot.getBoundingClientRect();
    if (hRect.width > 0) {
      stageBottle.style.width = `${hRect.width}px`;
    }
  }

  function updateStageBottle() {
    if (!stageBottle || !heroSlot || !storySpacer) return;
    const hRect = heroSlot.getBoundingClientRect();
    const sRect = storySpacer.getBoundingClientRect();
    const iRect = ingSlot ? ingSlot.getBoundingClientRect() : sRect;
    const baseW = hRect.width || 260;

    const hx = hRect.left + hRect.width / 2;
    const hy = hRect.top + hRect.height / 2;
    const sx = sRect.left + sRect.width / 2;
    const sy = sRect.top + sRect.height / 2;
    const sScale = (sRect.width || baseW) / baseW;
    const ix = iRect.left + iRect.width / 2;
    const iy = iRect.top + iRect.height / 2;
    const iScale = (iRect.width || baseW) / baseW;

    // Phase 1: Hero -> Story
    const t1 = gsap.parseEase('power2.inOut')(pStory);
    let x = hx + (sx - hx) * t1;
    let y = hy + (sy - hy) * t1;
    let scale = 1 + (sScale - 1) * t1;
    let rot = 8 + (-5 - 8) * t1;
    let opacity = 1;

    // Subtle mouse parallax only while in Hero
    const heroWeight = Math.max(0, 1 - t1 * 2);
    x += mouseTilt.x * heroWeight;
    y += mouseTilt.y * heroWeight;
    rot += (mouseTilt.x * 0.15) * heroWeight;

    // Phase 2: Story -> Ingredients
    if (pIng > 0) {
      const tIng = gsap.parseEase('power2.inOut')(pIng);
      x = x + (ix - x) * tIng;
      y = y + (iy - y) * tIng;
      scale = scale + (iScale - scale) * tIng;
      rot = rot + (0 - rot) * tIng;
    }

    // Keep the exact same bottle visible throughout the scroll motion
    if (stageNoir) stageNoir.style.opacity = '1';

    const reflectionEl = document.querySelector('.hero__reflection');
    if (reflectionEl) {
      reflectionEl.style.opacity = String(0.24 * (1 - Math.min(1, t1 * 4)));
    }

    // Phase 3: Ingredients -> Merge smoothly into the matching bottle in #collection slider
    let liveExit = 0;
    if (collSection) {
      const cTop = collSection.getBoundingClientRect().top;
      const startY = window.innerHeight * 0.94;
      const endY = window.innerHeight * 0.04;
      if (cTop < startY) {
        liveExit = Math.max(0, Math.min(1, (startY - cTop) / (startY - endY)));
      }
    }

    if (liveExit > 0) {
      const targetCard = document.querySelector(`.arc-card[data-product-id="${activeProductId}"]`);
      const targetImg = targetCard ? targetCard.querySelector('.product-card__img') : null;
      const baseH = hRect.height || baseW * 1.5;

      let tx = window.innerWidth * 0.5;
      let ty = window.innerHeight * 0.45;
      let tScale = 0.62;

      if (targetImg) {
        const tRect = targetImg.getBoundingClientRect();
        if (tRect.height > 20) {
          tx = tRect.left + tRect.width / 2;
          ty = tRect.top + tRect.height / 2;
          tScale = tRect.height / baseH;
        }
      }

      const t2 = gsap.parseEase('power2.inOut')(liveExit);
      x = x + (tx - x) * t2;
      y = y + (ty - y) * t2;
      scale = scale + (tScale - scale) * t2;
      rot = rot * (1 - t2);

      // Seamless merge handoff in the final 18% of travel
      const mergeFade = liveExit > 0.82 ? Math.max(0, 1 - (liveExit - 0.82) / 0.18) : 1;
      opacity = mergeFade;

      if (targetImg) {
        targetImg.style.opacity = liveExit < 0.78 ? '0.15' : String(Math.min(1, (liveExit - 0.78) / 0.16));
      }
    } else {
      document.querySelectorAll('.arc-card .product-card__img').forEach((img) => {
        img.style.opacity = '';
      });
    }

    // Phase 4: After Collection slider completes -> glide bottle into #experience (FIND YOUR SIGNATURE SCENT.)
    if (expSection && familyImgEl) {
      const eTop = expSection.getBoundingClientRect().top;
      const eStart = window.innerHeight * 0.96;
      const eEnd = window.innerHeight * 0.14;
      if (eTop < eStart) {
        const pExp = Math.max(0, Math.min(1, (eStart - eTop) / (eStart - eEnd)));
        const t4 = gsap.parseEase('power2.inOut')(pExp);
        const baseH = hRect.height || baseW * 1.5;

        const activeCardImg = document.querySelector('.arc-card[data-active] .product-card__img');
        let fromX = window.innerWidth * 0.5;
        let fromY = -window.innerHeight * 0.05;
        let fromScale = 0.68;

        if (activeCardImg) {
          const aRect = activeCardImg.getBoundingClientRect();
          if (aRect.height > 20) {
            fromX = aRect.left + aRect.width / 2;
            fromY = aRect.top + aRect.height / 2;
            fromScale = aRect.height / baseH;
          }
          // Sync stage bottle graphic with the active carousel bottle exiting into Experience
          if (stageNoir && activeCardImg.getAttribute('src') && !stageNoir.src.endsWith(activeCardImg.getAttribute('src'))) {
            stageNoir.setAttribute('src', activeCardImg.getAttribute('src'));
          }
        }

        const fRect = familyImgEl.getBoundingClientRect();
        const toX = fRect.left + fRect.width / 2;
        const toY = fRect.top + fRect.height / 2;
        const toScale = fRect.height > 20 ? fRect.height / baseH : 0.85;

        x = fromX + (toX - fromX) * t4;
        y = fromY + (toY - fromY) * t4;
        scale = fromScale + (toScale - fromScale) * t4;
        rot = -6 * (1 - t4);

        // Fade in smoothly from Collection exit, then merge into Experience stage image
        if (pExp < 0.15) {
          opacity = pExp / 0.15;
        } else if (pExp > 0.84) {
          opacity = Math.max(0, 1 - (pExp - 0.84) / 0.16);
        } else {
          opacity = 1;
        }

        familyImgEl.style.opacity = pExp < 0.78 ? '0.2' : String(Math.min(1, (pExp - 0.78) / 0.18));
      } else {
        familyImgEl.style.opacity = '';
      }
    }

    gsap.set(stageBottle, {
      xPercent: -50,
      yPercent: -50,
      x,
      y,
      scale,
      rotation: rot,
      opacity
    });
  }

  syncStageSize();
  updateStageBottle();
  window.addEventListener('resize', () => {
    syncStageSize();
    updateStageBottle();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      syncStageSize();
      updateStageBottle();
      ScrollTrigger.refresh();
    });
  }

  // Subtle interactive mouse parallax in Hero
  const heroSection = document.getElementById('hero');
  if (heroSection && window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      gsap.to(mouseTilt, {
        x: nx * 14,
        y: ny * 10,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: updateStageBottle
      });
    });
    heroSection.addEventListener('pointerleave', () => {
      gsap.to(mouseTilt, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        onUpdate: updateStageBottle
      });
    });
  }

  // Preloader + Hero Entrance Timeline
  const entranceTl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      document.documentElement.classList.remove('is-loading');
      if (preloader) preloader.style.display = 'none';
      syncStageSize();
      updateStageBottle();
      ScrollTrigger.refresh();
    }
  });

  if (preloader) {
    entranceTl
      .to('.preloader__line span', { scaleX: 1, duration: 0.55, ease: 'power2.inOut' })
      .to('.preloader__inner', { opacity: 0, y: -14, duration: 0.3 })
      .to(preloader, { yPercent: -100, duration: 0.65, ease: 'power4.inOut' }, '-=0.1');
  }

  entranceTl
    .from('.nav__logo, .nav__links li, .nav__actions .icon-btn', {
      y: -12,
      opacity: 0,
      duration: 0.55,
      stagger: 0.04
    }, '-=0.3')
    .from('[data-hero-eyebrow]', { y: 14, opacity: 0, duration: 0.5 }, '-=0.35')
    .from('[data-hero-line]', {
      yPercent: 110,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: 'power4.out'
    }, '-=0.35')
    .from('[data-hero-sub], [data-hero-cta]', {
      y: 18,
      opacity: 0,
      duration: 0.6,
      stagger: 0.1
    }, '-=0.45')
    .from('.hero__halo', { scale: 0.72, opacity: 0, duration: 1.0, ease: 'power3.out' }, '-=0.75')
    .from('[data-stage-float]', {
      scale: 0.82,
      y: 32,
      rotation: 12,
      opacity: 0,
      duration: 1.05,
      ease: 'power3.out'
    }, '-=0.9')
    .from('[data-hero-spec]', { opacity: 0, y: 10, duration: 0.45 }, '-=0.45');

  // Calm luxury ambient float
  gsap.to('[data-stage-float]', {
    y: -9,
    duration: 2.8,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
    delay: 1.1
  });

  // Live-locked ScrollTriggers: Hero -> Story -> Ingredients -> Collection
  if (stageBottle && heroSlot && storySpacer) {
    ScrollTrigger.create({
      trigger: '#story',
      start: 'top bottom',
      end: 'center center',
      scrub: true,
      onUpdate: (self) => {
        pStory = self.progress;
        updateStageBottle();
      }
    });

    if (ingSlot) {
      ScrollTrigger.create({
        trigger: '#ingredients',
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          pIng = self.progress;
          updateStageBottle();
        }
      });
    }

    // Keep bottle locked across Hero, Story, and Ingredients (exit driven live in updateStageBottle)
    gsap.ticker.add(updateStageBottle);
  }

  // --------------------------------------------------------------------------
  // 2. Masked Line Reveals & Section 03 Ingredients Pinned Callouts
  // --------------------------------------------------------------------------
  function revealLines(selector, trigger) {
    const els = gsap.utils.toArray(selector);
    if (!els.length) return;
    gsap.from(els, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: trigger || els[0],
        start: 'top 82%',
        once: true
      }
    });
  }

  revealLines('[data-story-line]', '#story');
  revealLines('[data-ing-line]', '#ingredients');
  revealLines('[data-coll-line]', '#collection');
  revealLines('[data-exp-line]', '#experience');
  revealLines('[data-ritual-line]', '#ritual-spray');
  revealLines('[data-phil-line]', '#philosophy');
  revealLines('[data-cta-line]', '#final-cta');

  // Section 03 Ingredients: Pinned SVG Leader Lines + Orbs (matched to reference)
  const ingPin = document.querySelector('[data-ing-pin]');
  const ingNodes = gsap.utils.toArray('[data-ing]');
  if (ingPin && ingNodes.length) {
    const ingTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '#ingredients',
        pin: ingPin,
        start: 'top top',
        end: () => `+=${window.innerHeight * 1.6}`,
        scrub: 0.85,
        invalidateOnRefresh: true
      }
    });

    ingNodes.forEach((node, idx) => {
      const t = 0.08 + idx * 0.16;
      const path = document.querySelector(`[data-ing-path="${idx}"]`);
      const dot = document.querySelector(`[data-ing-dot="${idx}"]`);
      const orb = node.querySelector('[data-ing-orb]');
      const text = node.querySelector('.ing__text');
      const isLeft = node.dataset.ing && node.dataset.ing.endsWith('l');

      if (dot) ingTl.fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.04 }, t);
      if (path) ingTl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.14, ease: 'power1.inOut' }, t);
      if (orb) ingTl.fromTo(orb, { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.12, ease: 'power2.out' }, t + 0.07);
      if (text) ingTl.fromTo(text, { autoAlpha: 0, x: isLeft ? -14 : 14 }, { autoAlpha: 1, x: 0, duration: 0.12, ease: 'power2.out' }, t + 0.1);
    });
  }

  gsap.from('[data-story-divider]', {
    scaleX: 0,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#story', start: 'top 78%', once: true }
  });

  gsap.utils.toArray('[data-reveal-fade]').forEach((el) => {
    gsap.from(el, {
      y: 26,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  gsap.utils.toArray('[data-image-reveal]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    gsap.from(wrap, {
      clipPath: 'inset(12% 0% 12% 0% round 12px)',
      opacity: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: { trigger: wrap, start: 'top 82%', once: true }
    });
    if (img) {
      gsap.from(img, {
        scale: 1.12,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: { trigger: wrap, start: 'top 82%', once: true }
      });
    }
  });

  // 3. Editorial Marquee
  const marqueeTrack = document.querySelector('[data-marquee]');
  if (marqueeTrack) {
    gsap.to(marqueeTrack, {
      xPercent: -50,
      duration: 26,
      repeat: -1,
      ease: 'none'
    });
  }

  // 4. Section 03 — Scroll-Scrubbed 3D Curved-Arc Carousel (Desktop)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const pinEl = document.querySelector('[data-collection-pin]');
    if (!pinEl || !carousel) return;

    const st = ScrollTrigger.create({
      trigger: '#collection',
      pin: pinEl,
      scrub: 0.8,
      start: 'top top',
      end: () => `+=${window.innerHeight * 2.2}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const startIdx = Math.max(0, PRODUCT_ORDER.indexOf(activeProductId));
        carousel.setOffset(startIdx + self.progress * (carousel.N - 1));
      }
    });

    return () => st.kill();
  });

  // 5. Section 05 — Pinned Scroll-to-Open Cap & Conical Perfume Mist Spray
  const showcasePin = document.querySelector('[data-showcase-pin]');
  const showcaseTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#showcase',
      pin: showcasePin,
      start: 'top top',
      end: () => `+=${window.innerHeight * 3.0}`,
      scrub: 1.15,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        renderPerfumeMist(self.progress);
      }
    }
  });

  // Deterministic 320-particle + volumetric white vapor Canvas Mist Renderer
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const gauss = () => (rand() + rand() + rand()) / 3 - 0.5;

  const mistPuffs = Array.from({ length: 36 }, (_, i) => ({
    delay: (i / 36) * 0.26,
    angle: Math.PI + 0.18 + gauss() * 0.44,
    dist: 65 + rand() * 520,
    rStart: 8 + rand() * 14,
    rEnd: 78 + rand() * 120,
    alpha: 0.045 + rand() * 0.085,
    swirl: (rand() - 0.5) * 28
  }));

  const mistDroplets = Array.from({ length: 480 }, () => {
    const tier = rand();
    return {
      delay: rand() * 0.34,
      angle: Math.PI + 0.18 + gauss() * (tier > 0.82 ? 0.68 : 0.42),
      dist: 30 + Math.pow(rand(), 0.68) * 640,
      size: tier > 0.9 ? 1.8 + rand() * 1.4 : tier > 0.45 ? 0.8 + rand() * 0.9 : 0.45 + rand() * 0.4,
      alpha: tier > 0.9 ? 0.28 + rand() * 0.38 : 0.24 + rand() * 0.72,
      driftY: -10 - rand() * 32,
      swirl: (rand() - 0.5) * 18
    };
  });

  function createMistRenderer(canvasEl, startWindow = 0.54, span = 0.34) {
    const ctx = canvasEl ? canvasEl.getContext('2d') : null;
    return function render(tlProgress) {
      if (!ctx || !canvasEl) return;
      const W = canvasEl.width;
      const H = canvasEl.height;
      ctx.clearRect(0, 0, W, H);

      const raw = (tlProgress - startWindow) / span;
      if (raw <= 0 || raw >= 1) return;

      const ox = W - 18;
      const oy = H * 0.77;
      const globalFade = raw > 0.7 ? Math.max(0, 1 - (raw - 0.7) / 0.3) : Math.min(1, raw / 0.1);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // 1. Tight pressurized laminar nozzle core streak
      const jetLen = 95 + Math.min(1, raw / 0.25) * 165;
      const jetGrad = ctx.createLinearGradient(ox, oy, ox - jetLen, oy - jetLen * 0.18);
      jetGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * globalFade})`);
      jetGrad.addColorStop(0.28, `rgba(255, 255, 255, ${0.42 * globalFade})`);
      jetGrad.addColorStop(0.7, `rgba(255, 255, 255, ${0.1 * globalFade})`);
      jetGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = jetGrad;
      ctx.beginPath();
      ctx.moveTo(ox, oy - 3);
      ctx.lineTo(ox - jetLen, oy - jetLen * 0.18 - 44);
      ctx.lineTo(ox - jetLen, oy - jetLen * 0.18 + 34);
      ctx.lineTo(ox, oy + 3);
      ctx.closePath();
      ctx.fill();

      // 2. Soft pressurized orifice bloom
      const bloom = ctx.createRadialGradient(ox, oy, 1, ox - 28, oy - 5, 72);
      bloom.addColorStop(0, `rgba(255, 255, 255, ${0.92 * globalFade})`);
      bloom.addColorStop(0.4, `rgba(255, 255, 255, ${0.28 * globalFade})`);
      bloom.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(ox - 20, oy - 4, 72, 0, Math.PI * 2);
      ctx.fill();

      // 3. 36 swirling volumetric aerosol vapor puffs
      for (let i = 0; i < mistPuffs.length; i++) {
        const p = mistPuffs[i];
        const local = Math.max(0, Math.min(1, (raw - p.delay) / (1 - p.delay)));
        if (local <= 0) continue;
        const ease = 1 - Math.pow(1 - local, 3);
        const x = ox + Math.cos(p.angle) * p.dist * ease;
        const y = oy + Math.sin(p.angle) * p.dist * ease + Math.sin(local * Math.PI) * p.swirl - local * 20;
        const r = p.rStart + (p.rEnd - p.rStart) * ease;
        const a = p.alpha * globalFade * (1 - local * 0.42);

        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
        g.addColorStop(0.5, `rgba(255, 255, 255, ${a * 0.42})`);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. 480 varied micro-droplets + subtle backlit bokeh flecks
      for (let i = 0; i < mistDroplets.length; i++) {
        const d = mistDroplets[i];
        const local = Math.max(0, Math.min(1, (raw - d.delay) / (1 - d.delay)));
        if (local <= 0) continue;
        const ease = 1 - Math.pow(1 - local, 2.7);
        const x = ox + Math.cos(d.angle) * d.dist * ease;
        const y = oy + Math.sin(d.angle) * d.dist * ease + Math.sin(local * Math.PI) * d.swirl + d.driftY * local * local;
        const a = d.alpha * globalFade * (1 - local * 0.48);
        if (a <= 0.01) continue;

        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(x, y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };
  }

  const renderPerfumeMist = createMistRenderer(document.querySelector('[data-spray-canvas]'), 0.54, 0.34);

  showcaseTl
    .fromTo(
      '[data-showcase-macro]',
      { opacity: 0.9, scale: 0.98 },
      { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' },
      0
    )
    .to('[data-showcase-ring="1"]', { rotation: 40, scale: 1.06, duration: 1, ease: 'none' }, 0)
    .to('[data-showcase-ring="2"]', { rotation: -50, scale: 0.94, duration: 1, ease: 'none' }, 0)
    // Stage 1 -> Stage 2: Front-facing Sovereign Gold rotates into true side-facing Faceted Amber
    .fromTo(
      '[data-showcase-intro-bottle]',
      { opacity: 1, xPercent: -50, rotateY: 0, scale: 1 },
      { opacity: 0, xPercent: -50, rotateY: 75, scale: 0.92, duration: 0.22, ease: 'power2.in' },
      0.1
    )
    .fromTo(
      '[data-bottle-rig]',
      { opacity: 0, rotateY: -75, scale: 0.92 },
      { opacity: 1, rotateY: 0, scale: 1, duration: 0.22, ease: 'power2.out' },
      0.2
    )
    // Stage 3: Lift crystal cap cleanly aside to expose gold atomizer nozzle
    .to('[data-bottle-cap]', {
      y: -68,
      x: 48,
      rotation: 22,
      duration: 0.22,
      ease: 'power2.out'
    }, 0.42)
    .to('[data-bottle-nozzle]', {
      opacity: 1,
      y: -3,
      duration: 0.12,
      ease: 'power2.out'
    }, 0.46)
    // Subtle atomizer press-down pulse right before spray
    .to('[data-bottle-nozzle]', { y: 0, duration: 0.04, ease: 'power2.in' }, 0.54)
    .to('[data-bottle-nozzle]', { y: -3, duration: 0.05, ease: 'power2.out' }, 0.58)
    // Golden aura glow synchronized with canvas mist
    .fromTo(
      '[data-spray-aura]',
      { opacity: 0, scale: 0.65 },
      { opacity: 0.85, scale: 1.2, duration: 0.22, ease: 'power2.out' },
      0.56
    )
    .to('[data-spray-aura]', { opacity: 0, duration: 0.14, ease: 'power1.in' }, 0.82)
    .to('[data-bottle-nozzle]', { opacity: 0, duration: 0.08 }, 0.88)
    .to('[data-bottle-cap]', { y: 0, x: 0, rotation: 0, duration: 0.16, ease: 'power2.inOut' }, 0.86);

  gsap.from('[data-showcase-title], [data-showcase-fade]', {
    y: 28,
    opacity: 0,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: { trigger: '#showcase', start: 'top 55%', once: true }
  });

  // 6. Section 09 — Interactive Bottle-to-Model Spray Ritual
  const ritualPin = document.querySelector('[data-ritual-pin]');
  const ritualProgressBar = document.querySelector('[data-ritual-progress]');
  const ritualStep1 = document.querySelector('[data-ritual-step="1"]');
  const ritualStep2 = document.querySelector('[data-ritual-step="2"]');
  const ritualStep3 = document.querySelector('[data-ritual-step="3"]');
  const renderRitualMist = createMistRenderer(document.querySelector('[data-ritual-canvas]'), 0.34, 0.48);

  if (ritualPin) {
    const ritualTl = gsap.timeline({
      scrollTrigger: {
        trigger: '#ritual-spray',
        pin: ritualPin,
        start: 'top top',
        end: () => `+=${window.innerHeight * 2.6}`,
        scrub: 1.1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          renderRitualMist(p);
          if (ritualProgressBar) ritualProgressBar.style.transform = `scaleX(${p})`;
          if (ritualStep1) ritualStep1.classList.toggle('is-lit', p > 0.12);
          if (ritualStep2) ritualStep2.classList.toggle('is-lit', p > 0.36);
          if (ritualStep3) ritualStep3.classList.toggle('is-lit', p > 0.65);
        }
      }
    });

    ritualTl
      .to('[data-ritual-rig]', { x: -18, y: -10, scale: 1.04, rotation: -13, duration: 0.25, ease: 'power2.out' }, 0)
      .to('[data-ritual-cap]', { y: -62, x: 44, rotation: 22, duration: 0.22, ease: 'power2.out' }, 0.12)
      .to('[data-ritual-nozzle]', { opacity: 1, y: -3, duration: 0.12, ease: 'power2.out' }, 0.18)
      // Transparent PNG model appears smoothly as the bottle cap opens
      .fromTo(
        '[data-ritual-man]',
        { opacity: 0, x: -24, scale: 0.94 },
        { opacity: 1, x: 0, scale: 1, duration: 0.26, ease: 'power2.out' },
        0.14
      )
      .to('[data-ritual-nozzle]', { y: 0, duration: 0.04, ease: 'power2.in' }, 0.34)
      .to('[data-ritual-nozzle]', { y: -3, duration: 0.05, ease: 'power2.out' }, 0.38)
      .fromTo(
        '[data-ritual-glow]',
        { opacity: 0, scale: 0.7 },
        { opacity: 0.92, scale: 1.18, duration: 0.26, ease: 'power2.out' },
        0.42
      )
      .to('[data-ritual-glow]', { opacity: 0, duration: 0.18, ease: 'power1.in' }, 0.78)
      .to('[data-ritual-nozzle]', { opacity: 0, duration: 0.08 }, 0.86)
      .to('[data-ritual-cap]', { y: 0, x: 0, rotation: 0, duration: 0.18, ease: 'power2.inOut' }, 0.84);
  }

  // 6. Subtle Parallax Elements
  gsap.utils.toArray('[data-parallax]').forEach((el) => {
    const speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
    gsap.to(el, {
      y: () => speed * -180,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
};
