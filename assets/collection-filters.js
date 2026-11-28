/**
 * Collection toolbar: filter dropdowns (product type, flavor, price), sort, applied chips and a client-side pager.
 * Products are server-rendered with `data-*` attributes (see sections/main-collection.liquid); this script
 * only shows, hides and reorders them, and mirrors the state in the URL (?type=&flavor=&price=&sort=&pg=).
 */
(() => {
  const $ = (selector, root) => root.querySelector(selector);
  const $$ = (selector, root) => [...root.querySelectorAll(selector)];
  const FILTER_KEYS = ['type', 'flavor', 'price'];

  class CollectionFilters {
    constructor(root) {
      this.root = root;
      this.grid = $('[data-product-grid]', root);
      this.applied = $('[data-applied]', root);
      this.pager = $('[data-pager]', root);
      this.empty = $('[data-empty]', root);
      this.resultCount = $('[data-result-count]', root);
      this.sortSelect = $('[data-sort]', root);
      this.perPage = Number(root.dataset.perPage) || 6;
      this.abort = new AbortController();

      this.items = $$('[data-product]', root).map((element, index) => ({
        element,
        index,
        type: element.dataset.type,
        flavors: element.dataset.flavors ? element.dataset.flavors.split('||') : [],
        price: Number(element.dataset.price),
        title: element.dataset.title,
      }));

      this.state = { type: new Set(), flavor: new Set(), price: new Set(), sort: 'featured', page: 1 };
      this.readUrl();
      this.syncControls();
      this.fillCounts();
      this.bind();
      this.render({ animate: false });
    }

    destroy() {
      this.abort.abort();
    }

    /* ---------- state <-> URL ---------- */

    readUrl() {
      const params = new URLSearchParams(window.location.search);
      FILTER_KEYS.forEach((key) => params.getAll(key).forEach((value) => this.state[key].add(value)));
      const sort = params.get('sort');
      if (sort && this.sortSelect && $(`option[value="${sort}"]`, this.sortSelect)) this.state.sort = sort;
      this.state.page = Math.max(1, Number(params.get('pg')) || 1);
    }

    writeUrl() {
      const params = new URLSearchParams(window.location.search);
      [...FILTER_KEYS, 'sort', 'pg'].forEach((key) => params.delete(key));
      FILTER_KEYS.forEach((key) => this.state[key].forEach((value) => params.append(key, value)));
      if (this.state.sort !== 'featured') params.set('sort', this.state.sort);
      if (this.state.page > 1) params.set('pg', this.state.page);
      const query = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''));
    }

    syncControls() {
      $$('[data-filter]', this.root).forEach((input) => {
        input.checked = this.state[input.dataset.filter].has(input.value);
      });
      if (this.sortSelect) this.sortSelect.value = this.state.sort;
    }

    /* ---------- events ---------- */

    bind() {
      const { signal } = this.abort;

      this.root.addEventListener('change', (event) => this.onChange(event), { signal });
      this.root.addEventListener('click', (event) => this.onClick(event), { signal });
      document.addEventListener(
        'click',
        (event) => {
          if (!event.target.closest('[data-filter-group]')) this.closeDropdowns();
        },
        { signal },
      );
      document.addEventListener(
        'keydown',
        (event) => {
          if (event.key !== 'Escape') return;
          const open = $('[data-filter-group].is-open', this.root);
          if (!open) return;
          this.closeDropdowns();
          $('[data-dd-toggle]', open).focus();
        },
        { signal },
      );
    }

    onChange(event) {
      const target = event.target;
      if (target.matches('[data-filter]')) {
        const set = this.state[target.dataset.filter];
        if (target.checked) set.add(target.value);
        else set.delete(target.value);
        this.state.page = 1;
        this.render();
      } else if (target.matches('[data-sort]')) {
        this.state.sort = target.value;
        this.state.page = 1;
        this.render();
      }
    }

    onClick(event) {
      const toggle = event.target.closest('[data-dd-toggle]');
      if (toggle) {
        const group = toggle.closest('[data-filter-group]');
        const willOpen = !group.classList.contains('is-open');
        this.closeDropdowns();
        if (willOpen) {
          group.classList.add('is-open');
          toggle.setAttribute('aria-expanded', 'true');
        }
        return;
      }

      const remove = event.target.closest('[data-remove-key]');
      if (remove) {
        this.state[remove.dataset.removeKey].delete(remove.dataset.removeValue);
        this.state.page = 1;
        this.syncControls();
        this.render();
        return;
      }

      if (event.target.closest('[data-clear-filters]')) {
        FILTER_KEYS.forEach((key) => this.state[key].clear());
        this.state.page = 1;
        this.syncControls();
        this.render();
        return;
      }

      const page = event.target.closest('[data-page]');
      if (page && !page.disabled) {
        this.state.page = Number(page.dataset.page);
        this.render({ scroll: true });
      }
    }

    closeDropdowns() {
      $$('[data-filter-group].is-open', this.root).forEach((group) => {
        group.classList.remove('is-open');
        $('[data-dd-toggle]', group).setAttribute('aria-expanded', 'false');
      });
    }

    /* ---------- filtering ---------- */

    matches(item, skip) {
      const { type, flavor, price } = this.state;
      if (skip !== 'type' && type.size && !type.has(item.type)) return false;
      if (skip !== 'flavor' && flavor.size && !item.flavors.some((value) => flavor.has(value))) return false;
      if (skip !== 'price' && price.size && ![...price].some((range) => this.inRange(item.price, range))) return false;
      return true;
    }

    inRange(cents, range) {
      const [min, max] = range.split('-');
      return cents >= Number(min) && (max === '' || cents < Number(max));
    }

    sorted(list) {
      const items = [...list];
      switch (this.state.sort) {
        case 'price-asc':
          return items.sort((a, b) => a.price - b.price);
        case 'price-desc':
          return items.sort((a, b) => b.price - a.price);
        case 'name-asc':
          return items.sort((a, b) => a.title.localeCompare(b.title));
        default:
          return items.sort((a, b) => a.index - b.index);
      }
    }

    fillCounts() {
      $$('[data-filter]', this.root).forEach((input) => {
        const key = input.dataset.filter;
        const count = this.items.filter((item) => {
          if (key === 'type') return item.type === input.value;
          if (key === 'flavor') return item.flavors.includes(input.value);
          return this.inRange(item.price, input.value);
        }).length;
        $('[data-count]', input.parentElement).textContent = count;
      });
    }

    /* ---------- rendering ---------- */

    render({ animate = true, scroll = false } = {}) {
      const matching = this.sorted(this.items.filter((item) => this.matches(item)));
      const pages = Math.max(1, Math.ceil(matching.length / this.perPage));
      this.state.page = Math.min(this.state.page, pages);

      const start = (this.state.page - 1) * this.perPage;
      const visible = new Set(matching.slice(start, start + this.perPage));
      const others = this.items.filter((item) => !matching.includes(item));
      this.grid.append(...matching.map((item) => item.element), ...others.map((item) => item.element));
      this.items.forEach((item) => {
        item.element.hidden = !visible.has(item);
      });

      this.grid.hidden = matching.length === 0;
      this.empty.hidden = matching.length > 0;
      const label = matching.length === 1 ? this.root.dataset.labelOne : this.root.dataset.labelOther;
      this.resultCount.textContent = matching.length ? label.replace('[n]', matching.length) : '';

      this.renderSelectedCounts();
      this.renderApplied();
      this.renderPager(pages);
      this.writeUrl();

      if (animate && matching.length) {
        this.grid.classList.remove('animate-page-in');
        void this.grid.offsetWidth;
        this.grid.classList.add('animate-page-in');
      }
      if (scroll) this.root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    renderSelectedCounts() {
      $$('[data-filter-group]', this.root).forEach((group) => {
        const size = this.state[group.dataset.filterGroup].size;
        const badge = $('[data-selected-count]', group);
        badge.hidden = size === 0;
        badge.textContent = size;
      });
    }

    renderApplied() {
      const chipTemplate = $('[data-chip-template]', this.root);
      const chips = [];

      FILTER_KEYS.forEach((key) => {
        this.state[key].forEach((value) => {
          const input = $$('[data-filter]', this.root).find(
            (candidate) => candidate.dataset.filter === key && candidate.value === value,
          );
          const text = input
            ? [...input.closest('label').childNodes]
                .filter((node) => node.nodeType === Node.TEXT_NODE)
                .map((node) => node.textContent)
                .join('')
                .trim()
            : value;
          const chip = chipTemplate.content.firstElementChild.cloneNode(true);
          $('[data-chip-label]', chip).textContent = text;
          chip.setAttribute('aria-label', chip.dataset.removeAria.replace('[label]', text));
          chip.dataset.removeKey = key;
          chip.dataset.removeValue = value;
          chips.push(chip);
        });
      });

      if (chips.length) chips.push($('[data-clear-template]', this.root).content.firstElementChild.cloneNode(true));
      this.applied.replaceChildren(...chips);
    }

    renderPager(pages) {
      this.pager.hidden = pages <= 1;
      if (pages <= 1) {
        this.pager.replaceChildren();
        return;
      }

      const template = $('[data-page-template]', this.root).content.firstElementChild;
      const arrow = $('[data-arrow-template]', this.root).innerHTML;
      const makeButton = (page, { current = false, disabled = false } = {}) => {
        const button = template.cloneNode(true);
        button.dataset.page = page;
        button.disabled = disabled;
        button.classList.toggle('is-on', current);
        if (current) button.setAttribute('aria-current', 'page');
        return button;
      };

      const previous = makeButton(this.state.page - 1, { disabled: this.state.page === 1 });
      previous.innerHTML = arrow;
      previous.classList.add('rotate-180');
      previous.setAttribute('aria-label', $('[data-prev-aria]', this.root).innerHTML.trim());

      const next = makeButton(this.state.page + 1, { disabled: this.state.page === pages });
      next.innerHTML = arrow;
      next.setAttribute('aria-label', $('[data-next-aria]', this.root).innerHTML.trim());

      const numbers = Array.from({ length: pages }, (_, index) => {
        const button = makeButton(index + 1, { current: this.state.page === index + 1 });
        button.textContent = index + 1;
        button.setAttribute('aria-label', template.dataset.pageAria.replace('[n]', index + 1));
        return button;
      });

      this.pager.replaceChildren(previous, ...numbers, next);
    }
  }

  let instance = null;
  const init = () => {
    instance?.destroy();
    const root = document.querySelector('[data-collection]');
    instance = root ? new CollectionFilters(root) : null;
  };

  init();
  document.addEventListener('shopify:section:load', (event) => {
    if (event.target.querySelector?.('[data-collection]')) init();
  });
  document.addEventListener('shopify:section:unload', (event) => {
    if (event.target.querySelector?.('[data-collection]')) {
      instance?.destroy();
      instance = null;
    }
  });
})();
