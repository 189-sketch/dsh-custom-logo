/**
 * dsh-custom-logo invariant companion.
 *
 * The plugin has no Host-side state to invariant-check; the browser half
 * owns its MutationObserver and CSS lifecycle. We still register a no-op
 * installer so the runtime can reserve the package name and detect
 * cross-reload drift.
 */
import type { Context } from '@deepseek-ai/cordis'
import type { InvariantInstaller } from '@deepseek-ai/dsh-invariants'

const PACKAGE_NAME = 'dsh-custom-logo'

/** Cordis plugin name. */
export const name = 'dsh-custom-logo-invariant'

/** Service required before the companion can reserve package ownership. */
export const inject = ['invariants']

/** No runtime invariant to install. */
const install: InvariantInstaller = () => {}

/**
 * Register this package's invariant companion.
 * @param ctx - Cordis context carrying the invariant service.
 * @returns the installed registration's disposer after setup succeeds.
 */
export const apply = (ctx: Context): Promise<() => void> =>
  Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install))