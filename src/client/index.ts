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

import type { Context } from '@deepseek-ai/cordis'
import './logo.module.css'

/** Cordis client plugin name (matches package.json + tsdown bundle id). */
export const name = 'dsh-custom-logo'

/** No client-side cordis services needed — we only use ctx.effect / event APIs. */
export const inject: string[] = []

// ── Types ────────────────────────────────────────────────────────────────

type LogoMode = 'default' | 'image' | 'text'
type LogoAlign = 'left' | 'center' | 'right'

interface LogoState {
  mode: LogoMode
  imageDataUrl: string
  text: string
  color: string
  align: LogoAlign
  fontSize: number | null
}

const DEFAULT_FONT_SIZE = 18
const MIN_FONT_SIZE = 10
const MAX_FONT_SIZE = 48
const SIDEBAR_COLLAPSED_PX = 90 // anything narrower than this counts as the rail

// ── Persistence adapter ──────────────────────────────────────────────────

interface Persistence {
  read(): LogoState | null
  write(next: LogoState): void
}

function makeBrowserPersistence(key: string): Persistence {
  return {
    read() {
      try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return null
        return normalize(JSON.parse(raw))
      } catch {
        return null
      }
    },
    write(next) {
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* ignore quota / privacy-mode errors */
      }
    },
  }
}

function normalize(raw: unknown): LogoState | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Partial<LogoState>
  const mode: LogoMode = r.mode === 'image' || r.mode === 'text' ? r.mode : 'default'
  const align: LogoAlign = r.align === 'left' || r.align === 'right' ? r.align : 'center'
  const fs = typeof r.fontSize === 'number' && Number.isFinite(r.fontSize) ? r.fontSize : null
  return {
    mode,
    imageDataUrl: typeof r.imageDataUrl === 'string' ? r.imageDataUrl : '',
    text: typeof r.text === 'string' ? r.text.slice(0, 64) : '',
    color: typeof r.color === 'string' && /^#[0-9a-f]{3,8}$/i.test(r.color) ? r.color : '#111111',
    align,
    fontSize: fs === null ? null : Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, Math.round(fs))),
  }
}

// ── Tiny reactive store ─────────────────────────────────────────────────

function createStore(initial: LogoState, persistence: Persistence) {
  let value: LogoState = persistence.read() ?? initial
  const listeners = new Set<() => void>()
  const persist = (next: LogoState): void => {
    value = next
    persistence.write(next)
    for (const l of [...listeners]) {
      try { l() } catch { /* a failing listener must not strand the rest */ }
    }
  }
  return {
    get: (): LogoState => value,
    subscribe: (cb: () => void): (() => void) => {
      listeners.add(cb)
      return () => { listeners.delete(cb) }
    },
    actions: {
      setMode: (mode: LogoMode) => persist({ ...value, mode }),
      setImage: (imageDataUrl: string) => persist({ ...value, imageDataUrl }),
      setText: (text: string) => persist({ ...value, text }),
      setColor: (color: string) => persist({ ...value, color }),
      setAlign: (align: LogoAlign) => persist({ ...value, align }),
      setFontSize: (fontSize: number | null) => persist({ ...value, fontSize }),
      reset: () => persist({ ...initial }),
    },
  }
}

type Store = ReturnType<typeof createStore>

// ── Sidebar detection ───────────────────────────────────────────────────

/**
 * Detect whether the DSH sidebar is in the collapsed (rail) state. DSH
 * renders the rail at 56-72 px wide; expanded at ~280 px. We compare the
 * `[data-clogo-row]` button — if it has been measured narrower than 90 px
 * we treat the sidebar as collapsed and skip painting entirely. The
 * original DSH chrome is in charge in that case (a single toggle button,
 * no wordmark, no fish mark).
 */
function isSidebarCollapsed(): boolean {
  const row = document.querySelector('[data-clogo-row]') as HTMLElement | null
  if (row === null) return true
  return row.getBoundingClientRect().width < SIDEBAR_COLLAPSED_PX
}

// ── DOM painting — pure function, idempotent ────────────────────────────

const WORDMARK = 'svg[viewBox="0 0 182 24"][aria-hidden="true"]'
const FISH = 'svg[viewBox="0 0 23.16 17.04"][aria-hidden="true"]'
const SLOT_ATTR = 'data-clogo-slot'
const ROW_ATTR = 'data-clogo-row'
const SETTINGS_ATTR = 'data-clogo-handle'

/** Element we paint relative to. DSH renders the wordmark in a `<button>`; we
 * mark that button with `data-clogo-row` on first sight (so the collapse
 * detection has a stable anchor) and reuse it for paint placement. */
function ensureRowMarked(): HTMLElement | null {
  const svg = document.querySelector<SVGSVGElement>(WORDMARK)
  const row = svg?.closest('button') ?? null
  if (row !== null && !row.hasAttribute(ROW_ATTR)) {
    row.setAttribute(ROW_ATTR, '1')
  }
  return row
}

function paintAll(state: LogoState, onOpenSettings: () => void): void {
  // The settings handle is the singleton for the entire plugin lifetime —
  // we never remove it during a paint (a previous version did, which caused
  // the handle to be permanently detached from the DOM because the
  // MutationObserver kept re-painting). We only update its parent (the
  // brand button, which may change identity across paints) and its
  // position/visibility.

  // Slot replacement: drop any old injected slots first (these are cheap
  // and idempotent), then mark the row so collapse detection has an anchor.
  document.querySelectorAll(`[${SLOT_ATTR}]`).forEach((el) => { el.remove() })

  const brandButton = ensureRowMarked()

  // Bail out in the collapsed rail — DSH has replaced the logo row with a
  // single toggle button at this width. Hide ours until the sidebar expands.
  if (brandButton === null || isSidebarCollapsed()) {
    hideSettingsHandle()
    return
  }

  // ── Slot replacement (image / text modes only) ────────────────────────
  if (state.mode !== 'default') {
    const targets = [
      ...document.querySelectorAll<SVGSVGElement>(WORDMARK),
      ...document.querySelectorAll<SVGSVGElement>(FISH),
    ]

    for (const svg of targets) {
      const parent = svg.parentElement
      if (!parent) continue

      const slot = document.createElement('span')
      slot.setAttribute(SLOT_ATTR, '1')
      slot.setAttribute('data-align', state.align)

      // Keep the original button geometry so the wordmark button keeps its
      // "New session" click target.
      const rect = svg.getBoundingClientRect()
      const height = Math.max(rect.height || 24, 18)
      slot.style.height = `${height}px`
      slot.style.width = '100%'

      if (state.mode === 'image' && state.imageDataUrl) {
        const img = document.createElement('img')
        img.src = state.imageDataUrl
        img.alt = ''
        img.draggable = false
        slot.appendChild(img)
      } else if (state.mode === 'text' && state.text) {
        const span = document.createElement('span')
        span.textContent = state.text
        span.style.color = state.color
        const size = state.fontSize ?? Math.round(height * 0.85)
        span.style.fontSize = `${size}px`
        slot.appendChild(span)
      } else {
        // Mode set but no payload yet: render nothing rather than a broken img.
        continue
      }

      parent.insertBefore(slot, svg)
    }
  }

  // ── Settings handle (always, default + image + text) ──────────────────
  // The handle is the singleton [data-clogo-handle] child of the brand
  // button. Position is computed from the button's current bounding rect.
  ensureSettingsHandle(brandButton, onOpenSettings)
}

/**
 * Move the singleton handle off-screen and make it non-interactive. We
 * do not removeChild because that's the operation React uses to unmount
 * children — keeping it in the DOM (just hidden) means React has nothing
 * to interfere with. We always restore `pointer-events: auto` on show so
 * a previous hide never strands the handle as unclickable.
 */
function hideSettingsHandle(): void {
  if (settingsHandleSingleton === null) return
  settingsHandleSingleton.style.left = '-9999px'
  settingsHandleSingleton.style.top = '-9999px'
  settingsHandleSingleton.style.opacity = '0'
  settingsHandleSingleton.style.pointerEvents = 'none'
}

// ── Settings handle (singleton, child of the brand button) ──────────────

let settingsHandleSingleton: HTMLElement | null = null
let settingsHandleParent: HTMLElement | null = null
/** Buttons we have already bound hover listeners to. WeakSet so discarded
 * brand buttons do not leak the entry. */
const hoverBoundButtons = new WeakSet<HTMLElement>()
let documentClickDelegationBound = false
let settingsOpenCallback: (() => void) | null = null

function ensureSettingsHandle(brandButton: HTMLElement, onOpenSettings: () => void): void {
  settingsOpenCallback = onOpenSettings

  if (settingsHandleSingleton === null) {
    const handle = document.createElement('span')
    handle.setAttribute(SETTINGS_ATTR, '1')
    handle.setAttribute('role', 'button')
    handle.setAttribute('aria-label', 'Custom logo settings')
    handle.setAttribute('title', 'Custom logo settings')
    handle.textContent = '\u2699' // ⚙
    handle.tabIndex = 0
    // Initial off-screen position; the first positionHandleOver() call will
    // move it into place. Pointer events stay on so the first hover-to-show
    // works without flicker.
    handle.style.position = 'absolute'
    handle.style.width = '22px'
    handle.style.height = '22px'
    handle.style.display = 'inline-flex'
    handle.style.alignItems = 'center'
    handle.style.justifyContent = 'center'
    handle.style.borderRadius = '50%'
    handle.style.background = 'rgba(31, 41, 55, 0.92)'
    handle.style.color = '#fff'
    handle.style.fontSize = '13px'
    handle.style.lineHeight = '1'
    handle.style.cursor = 'pointer'
    handle.style.zIndex = '10'
    handle.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.25)'
    handle.style.padding = '0'
    handle.style.userSelect = 'none'
    handle.style.opacity = '0'
    handle.style.transition = 'opacity 120ms ease, background-color 120ms ease'
    handle.style.pointerEvents = 'auto'
    handle.style.left = '-9999px'
    handle.style.top = '-9999px'

    // The CSS [data-clogo-row]:hover [data-clogo-handle] rule does the
    // visible show/hide on hover. The handle's own hover listeners exist
    // only to keep the handle visible while the pointer crosses the 6px
    // gap between the wordmark right edge and the handle left edge.
    let visibleTimer: number | undefined
    const show = (): void => {
      if (visibleTimer !== undefined) {
        window.clearTimeout(visibleTimer)
        visibleTimer = undefined
      }
      handle.style.opacity = '1'
      handle.style.pointerEvents = 'auto'
    }
    const scheduleHide = (): void => {
      if (visibleTimer !== undefined) window.clearTimeout(visibleTimer)
      visibleTimer = window.setTimeout(() => {
        handle.style.opacity = '0'
        handle.style.pointerEvents = 'none'
        visibleTimer = undefined
      }, 200)
    }
    handle.addEventListener('mouseenter', show)
    handle.addEventListener('mouseleave', scheduleHide)
    handle.addEventListener('focus', show)
    handle.addEventListener('blur', scheduleHide)

    // Bind document-level click delegation once. Capture phase so we beat
    // any stopPropagation in DSH's React event handlers. We define `stop` as
    // a real local arrow function — a previous version of this code passed
    // the global `window.stop` (which aborts page loading) by mistake; that
    // bug surfaced as an "Illegal invocation" throw inside the click
    // handler, which is why the modal used to never open.
    const stopEvent = (e: Event): void => {
      e.preventDefault()
      e.stopPropagation()
      e.stopImmediatePropagation?.()
    }
    bindDocumentClickDelegation(stopEvent)

    settingsHandleSingleton = handle
  }

  // Re-parent the singleton ONLY when the brand button identity changed
  // (DSH re-renders the wordmark with a fresh <button> on certain
  // transitions). On every other paint we just reposition — moving an
  // already-attached child into the same parent is a no-op and avoids
  // detaching/re-attaching the element, which would lose any in-flight
  // hover state.
  if (settingsHandleParent !== brandButton) {
    if (settingsHandleSingleton.parentElement !== brandButton) {
      settingsHandleSingleton.remove()
      brandButton.appendChild(settingsHandleSingleton)
    }
    settingsHandleParent = brandButton
    // A new brand button means the old hover listeners on the previous
    // button died with it; bind on this fresh one.
    bindWordmarkHover(brandButton)
  }

  // Position relative to the brand button (its offset parent).
  positionHandleOver(brandButton)
}

/**
 * Position the handle over the right edge of the brand button. The handle
 * is `position: absolute` and its offset parent is the brand button (the
 * row has `position: relative` set by the [data-clogo-row] CSS rule). We
 * therefore compute coordinates relative to that button, not to whatever
 * higher-up positioned ancestor the browser would otherwise pick — a
 * previous version of this code used the sidebar root as the coordinate
 * origin, which silently produced wildly wrong coordinates because the
 * root had no `position: relative` of its own.
 */
function positionHandleOver(brandButton: HTMLElement): void {
  if (settingsHandleSingleton === null) return
  const rect = brandButton.getBoundingClientRect()
  // The brand button is the offset parent for [data-clogo-handle] (the row
  // has position: relative via CSS). We use the button's own rect as the
  // origin, which equals the offset parent's content-box top-left in
  // viewport coordinates when the button's padding/border are zero (DSH's
  // .brand has no padding/border).
  const x = rect.width - 22 - 6  // 22 = handle width, 6 = right margin
  const y = rect.height / 2
  settingsHandleSingleton.style.left = `${x}px`
  settingsHandleSingleton.style.top = `${y}px`
  settingsHandleSingleton.style.right = 'auto'
  // Belt-and-suspenders: the show path restores pointer-events; ensure it
  // here too so a paint that runs while hidden still leaves the handle
  // clickable once the user hovers.
  settingsHandleSingleton.style.pointerEvents = 'auto'
  settingsHandleSingleton.style.transform = 'translateY(-50%)'
}

/**
 * Bind mouseenter/mouseleave to the brand button so the user only needs to
 * point at any part of the wordmark (a wide hover target) — the 22x22
 * handle is too small to reliably hit. We bind exactly once per
 * button-identity via `hoverBoundButtons` so repeated paints on the same
 * brand button do not accumulate duplicate listeners.
 */
function bindWordmarkHover(brandButton: HTMLElement): void {
  if (hoverBoundButtons.has(brandButton)) return
  hoverBoundButtons.add(brandButton)

  const show = (): void => {
    if (settingsHandleSingleton === null) return
    settingsHandleSingleton.style.opacity = '1'
    settingsHandleSingleton.style.pointerEvents = 'auto'
  }
  const scheduleHide = (): void => {
    if (settingsHandleSingleton === null) return
    settingsHandleSingleton.style.opacity = '0'
    settingsHandleSingleton.style.pointerEvents = 'none'
  }
  brandButton.addEventListener('mouseenter', show)
  brandButton.addEventListener('mouseleave', scheduleHide)
}

function bindDocumentClickDelegation(stop: (e: Event) => void): void {
  if (documentClickDelegationBound) return
  document.addEventListener('click', (e) => {
    const target = e.target as Node | null
    if (target === null) return
    const start = (target.nodeType === 1 ? target as Element : target.parentElement) ?? null
    if (start === null) return
    const hit = start.closest(`[${SETTINGS_ATTR}]`)
    if (hit === null) return
    stop(e)
    if (settingsOpenCallback !== null) settingsOpenCallback()
  }, true /* capture: beat DSH's stopPropagation */)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const target = e.target as Node | null
    if (target === null) return
    const start = (target.nodeType === 1 ? target as Element : target.parentElement) ?? null
    if (start === null) return
    const hit = start.closest(`[${SETTINGS_ATTR}]`)
    if (hit === null) return
    stop(e)
    if (settingsOpenCallback !== null) settingsOpenCallback()
  }, true)
  documentClickDelegationBound = true
}

// ── Settings modal — appears in its own Shadow DOM host ──────────────────

interface SettingsHandle {
  dispose(): void
  /** Programmatic open (called from the in-wordmark ⚙ handle). */
  open(): void
}

function mountSettingsModal(store: Store): SettingsHandle {
  const host = document.createElement('div')
  host.setAttribute('data-clogo-modal-host', '1')
  host.style.cssText = 'all: initial;'
  document.body.appendChild(host)

  const shadow = host.attachShadow({ mode: 'open' })

  const style = document.createElement('style')
  style.textContent = `
    :host { all: initial; }
    .modal {
      position: fixed; inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex; align-items: center; justify-content: center;
      z-index: 2147483001;
    }
    .card {
      width: min(92vw, 480px);
      max-height: 84vh; overflow: auto;
      background: #fff; color: #111827;
      border-radius: 12px;
      box-shadow: 0 12px 48px rgba(0, 0, 0, 0.3);
      padding: 20px 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 14px; line-height: 1.5;
    }
    h2 { margin: 0 0 16px; font-size: 16px; font-weight: 600; }
    .row { margin-bottom: 14px; }
    label { display: block; font-size: 11px; text-transform: uppercase;
      color: #6b7280; margin-bottom: 4px; letter-spacing: 0.04em; }
    input[type=text], textarea {
      width: 100%; box-sizing: border-box;
      border: 1px solid #d1d5db; border-radius: 6px;
      padding: 6px 10px; font-size: 14px;
    }
    input[type=color] { width: 48px; height: 32px; padding: 0; border: none; }
    input[type=range] { width: 100%; }
    .modes, .aligns { display: flex; gap: 6px; }
    .modes button, .aligns button {
      flex: 1; padding: 6px 8px;
      border: 1px solid #d1d5db; border-radius: 6px;
      background: #fff; cursor: pointer; font-size: 13px; color: #374151;
    }
    .modes button.active, .aligns button.active {
      background: #2563eb; color: #fff; border-color: #2563eb;
    }
    .slider-row { display: flex; align-items: center; gap: 8px; }
    .slider-row input[type=range] { flex: 1; }
    .slider-row .val {
      font-variant-numeric: tabular-nums; min-width: 42px;
      text-align: right; color: #6b7280;
    }
    .preview {
      border: 1px dashed #d1d5db; border-radius: 6px;
      padding: 10px; display: flex; align-items: center; justify-content: center;
      height: 48px; background: #f9fafb; overflow: hidden;
    }
    .preview img { max-height: 40px; max-width: 200px; }
    .preview span { font-weight: 600; line-height: 1; }
    .actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
    .actions button {
      padding: 6px 12px; border-radius: 6px;
      border: 1px solid #d1d5db; background: #fff;
      cursor: pointer; font-size: 13px; color: #374151;
    }
    .actions .primary { background: #2563eb; color: #fff; border-color: #2563eb; }
    .help { font-size: 11px; color: #6b7280; margin-top: 4px; }
  `
  shadow.appendChild(style)

  const modal = document.createElement('div')
  modal.className = 'modal'
  modal.style.display = 'none'
  modal.innerHTML = `
    <div class="card">
      <h2>Custom Logo</h2>
      <div class="row">
        <label>Mode</label>
        <div class="modes" data-modes>
          <button type="button" data-mode="default">Default</button>
          <button type="button" data-mode="image">Image</button>
          <button type="button" data-mode="text">Text</button>
        </div>
      </div>
      <div class="row" data-image-row>
        <label>Upload image (PNG/SVG/JPG, &lt; 256 KB)</label>
        <input type="file" accept="image/*" data-file />
        <p class="help">Encoded as data URL into localStorage.</p>
      </div>
      <div class="row" data-text-row>
        <label>Brand text</label>
        <input type="text" maxlength="32" placeholder="e.g. Acme" data-text />
      </div>
      <div class="row" data-style-row>
        <label>Alignment</label>
        <div class="aligns" data-aligns>
          <button type="button" data-align="left">Left</button>
          <button type="button" data-align="center">Center</button>
          <button type="button" data-align="right">Right</button>
        </div>
      </div>
      <div class="row" data-font-row>
        <label>Font size (text mode only — double-click "auto" to reset)</label>
        <div class="slider-row">
          <input type="range" min="10" max="48" step="1" data-fontsize />
          <span class="val" data-fontsize-val>auto</span>
        </div>
      </div>
      <div class="row" data-color-row>
        <label>Color (text mode only)</label>
        <input type="color" data-color />
      </div>
      <div class="row">
        <label>Preview</label>
        <div class="preview" data-preview></div>
      </div>
      <div class="actions">
        <button type="button" data-reset>Reset</button>
        <button type="button" data-cancel>Close</button>
      </div>
    </div>
  `
  shadow.appendChild(modal)
  const card = modal.querySelector('.card') as HTMLElement
  modal.addEventListener('click', (e) => { if (e.target === modal) close() })

  const open = (): void => {
    modal.style.display = 'flex'
    syncFromStore()
  }
  const close = (): void => {
    modal.style.display = 'none'
  }
  card.querySelectorAll<HTMLButtonElement>('.modes button').forEach((b) => {
    b.addEventListener('click', () => {
      const mode = b.dataset.mode as LogoMode | undefined
      if (mode) store.actions.setMode(mode)
      syncFromStore()
    })
  })

  const fileInput = card.querySelector('[data-file]') as HTMLInputElement
  fileInput.addEventListener('change', () => {
    const f = fileInput.files?.[0]
    if (!f) return
    if (f.size > 256 * 1024) {
      alert('Image too large (max 256 KB). Compress it first.')
      fileInput.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      store.actions.setImage(String(reader.result || ''))
      store.actions.setMode('image')
      syncFromStore()
    }
    reader.readAsDataURL(f)
  })

  const textInput = card.querySelector('[data-text]') as HTMLInputElement
  textInput.addEventListener('input', () => {
    store.actions.setText(textInput.value)
    syncFromStore()
  })

  const colorInput = card.querySelector('[data-color]') as HTMLInputElement
  colorInput.addEventListener('input', () => {
    store.actions.setColor(colorInput.value)
    syncFromStore()
  })

  card.querySelectorAll<HTMLButtonElement>('.aligns button').forEach((b) => {
    b.addEventListener('click', () => {
      const align = b.dataset.align as LogoAlign | undefined
      if (align) store.actions.setAlign(align)
      syncFromStore()
    })
  })

  const fontSizeInput = card.querySelector('[data-fontsize]') as HTMLInputElement
  const fontSizeVal = card.querySelector('[data-fontsize-val]') as HTMLElement
  fontSizeInput.addEventListener('input', () => {
    const v = Number(fontSizeInput.value)
    store.actions.setFontSize(v)
    syncFromStore()
  })
  fontSizeVal.addEventListener('dblclick', () => {
    store.actions.setFontSize(null)
    syncFromStore()
  })
  fontSizeVal.title = 'Double-click to reset to auto-fit'

  card.querySelector('[data-reset]')?.addEventListener('click', () => {
    store.actions.reset()
    syncFromStore()
  })
  card.querySelector('[data-cancel]')?.addEventListener('click', close)

  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && modal.style.display !== 'none') close()
  }
  document.addEventListener('keydown', onKey)

  const unsubscribe = store.subscribe(syncFromStore)

  function syncFromStore(): void {
    const snapshot = store.get()
    card.querySelectorAll<HTMLButtonElement>('.modes button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === snapshot.mode)
    })

    const imgRow = card.querySelector('[data-image-row]') as HTMLElement
    const textRow = card.querySelector('[data-text-row]') as HTMLElement
    const styleRow = card.querySelector('[data-style-row]') as HTMLElement
    const fontRow = card.querySelector('[data-font-row]') as HTMLElement
    const colorRow = card.querySelector('[data-color-row]') as HTMLElement
    imgRow.style.display = snapshot.mode === 'image' ? '' : 'none'
    textRow.style.display = snapshot.mode === 'text' ? '' : 'none'
    const showStyle = snapshot.mode === 'image' || snapshot.mode === 'text'
    styleRow.style.display = showStyle ? '' : 'none'
    fontRow.style.display = snapshot.mode === 'text' ? '' : 'none'
    colorRow.style.display = snapshot.mode === 'text' ? '' : 'none'

    if (document.activeElement !== textInput) textInput.value = snapshot.text
    colorInput.value = snapshot.color

    card.querySelectorAll<HTMLButtonElement>('.aligns button').forEach((b) => {
      b.classList.toggle('active', b.dataset.align === snapshot.align)
    })

    if (snapshot.fontSize === null) {
      fontSizeInput.value = String(DEFAULT_FONT_SIZE)
      fontSizeVal.textContent = 'auto'
    } else {
      fontSizeInput.value = String(snapshot.fontSize)
      fontSizeVal.textContent = `${snapshot.fontSize}px`
    }

    const preview = card.querySelector('[data-preview]') as HTMLElement
    preview.innerHTML = ''
    preview.style.justifyContent =
      snapshot.align === 'left' ? 'flex-start' :
      snapshot.align === 'right' ? 'flex-end' : 'center'
    if (snapshot.mode === 'image' && snapshot.imageDataUrl) {
      const img = document.createElement('img')
      img.src = snapshot.imageDataUrl
      preview.appendChild(img)
    } else if (snapshot.mode === 'text' && snapshot.text) {
      const span = document.createElement('span')
      span.textContent = snapshot.text
      span.style.color = snapshot.color
      span.style.fontSize = `${snapshot.fontSize ?? DEFAULT_FONT_SIZE}px`
      preview.appendChild(span)
    } else if (snapshot.mode === 'default') {
      const span = document.createElement('span')
      span.textContent = 'deepseek harness'
      preview.appendChild(span)
    } else {
      preview.textContent = '(empty)'
    }
  }

  return {
    dispose() {
      unsubscribe()
      document.removeEventListener('keydown', onKey)
      host.remove()
    },
    open,
  }
}

// ── Apply ───────────────────────────────────────────────────────────────

export function apply(ctx: Context): void {
  const STORAGE_KEY = 'dsh.custom-logo.v1'
  const initial: LogoState = {
    mode: 'default',
    imageDataUrl: '',
    text: '',
    color: '#111111',
    align: 'center',
    fontSize: null,
  }
  const persistence = makeBrowserPersistence(STORAGE_KEY)
  const store = createStore(initial, persistence)

  // The settings modal lives in its own Shadow DOM host. Open is exposed
  // to paint() via this closure so the in-wordmark handle can pop it open
  // without going through the store.
  const modal = mountSettingsModal(store)

  // Paint + repaint on every store change.
  paintAll(store.get(), () => { modal.open() })
  const unsubscribeStore = store.subscribe(() => paintAll(store.get(), () => { modal.open() }))

  // Repaint on sidebar/chat DOM mutations (sidebar collapse/expand, new
  // sessions, re-render). The observer would otherwise form a feedback loop:
  // paintAll inserts [data-clogo-slot] nodes, those mutations fire this
  // callback, which calls paintAll again, ad infinitum. Two guards break
  // the loop:
  //   1. A reentrant flag — while paintAll is running (or has scheduled a
  //      follow-up), ignore the callback.
  //   2. A coalescing timer — debounce bursts of mutations into a single
  //      repaint via the next animation frame.
  let repaintScheduled = false
  let repaintInFlight = false
  const observer = new MutationObserver(() => {
    if (repaintInFlight || repaintScheduled) return
    repaintScheduled = true
    requestAnimationFrame(() => {
      repaintScheduled = false
      repaintInFlight = true
      try { paintAll(store.get(), () => { modal.open() }) } finally { repaintInFlight = false }
    })
  })
  observer.observe(document.body, { childList: true, subtree: true })

  ctx.effect(() => () => {
    unsubscribeStore()
    observer.disconnect()
    modal.dispose()
    // Clear all of our injected nodes.
    document.querySelectorAll(`[${SLOT_ATTR}]`).forEach((el) => { el.remove() })
    document.querySelectorAll(`[${SETTINGS_ATTR}]`).forEach((el) => { el.remove() })
    settingsHandleSingleton = null
    settingsHandleParent = null
    documentClickDelegationBound = false
  }, 'custom-logo: dispose')
}