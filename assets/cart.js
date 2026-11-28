/**
 * Cart drawer: opens from the header bag and after add to cart, re-renders through the
 * Section Rendering API and edits quantities with /cart/change.js. Markup lives in sections/cart-drawer.liquid.
 */
(() => {
  if (window.__vytrixCart) return;
  window.__vytrixCart = true;

  const root = window.Shopify?.routes?.root || '/';
  const SECTION = 'cart-drawer';
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocus = null;
  let busy = false;

  const drawer = () => document.querySelector('[data-cart-drawer]');
  const isOpen = () => drawer()?.hasAttribute('data-open');

  function open() {
    const el = drawer();
    if (!el || isOpen()) return;
    lastFocus = document.activeElement;
    el.setAttribute('data-open', '');
    document.documentElement.classList.add('overflow-hidden');
    window.setTimeout(() => (el.querySelector('[data-cart-initial-focus]') || el.querySelector('[data-cart-panel]'))?.focus(), 50);
  }

  function close() {
    const el = drawer();
    if (!el || !isOpen()) return;
    el.removeAttribute('data-open');
    document.documentElement.classList.remove('overflow-hidden');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function render(html) {
    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-cart-drawer-body]');
    const current = document.querySelector('[data-cart-drawer-body]');
    if (next && current) current.innerHTML = next.innerHTML;
  }

  function announce(message) {
    const status = document.querySelector('[data-cart-status]');
    if (status) status.textContent = message;
  }

  async function refresh() {
    const response = await fetch(`${root}?sections=${SECTION}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Cart refresh failed');
    render((await response.json())[SECTION]);
  }

  async function change(line, quantity) {
    if (busy) return;
    busy = true;
    drawer()?.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(`${root}cart/change.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line, quantity, sections: SECTION }),
      });
      if (!response.ok) throw new Error('Cart update failed');
      const cart = await response.json();
      if (cart.sections?.[SECTION]) render(cart.sections[SECTION]);
      else await refresh();
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: { item_count: cart.item_count, cart, source: 'drawer' } }));
      announce(quantity === 0 ? 'Item removed from cart.' : 'Cart updated.');
    } catch (error) {
      announce('We could not update your cart. Please try again.');
    } finally {
      busy = false;
      drawer()?.removeAttribute('aria-busy');
    }
  }

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-cart-open]');
    if (opener && drawer() && !document.body.matches('.template-cart, [data-no-cart-drawer]')) {
      event.preventDefault();
      open();
      return;
    }
    if (event.target.closest('[data-cart-close]')) {
      close();
      return;
    }
    const qty = event.target.closest('[data-cart-qty]');
    if (qty) change(Number(qty.dataset.line), Number(qty.dataset.quantity));
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen()) return;
    if (event.key === 'Escape') {
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [...drawer().querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('cart:updated', async (event) => {
    if (event.detail?.source === 'drawer') return;
    try {
      await refresh();
    } catch (error) {
      /* the drawer keeps its last render and the header badge still updates */
    }
    open();
  });
})();
