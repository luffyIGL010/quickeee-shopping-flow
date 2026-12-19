# Thought process

## Design direction

I wanted the store to feel like a streetwear poster rather than a generic ecommerce dashboard. The first instinct was to use a bold black outline, electric yellow, an orange accent, condensed headings, hard shadows, and slightly messy sticker details. I used a calmer checkout page because payment should feel stable and trustworthy while still looking like the same brand.

## Key decisions

- I separated data, shared helpers, components, and page controllers so a beginner can find the small piece responsible for each feature.
- I kept a single pricing function because mismatched totals would make the flow feel broken. Every bag, coupon, checkout, and success amount relies on the same logic.
- I put localStorage access behind one storage module so JSON corruption can be handled in one place instead of repeated across pages.
- I used one HTML file per screen to match the static hosting requirement and keep navigation visible and easy to understand.
- I chose small, direct JavaScript functions instead of framework patterns or complex state tooling.

## Trade-offs

The assignment needed a complete-looking mock, but no backend. I used localStorage and deterministic mock data, accepting that a real store would need authentication, inventory, address, and payment APIs. The payment form also deliberately never writes card details to localStorage.

I used remote Unsplash images and SVG fallbacks. This keeps setup simple, but a real production site would package optimized local assets.

## What I would improve

With more time, I would add automated tests for pricing, coupon invalidation, quantity merging, and payment validation. I would improve browser automation for mobile screenshots, add true print styles, and move the mock data to a more realistic API-shaped module.
