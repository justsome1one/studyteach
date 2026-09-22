# Design Interrogation Checklist

Use this checklist before considering any visual component, view, or document ready for production.

---

## 1. Purpose
- [ ] What specific goal is the user trying to accomplish on this screen?
- [ ] What is the single primary action the user should take?
- [ ] What piece of information is most important to that decision?
- [ ] What elements can be eliminated without reducing utility?
- [ ] Does the screen evoke trust, calm, and educational credibility?

## 2. Hierarchy
- [ ] What element does the eye land on first?
- [ ] Is the primary call-to-action immediately obvious without competing noise?
- [ ] Are secondary and tertiary actions visually quiet and subordinate?
- [ ] Is the information density appropriate for the viewport (mobile vs desktop)?
- [ ] Are multiple badges, colors, or icons competing for attention?

## 3. Typography
- [ ] Are font sizes proportionate across the scale (e.g. 11px, 13px, 15px, 17px, 22px, 28px)?
- [ ] Is line height comfortable for reading (1.4–1.6 for body, 1.1–1.25 for headings)?
- [ ] Are font weights restricted to intentional steps (e.g., 400 Regular, 500 Medium, 600 SemiBold)?
- [ ] Is text wrapping controlled, preventing awkward orphan words?
- [ ] Are labels, timestamps, and secondary metadata subdued in weight and tone?

## 4. Color & Contrast
- [ ] Is color used strictly to communicate hierarchy, state, or meaning?
- [ ] Is there a solid, quiet neutral foundation (slate/zinc/warm gray)?
- [ ] Are accent colors applied with strict restraint?
- [ ] Is the interface readable in high-glare environments (contrast >= 4.5:1 for body)?
- [ ] Does dark mode feel designed from scratch with deep charcoal surfaces rather than an inverted white?

## 5. Layout & Spacing
- [ ] Does every margin and padding adhere to the 8px spatial grid (4, 8, 12, 16, 24, 32, 48, 64px)?
- [ ] Are adjacent components consistently aligned along horizontal and vertical baselines?
- [ ] Is whitespace used deliberately to chunk related content?
- [ ] Are bounding card boxes necessary, or can whitespace and dividers achieve cleaner separation?
- [ ] Does the overall composition feel balanced?

## 6. Interaction & Mobile Context
- [ ] Are touch targets at least 44×44px with adequate thumb clearance?
- [ ] Is the active navigation state obvious at all times?
- [ ] Do interactions provide immediate visual and haptic feedback?
- [ ] Are loading states (skeletons), empty states, and error retries explicitly designed?
- [ ] Is Telegram WebApp BackButton and header color properly handled?

## 7. Distinctiveness
- [ ] Could this interface be mistaken for a generic template?
- [ ] Does the interface have a coherent personality reflecting modern educational excellence?
- [ ] Is there at least one standout, polished detail (e.g. custom subject selector or status pill)?
