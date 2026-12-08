# Wonderland RV Merch store theme

This is the theme for the Wonderland RV Merch Shopify store. It is Shopify's Horizon theme with custom `wl-*` sections, blocks and snippets on top. Only the custom and changed files are in this folder. The stock Horizon files are not copied here.

Not live yet. The store is password protected, so the public can't see it.

## Pages

- Home: `/`
- Chair product page: `/products/wonderland-rv-camping-chair`

Screenshots of both, on desktop and phone, are in `screenshots/`.

## Brand

- Headings: Aviano Sans Black. Body: Gordita.
- Orange: #DB7627.
- Square corners everywhere.
- Orange buttons hover to white with an orange edge (white fill, orange text, 2px orange inset edge, 0.3s fade). Never a dark hover.

The brand layer (fonts, type, buttons, corners) lives in `snippets/wl-brand.liquid`.

## What each custom file does

Sections
- `sections/wl-header.liquid`: header with logo, menu links, search and cart icons, and the phone menu drawer.
- `sections/wl-footer.liquid`: footer with shop and help links, newsletter signup, contact details and social icons.
- `sections/wl-hero.liquid`: full-width home page hero with the quote mark, headline, orange box line and button.
- `sections/wl-featured.liquid`: featured product card on the home page.
- `sections/wl-policy.liquid`: three-column band for shipping, checkout and questions.
- `sections/wl-pdp-crumbs.liquid`: breadcrumb on the product page.
- `sections/wl-pdp-tabs.liquid`: Description, Shipping and Returns tabs on the product page (accordion on phones).
- `sections/header-group.json` and `sections/footer-group.json`: put the WL header and footer in place of the stock ones.

Changed Horizon files
- `sections/main-collection.liquid` and `snippets/product-grid.liquid`: collection page, with the "Coming soon" empty state.
- `sections/password.liquid`, `layout/password.liquid` and `templates/password.json`: the "Opening soon" password page with the logo.
- `blocks/_header-logo.liquid`: swaps in the WL logo.
- `blocks/contact-form.liquid` and `blocks/email-signup.liquid`: form fields with placeholder text.
- `layout/theme.liquid`: loads `wl-brand` on every page.

Blocks
- `blocks/wl-pdp-intro.liquid`: tagline and opening lines from the product description.
- `blocks/wl-pdp-links.liquid`: Ask a question, Delivery and returns, and Share links.
- `blocks/wl-pdp-stock.liquid`: "In stock" tick.

Snippets and assets
- `snippets/wl-brand.liquid`: brand fonts, colours, buttons and corners.
- `assets/wl-logo.svg`: the Wonderland RV logo.

Templates and settings
- `templates/index.json`: home page layout (hero, featured chair, policy band).
- `templates/product.json`: product page layout.
- `templates/password.json`: password page layout.
- `config/settings_data.json`: theme settings (colours, buttons, corners).

## How to hand changes back

1. Edit the files in this folder. Don't edit the live store directly.
2. Commit your changes.
3. Tell Piyush.

After review, Claude copies the changes into the theme.
