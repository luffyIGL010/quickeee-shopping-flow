# DROPZONE Shopping Flow

DROPZONE is a mock streetwear and sneaker shopping experience for Quickeee. It builds the final five screens before an order is placed: product listing, bag, coupons, checkout/payment, and success.

## Live demo

https://quickeee-shopping-flow.vercel.app/

## Screenshots

### Product listing

![DROPZONE product listing](screenshots/01-product-listing.png)

### Variant picker

![DROPZONE variant picker](screenshots/02-variant-picker.png)

### Shopping bag

![DROPZONE shopping bag](screenshots/03-shopping-bag.png)

### Checkout

![DROPZONE checkout and payment](screenshots/04-checkout.png)

### Order success

![DROPZONE order success](screenshots/05-order-success.png)

## Features

- 14 products with search, category and price filters, sorting, wishlist, hover image swap, and variant selection
- Persistent bag with quantity limits, variant merging, removal undo, wishlist moves, coupon validation, and live totals
- Six coupons plus an expired code, manual entry, best-offer detection, copy controls, and clear unlock reasons
- Saved-address picker, new-address validation, delivery-slot choice, and sticky/mobile order summary
- UPI, card, net banking, and conditional COD payment methods with mock validation and failure handling
- Animated success state, generated receipt download, and persistent completed-order state

## Tech stack

- Plain HTML for semantic multi-page structure
- CSS for the poster-style neo-brutalist theme, responsive layouts, and reduced-motion support
- Vanilla JavaScript ES modules for UI behavior and shared state
- Browser localStorage for mock persistence

Plain HTML/CSS/JavaScript keeps the beginner-friendly code easy to inspect and explain. It also keeps the assignment deployable as ordinary static files without an application server or package installation.

## Run locally

1. Open this folder in VS Code.
2. Install or enable the Live Server extension.
3. Right-click `index.html` and select **Open with Live Server**.

ES modules require an origin and may not work consistently when opened with `file://`. A static server supplies that origin and allows browser module loading.

Alternative: run `python3 -m http.server 4173`, then visit `http://localhost:4173`.

## Folder structure

```text
index.html / bag.html / coupons.html / checkout.html / success.html
css/       Shared and page-specific styles
js/data/   Products, coupons, addresses and banks
js/lib/    Money, pricing, coupon rules, validation and storage
js/components/ Shared header, footer, toast, skeleton and variant sheet
js/pages/  One controller for each screen
```

## Shared rules

- Every payable amount comes from `js/lib/pricing.js`.
- Money uses the Indian locale helper in `js/lib/money.js`.
- All localStorage access goes through `js/lib/storage.js`.
- Delivery is ₹49 below or at ₹999 and free strictly above ₹999.
- Coupon savings are calculated from the subtotal after MRP discount.
- The bag maximum is 10 units per bag line.
- Adding or changing variants does not create a duplicate product/variant line.

## Mock behaviours

- Enter `fail@upi` as the UPI ID to trigger a mock payment failure. Use any valid `name@handle` format otherwise.
- COD is disabled at a payable amount of ₹5,000 or more.
- Use a valid 16-digit test card number such as `4111 1111 1111 1111`, a future `MM/YY`, 3-digit CVV, and a card name.
- The expired `EXPIRED10` coupon cannot be applied.

## Accessibility

The UI uses semantic landmarks, labelled inputs, icon-button labels, visible focus rings, 44px controls, live toast/error regions, keyboard-friendly controls, and reduced-motion styles.

## Known limitations

- Payments are simulated; no real authentication or banking request occurs.
- Card values stay only in the checkout form and are cleared on navigation or refresh.
- Address and coupon data are mocks.
- Unsplash image availability depends on the network.
- Opening success directly redirects unless a completed order exists.

## Future improvements

- Real image assets and local optimization
- Better product image loading and lazy loading
- More complete coupon expiry and first-order server rules
- Automated browser tests and unit tests
- A print stylesheet for receipts
