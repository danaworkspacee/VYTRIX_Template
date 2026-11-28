/**
 * Product page: option pills -> variant, price and availability, gallery with zoom, quantity stepper,
 * AJAX add to cart, sticky buy bar and tabs. Markup hooks live in sections/main-product.liquid (`data-*`).
 * "Buy it now" submits the form natively (name="checkout"), so Shopify redirects to checkout.
 */
(() => {
  const $ = (selector, root) => root.querySelector(selector);
  const $$ = (selector, root) => [...root.querySelectorAll(selector)];
  const FADE_MS = 220;
  const ADDED_MS = 1600;

  class ProductSection {
    constructor(root) {
      this.root = root;
      this.scope = root.closest('.shopify-section') ?? root;
      this.data = JSON.parse($('[data-product-json]', this.scope).textContent);
      this.form = $('[data-product-form]', root);
      this.idInput = $('[data-variant-id]', root);
      this.priceEl = $('[data-price]', root);
      this.stickyBar = $('[data-sticky-bar]', this.scope);
      this.stickyPrice = $('[data-sticky-price]', this.scope);
      this.addButtons = [$('[data-add-to-cart]', root), $('[data-sticky-add]', this.scope)].filter(Boolean);
      this.errorEl = $('[data-form-error]', root);
      this.qtyInput = $('[data-qty-input]', root);
      this.maxQty = Number(root.dataset.maxQuantity) || 10;
      this.galleryMain = $('[data-gallery-main]', root);
      this.galleryImage = $('[data-gallery-image]', root);
      this.thumbs = $$('[data-gallery-thumb]', root);
      this.addedTimer = 0;
      this.fadeTimer = 0;
      this.abort = new AbortController();
      this.currentVariant = null;

      this.bind();
      this.initTabs();
      this.initSticky();
      this.update();
    }

    destroy() {
      this.abort.abort();
      this.stickyObserver?.disconnect();
      clearTimeout(this.addedTimer);
      clearTimeout(this.fadeTimer);
    }

    bind() {
      const { signal } = this.abort;

      this.root.addEventListener('change', (event) => event.target.matches('[data-option]') && this.update({ fromOption: true }), { signal });
      this.root.addEventListener('click', (event) => this.onClick(event), { signal });
      this.form.addEventListener('submit', (event) => this.onSubmit(event), { signal });
      this.qtyInput?.addEventListener('change', () => this.setQuantity(this.qtyInput.value), { signal });
      this.stickyBar?.addEventListener('click', (event) => {
        if (event.target.closest('[data-sticky-add]')) this.form.requestSubmit(this.addButtons[0]);
      }, { signal });

      if (this.galleryMain && this.galleryImage) {
        this.galleryMain.addEventListener('pointermove', (event) => {
          const rect = this.galleryMain.getBoundingClientRect();
          this.galleryImage.style.setProperty('--zx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
          this.galleryImage.style.setProperty('--zy', `${((event.clientY - rect.top) / rect.height) * 100}%`);
        }, { signal });
      }
    }

    onClick(event) {
      const step = event.target.closest('[data-qty-step]');
      if (step) {
        this.setQuantity(Number(this.qtyInput.value) + Number(step.dataset.qtyStep));
        return;
      }
      const thumb = event.target.closest('[data-gallery-thumb]');
      if (thumb) this.showMedia(thumb);
    }

    /* ---------- variant ---------- */

    selectedOptions() {
      const groups = {};
      $$('[data-option]:checked', this.root).forEach((input) => {
        groups[input.dataset.option] = input.value;
      });
      return Object.keys(groups).sort((a, b) => a - b).map((key) => groups[key]);
    }

    findVariant() {
      const options = this.selectedOptions();
      if (!options.length) return this.data.variants[0];
      return this.data.variants.find((variant) => variant.options.every((value, index) => value === options[index]));
    }

    update({ fromOption = false } = {}) {
      const variant = this.findVariant();
      const options = this.selectedOptions();
      this.currentVariant = variant;

      $$('[data-option-label]', this.root).forEach((label) => {
        label.textContent = options[Number(label.dataset.optionLabel)];
      });
      if (!variant) {
        this.setAddState({ available: false, label: this.data.labels.soldOut });
        return;
      }

      this.idInput.value = variant.id;
      this.priceEl.textContent = variant.price;
      if (this.stickyPrice) this.stickyPrice.textContent = `${options.length ? `${options.join(' / ')} · ` : ''}${variant.price}`;
      this.setAddState({ available: variant.available, label: variant.available ? this.data.labels.add : this.data.labels.soldOut });

      if (fromOption) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState(null, '', url);
        const thumb = variant.media && this.thumbs.find((candidate) => Number(candidate.dataset.mediaId) === variant.media);
        if (thumb) this.showMedia(thumb);
      }
    }

    setAddState({ available, label }) {
      [...this.addButtons, $('[data-buy-now]', this.root)].filter(Boolean).forEach((button) => {
        button.disabled = !available;
      });
      this.addButtons.forEach((button) => {
        $('[data-button-label]', button).textContent = label;
      });
      this.idInput.disabled = !available;
    }

    setQuantity(value) {
      const quantity = Math.min(this.maxQty, Math.max(1, Math.round(Number(value)) || 1));
      this.qtyInput.value = quantity;
    }

    /* ---------- gallery ---------- */

    showMedia(thumb) {
      if (!this.galleryImage || thumb.classList.contains('is-on')) return;
      this.thumbs.forEach((candidate) => {
        const on = candidate === thumb;
        candidate.classList.toggle('is-on', on);
        candidate.setAttribute('aria-pressed', String(on));
      });
      this.galleryImage.classList.add('opacity-0');
      clearTimeout(this.fadeTimer);
      this.fadeTimer = setTimeout(() => {
        this.galleryImage.src = thumb.dataset.src;
        this.galleryImage.srcset = thumb.dataset.srcset;
        this.galleryImage.alt = thumb.dataset.alt;
        this.galleryImage.classList.remove('opacity-0');
      }, FADE_MS);
    }

    /* ---------- add to cart ---------- */

    async onSubmit(event) {
      if (event.submitter?.hasAttribute('data-buy-now')) return;
      event.preventDefault();
      if (!this.currentVariant?.available) return;

      const body = new FormData(this.form);
      [...body.keys()].filter((key) => key.startsWith('option-')).forEach((key) => body.delete(key));
      this.errorEl.hidden = true;
      this.addButtons.forEach((button) => button.setAttribute('aria-busy', 'true'));

      try {
        const response = await fetch(window.Shopify?.routes?.root ? `${window.Shopify.routes.root}cart/add.js` : '/cart/add.js', {
          method: 'POST',
          body,
          headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!response.ok) throw new Error(`Add to cart failed: ${response.status}`);

        const cart = await (await fetch('/cart.js', { headers: { Accept: 'application/json' } })).json();
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: { item_count: cart.item_count, cart } }));
        this.flashAdded();
      } catch (error) {
        this.errorEl.hidden = false;
        this.addButtons.forEach((button) => {
          button.classList.remove('animate-shake');
          void button.offsetWidth;
          button.classList.add('animate-shake');
        });
      } finally {
        this.addButtons.forEach((button) => button.removeAttribute('aria-busy'));
      }
    }

    flashAdded() {
      this.addButtons.forEach((button) => {
        button.classList.add('is-added');
        $('[data-button-label]', button).textContent = this.data.labels.added;
      });
      clearTimeout(this.addedTimer);
      this.addedTimer = setTimeout(() => {
        this.addButtons.forEach((button) => button.classList.remove('is-added'));
        this.update();
      }, ADDED_MS);
    }

    /* ---------- sticky buy bar ---------- */

    initSticky() {
      if (!this.stickyBar || !('IntersectionObserver' in window)) return;
      this.stickyObserver = new IntersectionObserver(([entry]) => {
        this.stickyBar.classList.toggle('is-on', !entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      this.stickyObserver.observe(this.addButtons[0]);
    }

    /* ---------- tabs ---------- */

    initTabs() {
      const tabs = $$('[data-tab]', this.root);
      if (!tabs.length) return;
      const panels = $$('[data-tab-panel]', this.root);
      const { signal } = this.abort;

      const select = (tab, { focus = false } = {}) => {
        tabs.forEach((candidate) => {
          const on = candidate === tab;
          candidate.classList.toggle('is-on', on);
          candidate.setAttribute('aria-selected', String(on));
          candidate.tabIndex = on ? 0 : -1;
        });
        panels.forEach((panel) => {
          const on = panel.dataset.tabPanel === tab.dataset.tab;
          panel.hidden = !on;
          if (on) {
            panel.classList.remove('animate-page-in');
            void panel.offsetWidth;
            panel.classList.add('animate-page-in');
          }
        });
        if (focus) tab.focus();
      };

      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => select(tab), { signal });
        tab.addEventListener('keydown', (event) => {
          const last = tabs.length - 1;
          const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          select(tabs[next], { focus: true });
        }, { signal });
      });
      select(tabs[0]);
    }
  }

  let instance = null;
  const init = () => {
    instance?.destroy();
    const root = document.querySelector('[data-product-section]');
    instance = root ? new ProductSection(root) : null;
  };

  init();
  document.addEventListener('shopify:section:load', (event) => {
    if (event.target.querySelector?.('[data-product-section]')) init();
  });
  document.addEventListener('shopify:section:unload', (event) => {
    if (event.target.querySelector?.('[data-product-section]')) {
      instance?.destroy();
      instance = null;
    }
  });
})();
