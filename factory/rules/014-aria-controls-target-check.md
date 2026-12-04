# Rules 014-aria-controls-target-check

## Patterns
- The `aria-controls` condition mirrors the exact mount condition of its target, including container state — on phones `#dock-panel` disappears when the sheet closes while `dockPanel` is still set (`app/src/ui/BottomStack.tsx`, `MobileSheet.tsx`); conditioning on the store flag alone leaves a dangling reference.
- An id shared by sibling components for a singleton target (e.g. `dock-panel` in `Dock`, `Tabs`, `DockPanel`) may stay a literal instead of `useId` — the #43 rule says `useId`, and following it there would need a context or store just to pass the id.
- An e2e step that a test is meant to exercise is not wrapped in `if (await x.isVisible())` — `app/tests/e2e/mobileA11y.spec.ts:83` makes the phone search "opener" step optional, so the test would still pass if the opener vanished.

## Don'ts
- Never run prettier on `docs/STATE.md` — it reformatted the whole file (57 changed lines instead of 8); `format:check` covers `app/` only.
