/**
 * dsh-custom-logo — browser half.
 *
 * Replaces the DSH top-left BrandWordmark with a user-chosen image, text, or
 * default (none — DSH shows the original). Settings are exposed as a small
 * "⚙" handle that appears at the right edge of the wordmark on hover — a
 * "click to configure" affordance in place of a separate floating FAB.
 *
 * Behavior contract:
 *   - Default mode: no slot, no settings handle, DSH renders normally.
 *   - Image / Text mode: injects a [data-clogo-slot] next to the wordmark's
 *     `<svg>`, hides the SVG via the CSS sibling selector. The settings
 *     handle is always present (it is the only way to *enter* a mode).
 *   - Sidebar collapsed (rail): DSH does not render `.brand` at all, only
 *     the toggle button. paint() is a no-op — no slot, no handle, no
 *     obstruction of the toggle.
 *
 * DOM anchoring uses the only attribute stable across CSS Module rebuilds:
 *   - BrandWordmark:  svg[viewBox="0 0 182 24"][aria-hidden="true"]
 *   - FishLogo:       svg[viewBox="0 0 23.16 17.04"][aria-hidden="true"]
 *
 * ── Settings handle placement (bug fix)
 *
 * The handle is a singleton `<span data-clogo-handle>` that lives **inside
 * the brand `<button>` itself**, not on the sidebar root. This is critical:
 *
 *   1. The handle is a descendant of `[data-clogo-row]`, so the CSS rule
 *      `[data-clogo-row]:hover [data-clogo-handle] { opacity: 1 }` matches
 *      when the pointer enters the wordmark. Without this descendant
 *      relationship, CSS hover never fires.
 *
 *   2. The handle's offset parent is the brand button. The row has
 *      `position: relative` (set by `[data-clogo-row] { position: relative }`),
 *      so `position: absolute` on the handle is anchored to the row, not to
 *      some distant shell ancestor. Coordinates computed as
 *      `(rect.right - rowRect.left - width, rect.verticalCenter - rowRect.top)`
 *      place the handle exactly where the user expects.
 *
 *   3. paint() never removes the singleton. Removing it on every repaint
 *      orphans the node from the DOM (paintAll → removeChild →
 *      ensureSettingsHandle → re-append → MutationObserver → paintAll → …)
 *      and the handle is permanently detached.
 *
 *   4. Listeners are bound per-button-identity: a WeakSet tracks which
 *      button the hover listeners have already been attached to, so identical
 *      brand buttons across paints do not accumulate duplicate listeners.
 */
import type { Context } from '@deepseek-ai/cordis';
import './logo.module.css';
/** Cordis client plugin name (matches package.json + tsdown bundle id). */
export declare const name = "dsh-custom-logo";
/** No client-side cordis services needed — we only use ctx.effect / event APIs. */
export declare const inject: string[];
export declare function apply(ctx: Context): void;
