# AGENTS.md --- VYTRIX Nutrition

Global rules for AI coding agents working on the VYTRIX Nutrition
Shopify theme.

## 1. Project context and core principles

VYTRIX Nutrition is a **simulated client project** for a premium,
performance-focused fitness supplement brand targeting the United
States.

-   Build a complete, responsive, functional Shopify storefront in
    English and USD.
-   Treat the supplied development brief as the source of truth for
    scope, products, prices, variants, and required pages.
-   Treat the supplied website reference image as the visual direction,
    not as permission to invent business content.
-   Inspect the existing theme and project scripts before making
    changes. Extend existing patterns where practical.
-   Prefer native Shopify features, accessible HTML, and simple
    maintainable code.
-   Make focused changes. Avoid unrelated refactors, duplicate
    components, unnecessary dependencies, and new build tools.
-   Do not present this simulated project, its business details, or
    outcomes as a real client engagement.

## 2. Brand and visual direction

**Personality:** bold, energetic, modern, trustworthy.\
**Positioning:** premium / performance-focused.\
**Visual direction:** dark, athletic, product-focused, high contrast,
clean editorial layouts.

  -----------------------------------------------------------------------
  Token                   Value                   Usage
  ----------------------- ----------------------- -----------------------
  Black                   `#050809` (approx.)     Main background and
                                                  dark surfaces

  Charcoal                `#101719` (approx.)     Cards, panels,
                                                  secondary surfaces

  White                   `#F5F7F5` (approx.)     Primary text and light
                                                  sections

  Electric lime           `#B7F52A` (approx.)     Primary CTA,
                                                  highlights, active
                                                  states

  Muted gray              `#9AA3A2` (approx.)     Secondary text and
                                                  subtle UI
  -----------------------------------------------------------------------

The reference image is the visual authority for the overall look. The
hex values above are working approximations; inspect existing theme
tokens before replacing them. Do not introduce unrelated accent colors.

-   Use modern sans-serif typography with strong, clear hierarchy. No
    serif fonts.
-   Use bold uppercase display headings selectively; keep body copy
    readable and compact.
-   Use authentic, consistent product imagery with controlled crops and
    ratios.
-   Prefer thin separators, restrained borders, subtle surface contrast,
    and clear spacing.
-   Use lime for important actions and emphasis, not as a large
    background everywhere.
-   The reference includes mostly dark storefront pages and a light
    checkout. Shopify checkout styling is limited by Shopify's native
    checkout capabilities; do not recreate checkout as a custom page.
-   Avoid generic gradients, excessive glow, heavy shadows, clutter, and
    decorative UI without purpose.

## 3. Required pages and visual composition

Implement the pages and core content defined in the brief:

1.  **Homepage:** athletic hero with clear Shop CTA, featured products,
    brand introduction, key benefits, science-informed brand section,
    and newsletter signup.
2.  **Shop / Collection:** product grid, product cards, collection
    browsing, and appropriate sorting/filtering.
3.  **Product detail:** product media, title, price, variants,
    description, ingredients, directions, quantity selector, Add to
    Cart, and related products where appropriate.
4.  **Cart / Cart drawer:** line items, editable quantities, remove
    action, subtotal, relevant shipping information, and checkout CTA.
5.  **About Us:** brand story, mission, and positioning.
6.  **FAQ:** product, ordering, shipping, and returns questions.
7.  **Contact Us:** contact form and verified customer-support
    information.
8.  **Checkout:** Shopify native checkout using the store's available
    payment and shipping configuration.

Use the reference image to guide page hierarchy and composition. Do not
force every section or exact pixel detail where the Shopify theme or
available content does not support it. Keep all pages responsive across
desktop, tablet, and mobile.

## 4. Product catalog and content integrity

Use only the following catalog facts from the brief:

  ------------------------------------------------------------------------
  Product          Specification    Variants                         Price
  ---------------- ---------------- ---------------- ---------------------
  VYTRIX Whey      2 lb tub         Chocolate,                     \$39.99
  Protein                           Vanilla,         
                                    Strawberry       

  VYTRIX Creatine  300 g tub;       No variant                     \$24.99
                   Creatine         specified        
                   Monohydrate                       

  VYTRIX           30 servings      Blue Raspberry,                \$34.99
  Pre-Workout                       Watermelon       
  ------------------------------------------------------------------------

-   Use Shopify product and variant data as the source of truth for
    displayed prices, availability, and selected options.
-   Do not hardcode prices in templates when Shopify product data is
    available.
-   Product descriptions, ingredient details, directions, warnings, and
    claims require accuracy and regulatory review before publication.
-   Never invent clinical evidence, health/performance outcomes,
    certifications, dietary claims, ingredients, dosage instructions,
    warnings, reviews, ratings, or testimonials.
-   If required content is unavailable, use a clearly marked `TODO` or
    an explicit placeholder. Never disguise placeholder content as
    verified information.
-   Review UI must be connected to a real review source or clearly
    labeled as a placeholder.
-   Newsletter signup must only claim to subscribe customers when the
    required email integration is configured.
-   Do not invent contact details, shipping promises, return terms,
    social URLs, or policy content.

## 5. Shopify architecture and Liquid standards

-   `layout/`: global document shell; `templates/`: JSON page
    composition; `sections/`: configurable page modules; `blocks/`:
    repeatable merchant-managed content; `snippets/`: reusable markup;
    `assets/`: CSS, JavaScript, and assets; `config/`: theme settings;
    `locales/`: translations.
-   Keep templates focused on composition. Sections should have clear
    responsibilities; blocks should represent repeatable
    merchant-controlled content.
-   Inspect existing sections and snippets before creating new ones.
    Reuse or extend safely; do not create duplicates.
-   Write valid Liquid and keep logic readable. Use `{% liquid %}` for
    consecutive Liquid statements.
-   **Always use `{% render %}`; never use deprecated `{% include %}`.**
    Pass explicit named parameters and only the data a snippet needs.
-   Prefer Shopify objects, filters, and native storefront behavior over
    rebuilding Shopify functionality in JavaScript.
-   Use `escape` for merchant/customer text where appropriate and
    Shopify URL/asset filters for resources.
-   Keep loops bounded and avoid unnecessary nested product/variant
    loops.
-   Use valid section schema JSON, descriptive setting IDs, clear
    labels/defaults, presets where appropriate, and
    `block.shopify_attributes` on block wrappers.
-   Add LiquidDoc comments for non-obvious snippet inputs and outputs.
-   Do not render empty links, buttons, headings, or wrappers.

## 6. Functionality, accessibility, and performance

-   Product forms must submit the selected variant and quantity
    correctly.
-   Variant changes must update the selected option, availability, and
    displayed price using Shopify product data.
-   Add to Cart, cart drawer/cart page, quantity updates, remove
    actions, and checkout navigation must work end to end.
-   Search and collection browsing must use Shopify's native
    capabilities where possible.
-   Use Shopify's native checkout. Do not build a fake checkout flow or
    bypass Shopify checkout.
-   Ensure forms have labels, controls have accessible names, headings
    follow a logical order, keyboard focus is visible, and interactions
    support keyboard and touch.
-   Use semantic HTML and meaningful alt text. Do not use clickable
    non-interactive elements.
-   Render essential content in Liquid/HTML; use JavaScript only for
    interactions that need it.
-   Keep scripts small and scoped. Prevent duplicate event listeners
    when Theme Editor sections reload; handle section load/unload events
    where necessary.
-   Use responsive Shopify image filters and provide image dimensions.
    Load the main hero/LCP image eagerly with high fetch priority;
    lazy-load below-the-fold images.
-   Defer non-critical scripts. Avoid unnecessary libraries, third-party
    requests, and speculative preloads.
-   Do not add analytics or external integrations without the required
    credentials and consent configuration.

## 7. CSS and JavaScript conventions

-   Styling uses **Tailwind CSS v3** (approved by the project owner,
    preflight off). Source: `assets/tailwind-source.css` and
    `tailwind.config.js`; built file: `assets/tailwind.css`. Run
    `npm run build:css` after adding classes (Liquid, JSON templates and
    `assets/*.js` are scanned). Base resets live in `assets/critical.css`.
    Do not introduce any other CSS framework.
-   Reuse and extend tokens in `tailwind.config.js` (`vx-*` colors,
    named font sizes, spacing, easings) before using arbitrary values.
    Do not use Tailwind's `group` marker as a theme class name.
-   Reuse existing design tokens and component styles. Prefer shared CSS
    variables for brand colors and repeated values.
-   Avoid arbitrary one-off values, long duplicated class strings,
    dynamic utility-class construction, excessive inline styles, and
    `!important`.
-   Use component-scoped CSS when shared utilities cannot express the
    design cleanly.
-   Use vanilla JavaScript and Shopify-native APIs/patterns. Do not add
    React, Vue, or another frontend framework to a standard Liquid
    theme.
-   Scope selectors and state to the relevant component. Support
    keyboard, touch, and Theme Editor re-rendering.
-   Keep progressive enhancement in mind: core product content and
    shopping forms should remain usable without non-essential
    JavaScript.

## 8. Validation and handoff

Before changes, inspect `package.json`, theme structure, existing
scripts, test URLs, viewports, baselines, and output paths. Do not
replace or duplicate existing Playwright and Pixelmatch tooling.

After every meaningful UI change:

1.  Run the existing visual checks on desktop and mobile.
2.  Compare screenshots with approved Pixelmatch baselines.
3.  Inspect the actual diff images for layout, typography, spacing,
    color, image crop, overflow, and responsive regressions.
4.  Fix unintended differences and rerun the checks.
5.  Validate affected shopping flows: navigation, search, collection
    browsing, variants, product form, cart drawer/cart page, quantity
    editing, and checkout handoff.
6.  Run Shopify Theme Check and review browser console errors and failed
    network requests where tooling is available.

Never overwrite approved baselines just to make a test pass. Update a
baseline only for an intentional, approved visual change and explain
why. Never claim a check passed unless it was actually run and
inspected. If the store, preview, credentials, or test environment is
unavailable, report the blocker clearly.

**Completion report** - **Implemented:** concise summary of changes. -
**Files changed:** exact paths. - **Visual checks:** commands and actual
results, or why they could not run. - **Theme Check:** actual result, or
unavailable/not run. - **Remaining:** TODOs, missing content,
configuration, and approvals required.

## 9. Scope boundaries and references

This task is the **initial storefront build**, not the later CRO
engagement.

-   Build a polished, credible baseline store; do not pre-emptively
    implement speculative CRO experiments or claim conversion
    improvements.
-   Do not intentionally introduce bugs, broken links, fake errors, or
    defective checkout behavior.
-   Confirm paid themes, apps, subscriptions, payment gateways, and
    additional costs before use.
-   Test core shopping journeys on desktop and mobile before handoff.
-   The later CRO phase must be a separate evidence-led engagement:
    review real storefront data, identify friction, document hypotheses,
    obtain approval, implement approved changes, and report measured
    results only when valid data exists.
-   Label portfolio output **"Simulated Client Project"** or
    **"Self-Initiated Case Study."** Never claim a real client
    engagement or real conversion lift.

Reference documentation: - [Shopify theme best
practices](https://shopify.dev/docs/storefronts/themes/best-practices) -
[Shopify theme
architecture](https://shopify.dev/docs/storefronts/themes/architecture) -
[Shopify snippets and
render](https://shopify.dev/docs/storefronts/themes/architecture/snippets) -
[Shopify theme
performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance) -
[Shopify Theme
Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check) -
[Shopify Liquid reference](https://shopify.dev/docs/api/liquid)
