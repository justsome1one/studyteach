# Design Technique Catalog

A curated repository of concrete visual techniques organized by desired UX outcome.

---

## 1. Hierarchy

### Technique: Scale & Weight Contrast
* **What it achieves:** Immediate visual reading order using font size and weight.
* **When to use:** Distinguishing tutor name from their subject and hourly rate.
* **When NOT to use:** Inside tight metadata rows where size jumps cause jagged baseline misalignments.
* **Example:** `font-size: 1.125rem; font-weight: 600;` for tutor name vs `font-size: 0.8125rem; color: var(--text-secondary);` for metadata.

### Technique: Progressive Disclosure
* **What it achieves:** Reduces cognitive overload on card lists by deferring complete bios to detail views.
* **When to use:** Tutor descriptions, extended credentials, and review histories.
* **When NOT to use:** Essential decision data (e.g. price per hour, subject, rating).
* **Example:** 2-line clamped preview on card; full biographical statement on the profile modal/page.

---

## 2. Emphasis

### Technique: Monochromatic Restraint with Single Accent
* **What it achieves:** Makes interactive primary actions (e.g. "Contact on Telegram", "Add Tutor") unmistakable.
* **When to use:** Primary action buttons and selected filter pills.
* **When NOT to use:** Decorative card backgrounds, secondary tags, or borders.
* **Example:** 90% neutral slate UI with a focused Telegram-blue or emerald action button.

### Technique: Isolated Whitespace
* **What it achieves:** Naturally draws the eye to an element without shouting in bright colors.
* **When to use:** Key price callouts or standalone profile headers.
* **When NOT to use:** High-density admin tables where compact vertical scanning is desired.
* **Example:** 24px vertical breathing room around hourly rate badges.

---

## 3. Organization & Grid

### Technique: 8px Spatial System
* **What it achieves:** Unifying layout rhythm and visual calm.
* **Scale:** `4px (micro)`, `8px (tight)`, `12px (compact)`, `16px (base)`, `24px (section)`, `32px (large)`, `48px (spacious)`.
* **When to use:** All paddings, gaps, and margins.
* **When NOT to use:** Typography line-heights (use relative units like 1.4–1.5).

### Technique: Horizontal Scrollable Chips with Sticky Context
* **What it achieves:** Compact categorization on mobile without vertical screen hogging.
* **When to use:** Subject filters on the marketplace home screen.
* **When NOT to use:** Critical multi-select filters requiring persistent visibility of all options.

---

## 4. Density & Admin Management

### Technique: Grouped Key-Value Pairs with Subtle Dividers
* **What it achieves:** High scannability for administrative records and data tables.
* **When to use:** Tutor status, creation dates, hourly rates, and toggle states in Admin view.
* **When NOT to use:** Marketing landing hero areas.
* **Example:** 1px hairline border (`var(--border-subtle)`) with tabular figures (`font-variant-numeric: tabular-nums`).

---

## 5. Premium Feel

### Technique: High-Definition Hairline Borders
* **What it achieves:** Crisp modern structure without heavy drop shadows.
* **When to use:** Card perimeters, input fields, modal dialogs.
* **When NOT to use:** Elements that already have distinct background contrasts.
* **Example:** `border: 1px solid rgba(0, 0, 0, 0.08)` (light) / `border: 1px solid rgba(255, 255, 255, 0.1)` (dark).

### Technique: Tailored Dark Surfaces
* **What it achieves:** Calm, eye-friendly night theme native to Telegram's dark mode.
* **When to use:** Dark mode surface layering: background `#0f141c`, card `#171f2c`, hover `#1f293b`.
* **When NOT to use:** Inverted pure black `#000000` with pure white `#ffffff` harsh contrasts.

---

## 6. Mobile UX & Telegram Native Integration

### Technique: Native Telegram BackButton Sync
* **What it achieves:** Seamless platform integration matching iOS/Android Telegram expectations.
* **When to use:** Navigating from Home to Profile or Admin views.
* **When NOT to use:** Top-level home screen.

### Technique: Thumb-Zone Floating Sticky CTAs
* **What it achieves:** Instant reachability for the primary conversion step.
* **When to use:** "Contact on Telegram" button in tutor profile view.
* **When NOT to use:** In informational screens where the user is just browsing.

---

## 7. Forms, States & Feedback

### Technique: Contextual Confirmation Dialogs
* **What it achieves:** Prevents accidental deletion of database entities with clear destruction cues.
* **When to use:** Deleting a tutor in the Admin dashboard.
* **When NOT to use:** Reversible actions like publishing/unpublishing.

### Technique: Skeleton Loading Surfaces
* **What it achieves:** Reduces perceived latency and prevents layout shift while fetching data.
* **When to use:** TeacherCard list during initial API load or filter changes.
* **When NOT to use:** Sub-50ms instant cached operations.
