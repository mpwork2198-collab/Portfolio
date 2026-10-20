// ===================== APP =====================

(function () {
  'use strict';

  // ——— Navbar scroll behavior ———
  const navbar = document.getElementById('navbar');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  let navbarFrame = 0;
  window.addEventListener('scroll', () => {
    if (navbarFrame) return;
    navbarFrame = window.requestAnimationFrame(() => {
      navbarFrame = 0;
      navbar.classList.toggle('navbar-scrolled', window.scrollY > 16);
    });
  }, { passive: true });

  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', String(!open));
  });

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // ——— Scroll reveal ———
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  function observeReveal() {
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }

  // ——— Pill component ———
  function renderPills(pills) {
    return pills.map(p => `<span class="pill bg-primary-50 text-primary-700">${p}</span>`).join('');
  }

  function renderBulletList(items, bulletClass) {
    return items.map(item => `
      <li class="text-sm text-neutral-500 leading-relaxed flex gap-2">
        <span class="mt-1.5 w-1.5 h-1.5 rounded-full ${bulletClass} flex-shrink-0"></span>
        ${item}
      </li>
    `).join('');
  }

  // ——— Case Study Cards ———
  const caseGrid = document.querySelector('#work .grid');

  function renderCaseCards() {
    const fragment = document.createDocumentFragment();
    DB.caseStudies.forEach((cs, i) => {
      const card = document.createElement('div');
      const imageOnLeft = i % 2 === 1;
      const galleryImages = cs.cardImages.map((image, imageIndex) => `
        <div class="relative overflow-hidden rounded-xl bg-neutral-100 ${imageIndex === 0 ? 'col-span-2 h-[260px] md:h-[320px]' : 'h-[150px] md:h-[200px]'}">
          <img src="${image}" alt="${cs.title} — preview ${imageIndex + 1}" loading="lazy" decoding="async"
               class="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105" />
        </div>
      `).join('');
      card.className = `case-card bg-white rounded-2xl border border-neutral-200 overflow-hidden cursor-pointer reveal flex flex-col lg:flex-row${imageOnLeft ? '-reverse' : ''}`;
      card.style.transitionDelay = `${i * 0.08}s`;
      card.dataset.caseId = cs.id;
      card.innerHTML = `
        <div class="p-6 flex flex-col justify-center gap-4 lg:w-1/3 lg:flex-none">
          <div class="flex flex-wrap gap-1.5">${renderPills(cs.pills)}</div>
          <h3 class="text-base font-semibold text-neutral-900 leading-snug">${cs.title}</h3>
          <p class="text-sm text-neutral-400 leading-relaxed">${cs.tagline}</p>
          <div class="text-xs font-medium text-neutral-500">${cs.role}</div>
            <button class="card-cta text-xs font-semibold text-primary-600 border border-primary-200 px-3 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap">
              View Case Study
            </button>
        </div>
        <div class="grid grid-cols-2 gap-3 p-3 lg:w-2/3 lg:flex-none">
          ${galleryImages}
        </div>
      `;
      fragment.appendChild(card);
    });
    caseGrid.appendChild(fragment);
  }

  caseGrid.addEventListener('click', event => {
    const card = event.target.closest('.case-card');
    if (card) openCaseModal(card.dataset.caseId);
  });

  // ——— Case Study Modal ———
  let currentModalIndex = 0;
  const caseModal = document.getElementById('case-modal');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const modalPrev = document.getElementById('modal-prev');
  const modalNext = document.getElementById('modal-next');
  const modalCounter = document.getElementById('modal-counter');

  function openCaseModal(id) {
    const idx = DB.caseStudies.findIndex(cs => cs.id === id);
    if (idx === -1) return;
    currentModalIndex = idx;
    renderModalContent(idx);
    caseModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function renderModalContent(idx) {
    const cs = DB.caseStudies[idx];
    modalCounter.textContent = `${idx + 1} / ${DB.caseStudies.length}`;
    modalPrev.disabled = idx === 0;
    modalNext.disabled = idx === DB.caseStudies.length - 1;

    const processHTML = cs.process.map(p => `
      <div class="flex gap-4">
        <div class="flex-shrink-0 w-7 h-7 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center text-xs font-semibold text-primary-600">${p.step}</div>
        <div class="pb-5">
          <div class="text-sm font-semibold text-neutral-900 mb-1">${p.label}</div>
          <p class="text-sm text-neutral-500 leading-relaxed">${p.desc}</p>
        </div>
      </div>
    `).join('');

    const issuesHTML = renderBulletList(cs.problem.issues, 'bg-red-400');
    const outcomeHTML = renderBulletList(cs.outcome, 'bg-green-400');

    const galleryHTML = cs.galleryImages.map(({ image, title }) => `
      <figure class="space-y-3">
        <figcaption class="text-sm font-medium text-neutral-600">${title}</figcaption>
        <img src="${image}" alt="${title}" class="w-full h-auto rounded-xl bg-neutral-100 border" loading="lazy" decoding="async" />
      </figure>
    `).join('');

    modalBody.innerHTML = `
      <div class="h-52 overflow-hidden rounded-t-2xl bg-neutral-100 border-b border-neutral-200">
        <img src="${cs.image}" alt="${cs.title}" class="w-full h-full object-cover object-top" loading="eager" />
      </div>
      <div class="p-7">
        <div class="flex flex-wrap gap-1.5 mb-4">${renderPills(cs.pills)}</div>
        <h2 class="text-xl font-semibold text-neutral-900 mb-1">${cs.title}</h2>
        <div class="flex flex-wrap gap-4 text-xs text-neutral-400 font-medium mb-6">
          <span>Role: <span class="text-neutral-600">${cs.role}</span></span>
          <span>Industry: <span class="text-neutral-600">${cs.industry}</span></span>
          
        </div>

        <div class="space-y-7">
          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">Overview</h4>
            <p class="text-sm text-neutral-600 leading-relaxed">${cs.overview}</p>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">The Challenge</h4>
            <p class="text-sm text-neutral-600 leading-relaxed mb-3">${cs.problem.intro}</p>
            <ul class="space-y-2">${issuesHTML}</ul>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">The Approach</h4>
            <div class="space-y-0">${processHTML}</div>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">Gallery</h4>
            <div class="space-y-5">${galleryHTML}</div>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">Outcome</h4>
            <ul class="space-y-2">${outcomeHTML}</ul>
          </div>

          <div class="bg-neutral-50 border border-neutral-200 rounded-xl p-5">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-2">Reflection</h4>
            <p class="text-sm text-neutral-600 leading-relaxed italic">"${cs.reflection}"</p>
          </div>
        </div>
      </div>
    `;

    modalBody.scrollTop = 0;
  }

  modalClose.addEventListener('click', closeCaseModal);
  caseModal.addEventListener('click', e => { if (e.target === caseModal) closeCaseModal(); });
  modalPrev.addEventListener('click', () => {
    if (currentModalIndex > 0) { currentModalIndex--; renderModalContent(currentModalIndex); }
  });
  modalNext.addEventListener('click', () => {
    if (currentModalIndex < DB.caseStudies.length - 1) { currentModalIndex++; renderModalContent(currentModalIndex); }
  });

  function closeCaseModal() {
    caseModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeCaseModal();
      closeVisualModal();
    }
  });

  // ——— Visual Works Bento ———
  const bentoGrid = document.getElementById('bento-grid');
  let visualWorksInDisplayOrder = [];
  const visualWorksByUrl = new Map(DB.visualWorks.map(item => [item.url, item]));
  const visualElementsByUrl = new Map();
  const visualWorkGroups = [];
  const desktopGridMedia = window.matchMedia('(min-width: 768px)');

  function getTileSpan(item) {
    const match = /^(\d+)x(\d+)$/.exec(item.span);
    if (!match) throw new Error(`Invalid grid span "${item.span}" for ${item.url}`);
    const columns = Number(match[1]);
    const rows = Number(match[2]);
    if (columns < 1 || rows < 1) throw new Error(`Invalid grid span "${item.span}" for ${item.url}`);
    return { columns, rows };
  }

  function placeVisualWorks(container, items) {
    const columnCount = desktopGridMedia.matches ? 12 : 6;
    const occupiedRows = [];
    const placements = [];
    let lastRow = 0;

    items.forEach(item => {
      const { columns, rows } = getTileSpan(item);
      if (columns > columnCount) {
        throw new Error(`Grid span "${item.span}" is wider than the ${columnCount}-column layout for ${item.url}`);
      }
      const element = visualElementsByUrl.get(item.url);
      if (!element) throw new Error(`Gallery tile not found for ${item.url}`);
      let placed = false;

      for (let row = 0; !placed; row++) {
        for (let column = 0; column <= columnCount - columns; column++) {
          const columnMask = ((1 << columns) - 1) << column;
          let available = true;
          for (let y = row; y < row + rows; y++) {
            if ((occupiedRows[y] || 0) & columnMask) {
              available = false;
              break;
            }
          }

          if (!available) continue;
          for (let y = row; y < row + rows; y++) {
            occupiedRows[y] = (occupiedRows[y] || 0) | columnMask;
          }
          element.style.gridColumn = `${column + 1} / span ${columns}`;
          element.style.gridRow = `${row + 1} / span ${rows}`;
          lastRow = Math.max(lastRow, row + rows);
          placements.push({ item, row, column });
          placed = true;
          break;
        }
      }
    });

    container.style.gridTemplateRows = `repeat(${lastRow}, calc((100cqi - ${columnCount === 12 ? 176 : 60}px) / ${columnCount}))`;
    placements.sort((a, b) => a.row - b.row || a.column - b.column);
    return placements.map(({ item }) => item);
  }

  function renderBentoItems(container, items) {
    const fragment = document.createDocumentFragment();
    items.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'bento-item relative rounded-xl overflow-hidden bg-neutral-200 reveal';
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `View ${item.title} (${item.category})`);
      el.style.transitionDelay = `${(i % 4) * 0.06}s`;
      el.dataset.url = item.url;
      el.innerHTML = `
        <img src="${item.url}" alt="${item.title}" loading="lazy" decoding="async"
             class="w-full h-full object-cover" width="600" height="400" />
        <div class="bento-overlay absolute inset-0 bg-gradient-to-t from-neutral-900/80 via-transparent to-transparent opacity-0 flex items-end p-4">
          <div>
            <div class="text-white text-sm font-semibold leading-tight">${item.title}</div>
            <div class="text-white/60 text-xs mt-0.5">${item.category}</div>
          </div>
        </div>
      `;
      visualElementsByUrl.set(item.url, el);
      fragment.appendChild(el);
    });
    container.appendChild(fragment);
    return placeVisualWorks(container, items);
  }

  function initBento() {
    const groupedItems = new Map();
    DB.visualWorks.forEach(item => {
      if (!groupedItems.has(item.category)) groupedItems.set(item.category, []);
      groupedItems.get(item.category).push(item);
    });

    const fragment = document.createDocumentFragment();
    visualWorksInDisplayOrder = [];

    groupedItems.forEach((items, category) => {
      const section = document.createElement('section');
      section.className = 'reveal';
      section.innerHTML = `
        <h3 class="text-xl font-semibold text-neutral-900 mb-5">${category}</h3>
        <div class="visual-works-grid"></div>
      `;
      const grid = section.querySelector('.visual-works-grid');
      visualWorksInDisplayOrder.push(...renderBentoItems(grid, items));
      visualWorkGroups.push({ grid, items });
      fragment.appendChild(section);
    });
    bentoGrid.appendChild(fragment);
  }

  desktopGridMedia.addEventListener('change', () => {
    visualWorksInDisplayOrder = [];
    visualWorkGroups.forEach(({ grid, items }) => {
      visualWorksInDisplayOrder.push(...placeVisualWorks(grid, items));
    });
  });

  bentoGrid.addEventListener('click', event => {
    const tile = event.target.closest('.bento-item');
    if (!tile) return;
    const item = visualWorksByUrl.get(tile.dataset.url);
    if (item) openVisualModal(item);
  });

  bentoGrid.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const tile = event.target.closest('.bento-item');
    if (!tile) return;
    event.preventDefault();
    const item = visualWorksByUrl.get(tile.dataset.url);
    if (item) openVisualModal(item);
  });

  // ——— Visual Works Modal ———
  const visualModal = document.getElementById('visual-modal');
  const visualModalImg = document.getElementById('visual-modal-img');
  const visualModalTitle = document.getElementById('visual-modal-title');
  const visualModalCategory = document.getElementById('visual-modal-category');
  const visualModalClose = document.getElementById('visual-modal-close');
  const visualModalPrev = document.getElementById('visual-modal-prev');
  const visualModalNext = document.getElementById('visual-modal-next');
  let currentVisualIndex = 0;

  function updateVisualModal() {
    const currentItem = visualWorksInDisplayOrder[currentVisualIndex];
    if (!currentItem) return;
    visualModalImg.src = currentItem.url;
    visualModalImg.alt = currentItem.title;
    visualModalTitle.textContent = currentItem.title;
    visualModalCategory.textContent = currentItem.category;
    
    // Update button states
    visualModalPrev.disabled = currentVisualIndex === 0;
    visualModalNext.disabled = currentVisualIndex === visualWorksInDisplayOrder.length - 1;
  }

  function openVisualModal(item) {
    const itemIndex = visualWorksInDisplayOrder.indexOf(item);
    if (itemIndex === -1) return;
    currentVisualIndex = itemIndex;
    updateVisualModal();
    visualModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeVisualModal() {
    if (!visualModal.classList.contains('hidden')) {
      visualModal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  visualModalClose.addEventListener('click', closeVisualModal);
  visualModal.addEventListener('click', e => { if (e.target === visualModal) closeVisualModal(); });
  
  visualModalPrev.addEventListener('click', () => {
    if (currentVisualIndex > 0) {
      currentVisualIndex--;
      updateVisualModal();
    }
  });
  
  visualModalNext.addEventListener('click', () => {
    if (currentVisualIndex < visualWorksInDisplayOrder.length - 1) {
      currentVisualIndex++;
      updateVisualModal();
    }
  });

  // ——— Init ———
  renderCaseCards();
  initBento();
  observeReveal();

})();
