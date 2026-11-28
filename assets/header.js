/**
 * Site header behaviour: scroll shrink/hide, mega menu, mobile drawer, live search, cart badge.
 * Markup hooks live in sections/header.liquid (`data-*` attributes); state classes are `is-*`.
 * Safe to re-run: the Theme Editor re-renders the section, so each instance owns an AbortController.
 */
(() => {
  const SCROLL_SHRINK_AT = 8;
  const SCROLL_HIDE_AFTER = 260;
  const SCROLL_DELTA = 6;
  const MEGA_OPEN_DELAY = 140;
  const MEGA_CLOSE_DELAY = 260;
  const SEARCH_MIN_LENGTH = 2;
  const SEARCH_DEBOUNCE = 200;

  const $ = (selector, root) => root.querySelector(selector);
  const $$ = (selector, root) => [...root.querySelectorAll(selector)];

  class SiteHeader {
    constructor(root) {
      this.root = root;
      this.bar = $('[data-header]', root);
      this.scrim = $('[data-scrim]', root);
      this.drawer = $('[data-drawer]', root);
      this.searchPanel = $('[data-search-panel]', root);
      this.searchInput = $('[data-search-input]', root);
      this.searchResults = $('[data-search-results]', root);
      this.searchForm = this.searchInput?.closest('form');
      this.mega = $('[data-mega]', root);
      this.megaTrigger = $('[data-mega-trigger]', root);
      this.navShop = $('[data-nav-shop]', root);
      this.cartCount = $('[data-cart-count]', root);

      this.panel = null;
      this.megaOpen = false;
      this.lastY = window.scrollY;
      this.ticking = false;
      this.megaTimer = 0;
      this.megaIntent = 0;
      this.searchTimer = 0;
      this.searchRequest = null;
      this.opener = null;
      this.abort = new AbortController();

      this.bind();
      this.onScroll();
    }

    destroy() {
      this.abort.abort();
      this.searchRequest?.abort();
      clearTimeout(this.megaTimer);
      clearTimeout(this.megaIntent);
      clearTimeout(this.searchTimer);
      document.body.classList.remove('overflow-hidden');
    }

    bind() {
      const { signal } = this.abort;

      window.addEventListener(
        'scroll',
        () => {
          if (this.ticking) return;
          this.ticking = true;
          requestAnimationFrame(() => this.onScroll());
        },
        { passive: true, signal },
      );

      this.root.addEventListener('click', (event) => this.onClick(event), { signal });
      document.addEventListener('keydown', (event) => event.key === 'Escape' && this.closeAll(), { signal });
      document.addEventListener('cart:updated', (event) => this.setCartCount(event.detail?.item_count, true), { signal });

      this.searchInput?.addEventListener('input', () => this.queueSearch(), { signal });

      if (this.mega && this.navShop) {
        this.navShop.addEventListener('mouseenter', () => this.hoverMega(), { signal });
        this.navShop.addEventListener('mouseleave', () => this.leaveMega(), { signal });
        this.megaTrigger.addEventListener('click', () => this.closeMega(), { signal });
        this.megaTrigger.addEventListener(
          'focus',
          () => this.megaTrigger.matches(':focus-visible') && this.openMega(),
          { signal },
        );
        this.mega.addEventListener('mouseenter', () => clearTimeout(this.megaTimer), { signal });
        this.mega.addEventListener('mouseleave', () => this.delayCloseMega(), { signal });
        this.mega.addEventListener(
          'focusout',
          (event) => {
            const next = event.relatedTarget;
            if (!this.mega.contains(next) && next !== this.megaTrigger) this.delayCloseMega();
          },
          { signal },
        );
        this.mega.addEventListener('click', (event) => event.target.closest('a') && this.closeMega(), { signal });
        $$('[data-mega-link]', this.mega).forEach((link) => {
          link.addEventListener('mouseenter', () => this.showMegaPanel(link.dataset.megaLink), { signal });
          link.addEventListener('focus', () => this.showMegaPanel(link.dataset.megaLink), { signal });
        });
      }
    }

    onClick(event) {
      const trigger = event.target.closest('[data-header-action]');
      if (!trigger) return;

      switch (trigger.dataset.headerAction) {
        case 'open-menu':
          this.opener = trigger;
          this.setPanel('menu');
          break;
        case 'toggle-search':
          this.opener = trigger;
          this.setPanel(this.panel === 'search' ? null : 'search');
          break;
        case 'close-all':
          this.closeAll();
          break;
        case 'toggle-acc': {
          const item = trigger.parentElement;
          trigger.setAttribute('aria-expanded', String(item.classList.toggle('is-open')));
          break;
        }
        case 'suggest':
          this.searchInput.value = trigger.dataset.query;
          this.searchInput.focus();
          this.search();
          break;
      }
    }

    /* ---------- scroll: shrink + hide on scroll down ---------- */

    onScroll() {
      const y = window.scrollY;
      const delta = y - this.lastY;
      this.bar.classList.toggle('is-scrolled', y > SCROLL_SHRINK_AT);

      if (!this.panel && !this.megaOpen) {
        if (y > SCROLL_HIDE_AFTER && delta > SCROLL_DELTA) this.bar.classList.add('is-hidden');
        else if (delta < -SCROLL_DELTA || y <= SCROLL_HIDE_AFTER) this.bar.classList.remove('is-hidden');
      }

      if (Math.abs(delta) > SCROLL_DELTA) this.lastY = y;
      this.ticking = false;
    }

    /* ---------- panels: drawer + search ---------- */

    setPanel(name) {
      this.panel = name;
      this.drawer.classList.toggle('is-open', name === 'menu');
      this.searchPanel.classList.toggle('is-open', name === 'search');
      this.scrim.classList.toggle('is-on', Boolean(name));
      document.body.classList.toggle('overflow-hidden', name === 'menu');

      $$('[data-header-action="open-menu"]', this.root).forEach((button) =>
        button.setAttribute('aria-expanded', String(name === 'menu')),
      );
      $$('[data-header-action="toggle-search"]', this.root).forEach((button) =>
        button.setAttribute('aria-expanded', String(name === 'search')),
      );

      if (name) this.bar.classList.remove('is-hidden');
      if (name === 'menu') setTimeout(() => $('[data-header-action="close-all"]', this.drawer)?.focus(), 150);
      if (name === 'search') setTimeout(() => this.searchInput.focus(), 150);
    }

    closeAll() {
      const hadPanel = Boolean(this.panel);
      this.setPanel(null);
      this.closeMega();
      if (hadPanel) this.opener?.focus();
      this.opener = null;
    }

    /* ---------- mega menu ---------- */

    openMega() {
      clearTimeout(this.megaTimer);
      if (this.panel) return;
      this.megaOpen = true;
      this.mega.classList.add('is-open');
      this.megaTrigger.setAttribute('aria-expanded', 'true');
    }

    closeMega() {
      if (!this.mega) return;
      clearTimeout(this.megaIntent);
      this.megaOpen = false;
      this.mega.classList.remove('is-open');
      this.megaTrigger.setAttribute('aria-expanded', 'false');
    }

    hoverMega() {
      clearTimeout(this.megaTimer);
      clearTimeout(this.megaIntent);
      this.megaIntent = setTimeout(() => this.openMega(), MEGA_OPEN_DELAY);
    }

    leaveMega() {
      clearTimeout(this.megaIntent);
      this.delayCloseMega();
    }

    delayCloseMega() {
      clearTimeout(this.megaTimer);
      this.megaTimer = setTimeout(() => this.closeMega(), MEGA_CLOSE_DELAY);
    }

    showMegaPanel(index) {
      $$('[data-mega-link]', this.mega).forEach((link) => link.classList.toggle('is-on', link.dataset.megaLink === index));
      $$('[data-mega-panel]', this.mega).forEach((panel) => panel.classList.toggle('is-on', panel.dataset.megaPanel === index));
    }

    /* ---------- live search (Section Rendering API) ---------- */

    queueSearch() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.search(), SEARCH_DEBOUNCE);
    }

    async search() {
      const query = this.searchInput.value.trim();
      this.searchRequest?.abort();

      if (query.length < SEARCH_MIN_LENGTH) {
        this.searchResults.innerHTML = '';
        return;
      }

      this.searchRequest = new AbortController();
      const url = new URL(this.searchForm.dataset.predictiveUrl, window.location.origin);
      url.search = new URLSearchParams({
        q: query,
        section_id: 'predictive-search',
        'resources[type]': 'product',
        'resources[limit]': '5',
      });

      try {
        const response = await fetch(url, { signal: this.searchRequest.signal });
        if (!response.ok) throw new Error(`Predictive search failed: ${response.status}`);
        const html = new DOMParser().parseFromString(await response.text(), 'text/html');
        this.searchResults.innerHTML = $('[data-predictive-results]', html)?.innerHTML ?? '';
      } catch (error) {
        if (error.name !== 'AbortError') this.searchResults.innerHTML = '';
      }
    }

    /* ---------- cart badge ---------- */

    setCartCount(count, bump = false) {
      if (!this.cartCount || typeof count !== 'number') return;
      this.cartCount.textContent = count;
      this.cartCount.hidden = count === 0;
      if (bump && count > 0) {
        this.cartCount.classList.remove('animate-bump');
        void this.cartCount.offsetWidth;
        this.cartCount.classList.add('animate-bump');
      }
    }
  }

  let header = null;

  const init = () => {
    header?.destroy();
    const bar = document.querySelector('[data-header]');
    const root = bar?.closest('.shopify-section');
    header = root ? new SiteHeader(root) : null;
  };

  init();
  document.addEventListener('shopify:section:load', (event) => {
    if (event.target.querySelector?.('[data-header]')) init();
  });
  document.addEventListener('shopify:section:unload', (event) => {
    if (event.target.querySelector?.('[data-header]')) {
      header?.destroy();
      header = null;
    }
  });
})();
