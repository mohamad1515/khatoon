# UI/UX Acceptance Criteria

Use this checklist during implementation reviews. A page must not be marked complete while critical items remain unchecked.

## 1. Global quality

- [ ] Approved design tokens are used consistently.
- [ ] Typography and spacing are consistent.
- [ ] Persian RTL is correct.
- [ ] Responsive layouts are reviewed.
- [ ] Keyboard navigation works.
- [ ] Focus states are visible.
- [ ] Contrast and accessible names are acceptable.
- [ ] No dead buttons, fake links, or decorative controls pretending to work.
- [ ] No unapproved placeholder content.
- [ ] Loading, empty, error, and success states are implemented where relevant.

## 2. Header and navigation

- [ ] Logo navigates to homepage.
- [ ] All menu items have valid destinations.
- [ ] Desktop menu supports pointer and keyboard.
- [ ] Mobile menu supports touch and keyboard.
- [ ] Search can be submitted and suggestions are actionable.
- [ ] Cart and wishlist counts reflect actual state.
- [ ] Menus close predictably and do not clip.

## 3. Product card

- [ ] Image ratio is consistent and fallback exists.
- [ ] Product name and package details are readable.
- [ ] Prices and discounts are accurate and clearly differentiated.
- [ ] No fabricated ratings or badges.
- [ ] Stock status is clear.
- [ ] Variant products require a valid selection.
- [ ] Add-to-cart success and failure are communicated.
- [ ] Wishlist action works and communicates authentication state.
- [ ] Keyboard and touch interactions work.

## 4. Product discovery

- [ ] Category breadcrumbs and headings are correct.
- [ ] Filters match available product attributes.
- [ ] Combined filters work.
- [ ] Active filters can be removed.
- [ ] Sorting works.
- [ ] Pagination or progressive loading works.
- [ ] Empty results provide a useful recovery action.

## 5. Product detail

- [ ] Gallery works and images have appropriate alternative text.
- [ ] Variant selection updates relevant data.
- [ ] Price and availability match selected variant.
- [ ] Ingredients/nutrition/allergens/storage data are accurate when shown.
- [ ] Add-to-cart cannot bypass required variant selection.
- [ ] Related products link to valid pages.

## 6. Cart and checkout

- [ ] Quantity updates are validated.
- [ ] Cart totals are server-authoritative.
- [ ] Coupon success/failure is clear.
- [ ] Shipping cost is not guessed.
- [ ] Address and delivery validation work.
- [ ] Duplicate payment/order submission is prevented.
- [ ] Payment failure and cancellation have recovery paths.
- [ ] Confirmation page reflects the actual order result.

## 7. Admin

- [ ] Role permissions are enforced server-side.
- [ ] Tables support loading, empty, error, and pagination states.
- [ ] Filters and sorting work.
- [ ] Destructive actions require confirmation.
- [ ] Forms show field-level validation.
- [x] Image upload validates file type and size.
- [ ] Inventory and expiry warnings are understandable.
- [x] Important admin actions are auditable.

## 8. Release gate

Before release:
- [ ] Critical user journeys tested on mobile and desktop.
- [ ] No critical accessibility blockers remain.
- [ ] No broken navigation.
- [ ] No console errors or failed critical requests.
- [ ] Performance is measured against agreed targets.
- [ ] Visual regression review completed for key pages.
- [ ] Product owner has approved the result.
