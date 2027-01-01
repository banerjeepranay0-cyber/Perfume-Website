/* HUSHÉ Interactive Experience — Navigation, Fragrance Switcher, Search, Quick View & Bag */
(function () {
  const { PRODUCTS, FAMILIES, INGREDIENTS, INFO } = window.HUSHE;

  // Initialize animations & sync initial bottle across Hero, Ingredients, Collection, and Experience
  window.addEventListener('DOMContentLoaded', () => {
    if (typeof window.HUSHE.initAnimations === 'function') {
      window.HUSHE.initAnimations();
    }
    syncSelectedProduct('noir-sculpt');
    renderCart();
  });

  // Smooth Scroll Navigation
  document.querySelectorAll('[data-scroll-to]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.getAttribute('data-scroll-to');
      const el = target ? document.querySelector(target) : null;
      if (!el) return;
      e.preventDefault();

      if (window.HUSHE.lenis) {
        window.HUSHE.lenis.scrollTo(el, { offset: 0 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Sticky Header State
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile Menu Drawer
  const mobileMenu = document.getElementById('mobile-menu');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const closeMobileMenu = () => {
    if (!mobileMenu) return;
    mobileMenu.hidden = true;
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileMenu.hidden;
      mobileMenu.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  document.querySelectorAll('[data-menu-close]').forEach((btn) => {
    btn.addEventListener('click', closeMobileMenu);
  });

  function syncSelectedProduct(id) {
    const prod = PRODUCTS[id];
    const list = INGREDIENTS && INGREDIENTS[id];
    if (!prod) return;

    if (typeof window.HUSHE.setActiveProduct === 'function') {
      window.HUSHE.setActiveProduct(id);
    }

    // Sync Hero selector pills & details
    document.querySelectorAll('[data-hero-pick]').forEach((b) => {
      const active = b.getAttribute('data-hero-pick') === id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    const hp = document.querySelector('[data-hero-price]');
    const hv = document.querySelector('[data-hero-vol]');
    const ha = document.querySelector('[data-hero-add]');
    const hr = document.querySelector('[data-hero-reflection]');
    if (hp) hp.textContent = `$${prod.price}`;
    if (hv) hv.textContent = '100 ml · Eau de Parfum';
    if (ha) ha.setAttribute('data-hero-add', prod.id);
    if (hr) hr.src = prod.image;

    // Sync Ingredients tabs & accord labels
    document.querySelectorAll('[data-ing-tab]').forEach((t) => {
      const active = t.getAttribute('data-ing-tab') === id;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    if (list) {
      list.forEach((item, idx) => {
        const nameEl = document.querySelector(`[data-ing-name="${idx}"]`);
        const descEl = document.querySelector(`[data-ing-desc="${idx}"]`);
        if (nameEl) nameEl.textContent = item.name;
        if (descEl) descEl.textContent = item.desc;
      });
    }

    // Sync Section 05 (FIND YOUR SIGNATURE SCENT.) tab & stage bottle to the same chosen bottle
    const PRODUCT_TO_FAMILY = {
      'noir-sculpt': 'oriental',
      'amber-crystal': 'woody',
      'rose-crystal': 'floral',
      'sovereign-gold': 'fresh'
    };
    const famKey = PRODUCT_TO_FAMILY[id];
    const fam = famKey && FAMILIES[famKey];
    if (fam) {
      document.querySelectorAll('[data-family]').forEach((fb) => {
        const active = fb.getAttribute('data-family') === famKey;
        fb.classList.toggle('is-active', active);
        fb.setAttribute('aria-selected', String(active));
      });
      const fImg = document.querySelector('[data-family-img]');
      const fTag = document.querySelector('[data-family-tag]');
      const fProd = document.querySelector('[data-family-product]');
      const fNotes = document.querySelector('[data-family-notes]');
      const fCta = document.querySelector('[data-family-cta]');
      if (fImg) { fImg.src = prod.image; fImg.alt = `${prod.name} — ${fam.tag}`; }
      if (fTag) fTag.textContent = fam.tag;
      if (fProd) fProd.textContent = prod.name;
      if (fNotes) fNotes.textContent = fam.notes;
      if (fCta) fCta.setAttribute('data-quick-view', prod.id);
    }
  }

  // Section 03 — Ingredients Product Switcher Tabs
  const ingTabs = document.querySelectorAll('[data-ing-tab]');
  const stageImgEl = document.querySelector('[data-stage-img="noir"]');

  ingTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-ing-tab');
      const prod = PRODUCTS[id];
      if (!prod) return;

      const ingTexts = document.querySelectorAll('.ing__text');
      if (typeof gsap !== 'undefined' && ingTexts.length) {
        gsap.to(ingTexts, {
          opacity: 0,
          y: 6,
          duration: 0.14,
          onComplete: () => {
            syncSelectedProduct(id);
            gsap.to(ingTexts, { opacity: 1, y: 0, duration: 0.24, stagger: 0.04, ease: 'power2.out' });
          }
        });
      } else {
        syncSelectedProduct(id);
      }

      if (stageImgEl) {
        if (typeof gsap !== 'undefined') {
          gsap.to(stageImgEl, {
            opacity: 0,
            scale: 0.95,
            duration: 0.16,
            onComplete: () => {
              stageImgEl.src = prod.image;
              gsap.to(stageImgEl, { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out' });
            }
          });
        } else {
          stageImgEl.src = prod.image;
        }
      }
    });
  });

  // Section 04 — Fragrance Family Switcher
  const familyBtns = document.querySelectorAll('[data-family]');
  const stageImg = document.querySelector('[data-family-img]');
  const stageTag = document.querySelector('[data-family-tag]');
  const stageProduct = document.querySelector('[data-family-product]');
  const stageNotes = document.querySelector('[data-family-notes]');
  const stageCta = document.querySelector('[data-family-cta]');

  familyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-family');
      const fam = FAMILIES[key];
      const prod = fam ? PRODUCTS[fam.productId] : null;
      if (!fam || !prod) return;

      familyBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      if (typeof gsap !== 'undefined' && stageImg) {
        gsap.to(stageImg, {
          opacity: 0,
          y: 12,
          duration: 0.2,
          onComplete: () => {
            stageImg.src = prod.image;
            stageImg.alt = `${prod.name} — ${fam.tag}`;
            if (stageTag) stageTag.textContent = fam.tag;
            if (stageProduct) stageProduct.textContent = prod.name;
            if (stageNotes) stageNotes.textContent = fam.notes;
            if (stageCta) stageCta.setAttribute('data-quick-view', prod.id);
            gsap.to(stageImg, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
          }
        });
      } else if (stageImg) {
        stageImg.src = prod.image;
        if (stageTag) stageTag.textContent = fam.tag;
        if (stageProduct) stageProduct.textContent = prod.name;
        if (stageNotes) stageNotes.textContent = fam.notes;
        if (stageCta) stageCta.setAttribute('data-quick-view', prod.id);
      }
    });
  });

  // Section 08 — Interactive Bottle-to-Model Ritual Tabs (4 distinct transparent models)
  const ritualTabs = document.querySelectorAll('[data-ritual-tab]');
  const ritualCap = document.querySelector('[data-ritual-cap]');
  const ritualBody = document.querySelector('[data-ritual-body]');
  const ritualNozzle = document.querySelector('[data-ritual-nozzle]');
  const ritualCanvasEl = document.querySelector('[data-ritual-canvas]');
  const ritualManImg = document.querySelector('[data-ritual-man-img]');
  const ritualLabel = document.querySelector('[data-ritual-active-label]');
  const ritualRig = document.querySelector('[data-ritual-rig]');

  // Calibrated per-bottle cap split, nozzle top, and canvas top inside the 2:3 .ritual-bottle-rig
  const RITUAL_RIG_CONFIG = {
    'noir-sculpt': { split: 22, nozzleTop: '14.5%', canvasTop: '-60%' },
    'amber-crystal': { split: 22, nozzleTop: '14.5%', canvasTop: '-60%' },
    'rose-crystal': { split: 27, nozzleTop: '20%', canvasTop: '-54.5%' },
    'sovereign-gold': { split: 35, nozzleTop: '27.5%', canvasTop: '-47%' }
  };

  const RITUAL_MODELS = {
    'noir-sculpt': { src: 'assets/images/man-portrait.png', alt: 'Male model wearing HUSHÉ Noir Sculpt' },
    'amber-crystal': { src: 'assets/images/man-amber.png', alt: 'Male model wearing HUSHÉ Amber Crystal' },
    'rose-crystal': { src: 'assets/images/woman-rose.png', alt: 'Female model wearing HUSHÉ Rose Crystal' },
    'sovereign-gold': { src: 'assets/images/woman-gold.png', alt: 'Female model wearing HUSHÉ Sovereign Gold' }
  };

  ritualTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-ritual-tab');
      const prod = PRODUCTS[id];
      if (!prod) return;

      ritualTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      if (ritualLabel) ritualLabel.textContent = `${prod.name} · Scroll to spray`;

      const cfg = RITUAL_RIG_CONFIG[id] || RITUAL_RIG_CONFIG['noir-sculpt'];
      const model = RITUAL_MODELS[id];
      const applySwap = () => {
        if (ritualCap) {
          ritualCap.src = prod.image;
          ritualCap.style.clipPath = `inset(0 0 ${100 - cfg.split}% 0)`;
        }
        if (ritualBody) {
          ritualBody.src = prod.image;
          ritualBody.alt = prod.name;
          ritualBody.style.clipPath = `inset(${cfg.split}% 0 0 0)`;
        }
        if (ritualNozzle) {
          ritualNozzle.style.top = cfg.nozzleTop;
        }
        if (ritualCanvasEl) {
          ritualCanvasEl.style.top = cfg.canvasTop;
        }
        if (ritualManImg && model) {
          ritualManImg.src = model.src;
          ritualManImg.alt = model.alt;
        }
      };

      if (typeof gsap !== 'undefined' && ritualRig) {
        gsap.to([ritualRig, ritualManImg].filter(Boolean), {
          opacity: 0,
          scale: 0.94,
          duration: 0.18,
          onComplete: () => {
            applySwap();
            gsap.to([ritualRig, ritualManImg].filter(Boolean), { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' });
          }
        });
      } else {
        applySwap();
      }
    });
  });

  // Modals Helper
  const closeAllModals = () => {
    document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; });
  };

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeCart();
      closeMobileMenu();
    }
  });

  // Product Quick-View Modal
  const pmModal = document.getElementById('product-modal');
  const pmImg = document.getElementById('pm-img');
  const pmCat = document.getElementById('pm-category');
  const pmTitle = document.getElementById('pm-title');
  const pmPrice = document.getElementById('pm-price');
  const pmDesc = document.getElementById('pm-desc');
  const pmNotes = document.getElementById('pm-notes');
  const pmAdd = document.getElementById('pm-add');

  let activeProductId = null;

  const openQuickView = (productId) => {
    const prod = PRODUCTS[productId];
    if (!prod || !pmModal) return;
    activeProductId = productId;
    pmImg.src = prod.image;
    pmImg.alt = prod.name;
    pmCat.textContent = prod.category;
    pmTitle.textContent = prod.name;
    pmPrice.textContent = `$${prod.price}`;
    pmDesc.textContent = prod.desc;
    pmNotes.textContent = prod.notes;
    pmModal.hidden = false;
  };

  document.addEventListener('click', (e) => {
    const qvBtn = e.target.closest('[data-quick-view]');
    if (qvBtn) {
      openQuickView(qvBtn.getAttribute('data-quick-view'));
      return;
    }

    const addBtn = e.target.closest('[data-add-to-cart]');
    if (addBtn) {
      addToCart(addBtn.getAttribute('data-add-to-cart'));
      return;
    }

    const heroAddBtn = e.target.closest('[data-hero-add]');
    if (heroAddBtn) {
      addToCart(heroAddBtn.getAttribute('data-hero-add'));
    }
  });

  // Hero Orbital Fragrance Selector
  const heroPickBtns = document.querySelectorAll('[data-hero-pick]');
  const heroStageImg = document.querySelector('[data-stage-img="noir"]');

  heroPickBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-hero-pick');
      const prod = PRODUCTS[id];
      if (!prod) return;

      syncSelectedProduct(id);

      if (heroStageImg) {
        if (typeof gsap !== 'undefined') {
          gsap.to(heroStageImg, {
            opacity: 0,
            scale: 0.94,
            duration: 0.2,
            onComplete: () => {
              heroStageImg.src = prod.image;
              gsap.to(heroStageImg, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
            }
          });
        } else {
          heroStageImg.src = prod.image;
        }
      }
    });
  });

  if (pmAdd) {
    pmAdd.addEventListener('click', () => {
      if (activeProductId) {
        addToCart(activeProductId);
        closeAllModals();
      }
    });
  }

  // Search Modal
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  const renderSearch = (query) => {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    const matches = Object.values(PRODUCTS).filter((p) =>
      !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    );

    if (!matches.length) {
      searchResults.innerHTML = '<p class="cart-empty">No fragrances matched your search.</p>';
      return;
    }

    searchResults.innerHTML = matches.map((p) => `
      <button type="button" class="search-hit" data-search-pick="${p.id}">
        <img src="${p.image}" alt="${p.name}" />
        <div>
          <strong>${p.name}</strong><br />
          <small>${p.category} · $${p.price}</small>
        </div>
      </button>
    `).join('');
  };

  document.querySelectorAll('[data-open-search]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!searchModal) return;
      searchModal.hidden = false;
      renderSearch('');
      setTimeout(() => searchInput && searchInput.focus(), 50);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
  }

  if (searchResults) {
    searchResults.addEventListener('click', (e) => {
      const hit = e.target.closest('[data-search-pick]');
      if (!hit) return;
      const id = hit.getAttribute('data-search-pick');
      closeAllModals();
      openQuickView(id);
    });
  }

  // Info / Legal Modal
  const infoModal = document.getElementById('info-modal');
  const infoTitle = document.getElementById('info-title');
  const infoBody = document.getElementById('info-body');

  document.querySelectorAll('[data-info-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = INFO[btn.getAttribute('data-info-modal')];
      if (!data || !infoModal) return;
      infoTitle.textContent = data.title;
      infoBody.innerHTML = data.html;
      infoModal.hidden = false;
    });
  });

  // Shopping Bag State & Drawer
  const cartDrawer = document.getElementById('cart-drawer');
  const cartItemsEl = document.getElementById('cart-items');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartCountEls = document.querySelectorAll('[data-cart-count]');
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutMsg = document.getElementById('checkout-msg');

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('hushe_bag') || '[]');
  } catch {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem('hushe_bag', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.hidden = false;
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.hidden = true;
    if (checkoutMsg) checkoutMsg.hidden = true;
  }

  function addToCart(id) {
    if (!PRODUCTS[id]) return;
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, qty: 1 });
    }
    saveCart();
    renderCart();
    openCart();
  }

  function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCountEls.forEach((el) => { el.textContent = String(totalQty); });
    const bagBtn = document.querySelector('[data-open-cart]');
    if (bagBtn) bagBtn.setAttribute('aria-label', `Shopping bag, ${totalQty} items`);

    if (!cartItemsEl || !cartSubtotalEl) return;

    if (!cart.length) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your HUSHÉ bag is currently empty.</p>';
      cartSubtotalEl.textContent = '$0';
      return;
    }

    let subtotal = 0;
    cartItemsEl.innerHTML = cart.map((item) => {
      const prod = PRODUCTS[item.id];
      if (!prod) return '';
      subtotal += prod.price * item.qty;
      return `
        <div class="cart-item">
          <img src="${prod.image}" alt="${prod.name}" />
          <div>
            <h3 class="cart-item__name">${prod.name}</h3>
            <span class="cart-item__price">$${prod.price} · 100 ML</span>
            <div class="cart-item__qty">
              <button type="button" data-qty-dec="${prod.id}" aria-label="Decrease quantity">-</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-inc="${prod.id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button type="button" class="cart-item__remove" data-qty-del="${prod.id}">Remove</button>
        </div>
      `;
    }).join('');

    cartSubtotalEl.textContent = `$${subtotal}`;
  }

  if (cartItemsEl) {
    cartItemsEl.addEventListener('click', (e) => {
      const dec = e.target.closest('[data-qty-dec]');
      const inc = e.target.closest('[data-qty-inc]');
      const del = e.target.closest('[data-qty-del]');

      if (dec) {
        const id = dec.getAttribute('data-qty-dec');
        const item = cart.find((i) => i.id === id);
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
        }
      } else if (inc) {
        const id = inc.getAttribute('data-qty-inc');
        const item = cart.find((i) => i.id === id);
        if (item) item.qty += 1;
      } else if (del) {
        const id = del.getAttribute('data-qty-del');
        cart = cart.filter((i) => i.id !== id);
      } else {
        return;
      }

      saveCart();
      renderCart();
    });
  }

  document.querySelectorAll('[data-open-cart]').forEach((btn) => btn.addEventListener('click', openCart));
  document.querySelectorAll('[data-close-cart]').forEach((btn) => btn.addEventListener('click', closeCart));

  if (checkoutBtn && checkoutMsg) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length) checkoutMsg.hidden = false;
    });
  }
})();
