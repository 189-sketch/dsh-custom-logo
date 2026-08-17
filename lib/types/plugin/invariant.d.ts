/**
 * dsh-custom-logo invariant companion.
 *
 * The plugin has no Host-side state to invariant-check; the browser half
 * owns its MutationObserver and CSS lifecycle. We still register a no-op
 * installer so the runtime can reserve the package name and detect
 * cross-reload drift.
 */
import type { Context } from '@deepseek-ai/cordis';
/** Cordis plugin name. */
export declare const name = "dsh-custom-logo-invariant";
/** Service required before the companion can reserve package ownership. */
export declare const inject: string[];
/**
 * Register this package's invariant companion.
 * @param ctx - Cordis context carrying the invariant service.
 * @returns the installed registration's disposer after setup succeeds.
 */
export declare const apply: (ctx: Context) => Promise<() => void>;
