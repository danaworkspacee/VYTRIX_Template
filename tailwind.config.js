import plugin from 'tailwindcss/plugin';

/**
 * Tailwind v3 config for the VYTRIX Shopify theme (preflight OFF, resets live in assets/critical.css).
 * Values are taken numerically from preview/styles.css so the Liquid output matches the HTML preview.
 * Add tokens while converting each component, named by role, not by value.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './layout/**/*.liquid',
    './sections/**/*.liquid',
    './blocks/**/*.liquid',
    './snippets/**/*.liquid',
    './templates/**/*.json',
    './assets/*.js', // classes toggled from JS must be scanned too
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      mid: '900px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        vx: {
          black: '#050809',
          char: '#101719',
          'char-2': '#172124',
          white: '#F5F7F5',
          lime: '#B7F52A',
          'lime-d': '#9BD81A',
          muted: '#9AA3A2',
          panel: 'rgba(10, 15, 17, 0.92)',
        },
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
      },
      fontFamily: {
        body: 'var(--font-primary--family)',
        display: 'var(--font-heading--family)',
      },
      // Tuples carry a line-height; plain strings inherit the body line-height (1.6).
      fontSize: {
        body: '0.9375rem',
        ui: '0.875rem',
        meta: '0.8125rem',
        fine: '0.75rem',
        'foot-fine': '0.78125rem',
        'search-icon': '1.375rem',
        'icon-md': '1.375rem',
        'search-input': '1.25rem',
        logo: ['1.375rem', '1'],
        nav: ['0.8125rem', '1'],
        mega: ['0.9375rem', '1'],
        badge: ['0.6875rem', '1.125rem'],
        tag: ['0.6875rem', '1'],
        'foot-title': ['0.75rem', 'normal'],
        drawer: ['1.25rem', 'normal'],
        display: ['clamp(2.375rem, 6.2vw, 4.75rem)', '0.98'],
        'display-md': ['clamp(2rem, 4.6vw, 3.5rem)', '1.05'],
        section: ['clamp(1.5rem, 3vw, 2.25rem)', '1.05'],
        'section-lg': ['clamp(1.75rem, 3.8vw, 3rem)', '1.05'],
        lede: '1rem',
        trust: ['0.75rem', '1.3'],
        value: ['0.8125rem', '1.35'],
        'btn-sm': ['0.75rem', '1'],
        'stat-title': ['0.75rem', '1'],
        eyebrow: ['0.75rem', '1'],
        'pdp-title': ['clamp(1.625rem, 3vw, 2.125rem)', '1.1'],
        price: ['1.625rem', 'normal'],
        checks: '0.84375rem',
        pane: '0.90625rem',
        'page-title': ['clamp(2.125rem, 5vw, 3.5rem)', '1'],
        'icon-lg': '1.75rem',
      },
      lineHeight: {
        auto: 'normal',
        card: '1.35',
        sticky: '1.2',
      },
      letterSpacing: {
        brand: '0.22em',
        nav: '0.1em',
        mega: '0.06em',
        drawer: '0.04em',
        foot: '0.16em',
        tag: '0.14em',
        heading: '0.005em',
        'tight-display': '-0.01em',
        btn: '0.12em',
        trust: '0.06em',
        eyebrow: '0.18em',
        soft: '0.02em',
      },
      spacing: {
        'page-margin': 'var(--page-margin)',
        em: '1em',
        1.25: '0.3125rem',
        1.75: '0.4375rem',
        4.5: '1.125rem',
        5.5: '1.375rem',
        18: '4.5rem',
        0.75: '0.1875rem',
        6.5: '1.625rem',
        75: '18.75rem',
        105: '26.25rem',
        ln: '0.06em',
        2.25: '0.5625rem',
        7.5: '1.875rem',
        8.5: '2.125rem',
        13: '3.25rem',
        17: '4.25rem',
        'section-tight': 'calc(var(--section-y) * 0.65)',
        10.5: '2.625rem',
        55: '13.75rem',
        'phero-y': 'clamp(2.75rem, 7vw, 6rem)',
        dd: 'calc(100% + 6px)',
        section: 'var(--section-y)',
        'banner-y': 'clamp(4rem, 9vw, 7.5rem)',
        'mission-y': 'clamp(2.5rem, 6vw, 6rem)',
        header: 'var(--header-h)',
      },
      height: {
        'bar-shrunk': 'calc(100% - 0.75rem)',
      },
      inset: {
        'bar-shrunk': 'calc(100% - 0.75rem)',
      },
      width: {
        drawer: 'min(86vw, 360px)',
        phero: 'min(100%, 760px)',
      },
      minHeight: {
        hero: 'calc(100svh - var(--header-h))',
        banner: 'clamp(20rem, 34vw, 28.75rem)',
      },
      maxWidth: {
        ch30: '30ch',
        ch40: '40ch',
        ch46: '46ch',
        banner: '32.5rem',
        phero: '40rem',
        faq: '60rem',
        drawer: '26.25rem',
        'banner-lg': '35rem',
      },
      maxHeight: {
        search: '80vh',
      },
      strokeWidth: {
        icon: '1.8',
      },
      gridTemplateColumns: {
        // Content grid used by `.shopify-section` (see critical.css): margin | content | margin
        section: 'var(--content-grid)',
        header: '1fr auto 1fr',
        mega: '280px 1fr',
        'mega-cards': 'repeat(3, minmax(0, 230px))',
        sres: '3.5rem 1fr auto',
        footer: '1.8fr 1fr 1fr 1fr',
        mission: 'minmax(0, 5fr) minmax(0, 7fr)',
        pdp: 'minmax(0, 1.1fr) minmax(0, 1fr)',
        gallery: '76px 1fr',
      },
      borderRadius: {
        'card-bar': '0 0 11px 11px',
        gallery: '14px',
        thumb: '10px',
      },
      opacity: {
        9: '0.09',
        12: '0.12',
        78: '0.78',
        6: '0.06',
        82: '0.82',
        86: '0.86',
        96: '0.96',
      },
      zIndex: {
        1: '1',
        2: '2',
        5: '5',
        55: '55',
        60: '60',
        80: '80',
        200: '200',
      },
      translate: {
        drawer: '102%',
        'bar-hidden': '101%',
        'fill-hidden': '101%',
      },
      scale: {
        98: '0.98',
        107: '1.07',
        108: '1.08',
        180: '1.8',
        mission: '1.3',
        'mission-hover': '1.35',
      },
      backdropBlur: {
        header: '14px',
        scrim: '2px',
        bar: '6px',
        sticky: '10px',
      },
      transitionProperty: {
        bar: 'height, background-color, border-color, backdrop-filter',
        'color-pad': 'color, padding',
        'color-move': 'color, transform',
        'fade-move': 'opacity, transform',
        btn: 'color, transform, box-shadow',
      },
      transitionDuration: {
        250: '250ms',
        350: '350ms',
        400: '400ms',
        450: '450ms',
        600: '600ms',
        1600: '1600ms',
      },
      objectPosition: {
        hero: '72% 30%',
        'hero-sm': '84% 0%',
        banner: 'center 35%',
        science: '55% 40%',
        people: '62% 30%',
        mission: '24% 50%',
        phero: '60% 30%',
      },
      boxShadow: {
        'ring-ghost': 'inset 0 0 0 1px rgba(245, 247, 245, 0.2)',
        'ring-ghost-hover': 'inset 0 0 0 1px #B7F52A',
      },
      backgroundPosition: {
        select: 'right 12px center',
      },
      textUnderlineOffset: {
        3: '3px',
      },
      transformOrigin: {
        zoom: 'var(--zx, 50%) var(--zy, 50%)',
        hero: '70% 40%',
        mission: '24% 50%',
      },
      backgroundImage: {
        tint: 'linear-gradient(180deg, #0a1012, #050809)',
        'hero-shade':
          'linear-gradient(90deg, rgba(5,8,9,.92) 0, rgba(5,8,9,.6) 36%, transparent 68%), linear-gradient(0deg, rgba(5,8,9,.55), transparent 30%)',
        'hero-shade-sm': 'linear-gradient(180deg, rgba(5,8,9,.5) 0, rgba(5,8,9,.88) 70%)',
        'banner-shade': 'linear-gradient(90deg, rgba(5,8,9,.92) 0, rgba(5,8,9,.55) 42%, rgba(5,8,9,.1) 80%)',
        'banner-shade-sm': 'linear-gradient(180deg, rgba(5,8,9,.55), rgba(5,8,9,.9))',
        'mission-copy': 'linear-gradient(90deg, rgba(23,33,36,0), #172124)',
        'phero-shade': 'linear-gradient(90deg, #050809 25%, rgba(5,8,9,.5) 60%, rgba(5,8,9,.1))',
        'select-chevron':
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23F5F7F5' stroke-width='1.6'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E\")",
      },
      transitionDelay: {
        // staggered list items: set `style="--i: n"` on the element
        stagger: 'calc(var(--i) * 60ms + 80ms)',
      },
      transitionTimingFunction: {
        vx: 'cubic-bezier(.22, .61, .36, 1)',
        'out-expo': 'cubic-bezier(.16, 1, .3, 1)',
      },
      keyframes: {
        'drop-in': { from: { opacity: '0', transform: 'translateY(-16px)' }, to: { opacity: '1', transform: 'none' } },
        rise: { from: { opacity: '0', transform: 'translateY(18px)' }, to: { opacity: '1', transform: 'none' } },
        'line-up': { from: { transform: 'translateY(105%)' }, to: { transform: 'none' } },
        'page-in': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        kenburns: { from: { transform: 'scale(1.12)' }, to: { transform: 'scale(1)' } },
        shake: { '0%, 100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-6px)' }, '75%': { transform: 'translateX(6px)' } },
        bump: { '0%, 100%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.5)' } },
      },
      // fill-mode `backwards`, never `both`: `both` leaves a transform on the element and turns it into
      // a containing block for position:fixed descendants.
      animation: {
        'drop-in': 'drop-in .7s cubic-bezier(.16, 1, .3, 1) backwards',
        rise: 'rise .5s cubic-bezier(.16, 1, .3, 1) backwards',
        bump: 'bump .5s cubic-bezier(.16, 1, .3, 1)',
        'page-in': 'page-in .5s cubic-bezier(.16, 1, .3, 1) backwards',
        shake: 'shake .4s',
        'rise-slow': 'rise .9s cubic-bezier(.16, 1, .3, 1) backwards',
        'line-up': 'line-up 1s cubic-bezier(.16, 1, .3, 1) backwards',
        kenburns: 'kenburns 2.4s cubic-bezier(.16, 1, .3, 1) backwards',
      },
    },
  },
  plugins: [
    plugin(({ addVariant, addUtilities, matchUtilities }) => {
      addVariant('js', '.js &'); //                touch/no-js aware
      addVariant('no-hover', '@media (hover: none)');
      // State classes toggled from assets/header.js
      addVariant('scrolled', '.is-scrolled &');
      addVariant('is-hidden', '&.is-hidden');
      addVariant('is-open', '&.is-open');
      addVariant('is-on', '&.is-on');
      addVariant('is-active', '&.is-active');
      addVariant('in-open', '.is-open &');
      addVariant('is-added', '&.is-added');
      addVariant('can-hover', '@media (hover: hover)');

      addUtilities({
        '.no-scrollbar': { 'scrollbar-width': 'none', '&::-webkit-scrollbar': { display: 'none' } },
        // Animated accordion height (grid-template-rows 0fr -> 1fr)
        '.rows-closed': { 'grid-template-rows': '0fr' },
        '.rows-open': { 'grid-template-rows': '1fr' },
        '.transition-rows': {
          'transition-property': 'grid-template-rows',
          'transition-duration': '.4s',
          'transition-timing-function': 'cubic-bezier(.16, 1, .3, 1)',
        },
        // Panels that fade/slide in. `visibility` shares the duration so the panel stays visible while it closes.
        '.transition-mega': {
          transition: 'opacity .3s, transform .4s cubic-bezier(.16, 1, .3, 1), visibility .4s',
        },
        '.transition-fade': { transition: 'opacity .35s, visibility .35s' },
        '.transition-search': { transition: 'max-height .5s cubic-bezier(.16, 1, .3, 1), visibility .5s' },
        '.transition-drawer': { transition: 'transform .5s cubic-bezier(.16, 1, .3, 1), visibility .5s' },
        '.transition-card-img': {
          transition: 'opacity .6s cubic-bezier(.22, .61, .36, 1), transform 1s cubic-bezier(.16, 1, .3, 1)',
        },
        '.transition-dd': {
          transition: 'opacity .25s, transform .3s cubic-bezier(.16, 1, .3, 1), visibility .25s',
        },
        '.mask-fade-50': {
          '-webkit-mask-image': 'linear-gradient(90deg, transparent 0, #000 50%)',
          'mask-image': 'linear-gradient(90deg, transparent 0, #000 50%)',
        },
        '.transition-gallery-img': {
          transition: 'opacity .35s, transform .25s cubic-bezier(.16, 1, .3, 1)',
        },
        '.no-spin': {
          '-moz-appearance': 'textfield',
          '&::-webkit-inner-spin-button, &::-webkit-outer-spin-button': { '-webkit-appearance': 'none', margin: '0' },
        },
        '.transition-card-bar': { transition: 'transform .45s cubic-bezier(.16, 1, .3, 1)' },
      });
      matchUtilities(
        { 'anim-delay': (value) => ({ animationDelay: value }) },
        {
          values: {
            80: '.08s',
            160: '.16s',
            120: '.12s',
            240: '.24s',
            350: '.35s',
            500: '.5s',
            drawer: 'calc(var(--i) * 60ms + 120ms)',
          },
        },
      );
    }),
  ],
};
