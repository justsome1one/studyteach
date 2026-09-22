# Elevation Protocol

The explicit multi-pass refinement protocol executed on all visual outputs before delivery.

```text
FUNCTIONAL VERSION
        ↓
PASS 1: ELIMINATION (REDUCTION)
        ↓
PASS 2: HIERARCHY & CONTRAST
        ↓
PASS 3: COMPOSITION & SPATIAL GRID
        ↓
PASS 4: INTERACTION & FEEDBACK
        ↓
PASS 5: RESPONSIVE BEHAVIOR
        ↓
PASS 6: ACCESSIBILITY & CONTRAST
        ↓
PASS 7: RESTRAINT & FINAL POLISH
```

---

## Pass 1: Elimination (Reduction)
* **Goal:** Strip away visual debris that does not directly assist comprehension or user action.
* **Actions:**
  * Remove redundant bounding boxes, double borders, and excessive decorative icon badges.
  * Consolidate stacked labels where context is already self-evident.
  * Prune non-essential colors back to a disciplined neutral scale.

## Pass 2: Hierarchy & Contrast
* **Goal:** Establish clear, effortless visual reading order.
* **Actions:**
  * Validate that the primary element (tutor name) is immediately distinct from secondary information (subject, pricing).
  * Ensure the primary action ("View Profile" / "Contact Tutor") dominates secondary actions ("Back", "Filter").
  * Check that inactive states are quiet and do not compete with active content.

## Pass 3: Composition & Spatial Grid
* **Goal:** Unify layout rhythm across all screens.
* **Actions:**
  * Snap all margins, paddings, and component dimensions to the 8px spatial grid.
  * Verify baseline alignments between text blocks, avatars, and inline badges.
  * Ensure consistent card gutters (12px–16px) across mobile viewports.

## Pass 4: Interaction & Feedback
* **Goal:** Make the app feel alive and responsive under the user's fingertips.
* **Actions:**
  * Implement active/hover/pressed states for every tappable element.
  * Trigger native Telegram Haptic Feedback on critical tap interactions.
  * Provide skeleton loaders during data retrieval to eliminate jarring layout shifts.
  * Test instant modal appearance and smooth dismissals.

## Pass 5: Responsive Behavior
* **Goal:** Flawless layout across all mobile and tablet widths.
* **Actions:**
  * Validate at 375px (iPhone SE/mini), 390px (iPhone 13/14/15), 412px (Pixel / Galaxy), 768px (iPad Mini), and 1024px+ (Desktop Telegram).
  * Ensure zero horizontal overflow (`overflow-x: hidden`).
  * Ensure touch targets are at least 44×44px.

## Pass 6: Accessibility & Contrast
* **Goal:** Universal usability and clarity.
* **Actions:**
  * Verify text-to-background contrast exceeds WCAG AA (4.5:1 for regular text, 3:1 for large text).
  * Ensure semantic HTML elements (`<main>`, `<header>`, `<nav>`, `<button>`, `<input>`) are used properly.
  * Verify form inputs have associated labels or accessible aria-labels.

## Pass 7: Restraint & Final Polish
* **Goal:** Eliminate any remaining "AI template" aesthetic markers.
* **Actions:**
  * Verify that dark mode is a handcrafted deep zinc/charcoal experience rather than an inverted white canvas.
  * Confirm that typography feels editorial, professional, and tailored.
  * Confirm the product feels like a cohesive, thoughtful tutoring marketplace.
