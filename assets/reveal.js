/**
 * Scroll reveal: adds `.is-in` to `[data-reveal]` elements once they enter the viewport.
 * The hidden start state only applies when the `js` class is on <html> (see critical.css),
 * so content stays visible without JavaScript or with reduced motion.
 */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let observer = null;

  const observe = (root = document) => {
    const elements = [...root.querySelectorAll('[data-reveal]:not(.is-in)')];

    if (reduced || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-in'));
      return;
    }

    observer ??= new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    elements.forEach((element) => observer.observe(element));
  };

  observe();
  document.addEventListener('shopify:section:load', (event) => observe(event.target));
})();
