/**
 * dsh-custom-logo — node half.
 *
 * The browser half (src/client/index.ts) owns the runtime: CSS injection +
 * DOM replacement + floating panel. This Host half exists so the package
 * resolves as a Cordis plugin module and so it can later register host-side
 * capabilities (e.g. a `ctx.settings` namespace) without a republish.
 *
 * Typed against `@deepseek-ai/cordis` so plugin authors get autocomplete
 * for `ctx.webServer`, `ctx.settings`, etc., and so `pnpm run typecheck`
 * catches a misspelled service key.
 */
import type { Context } from '@deepseek-ai/cordis';
/** Cordis plugin name (registered with the Loader). */
export declare const name = "dsh-custom-logo-host";
/** No host dependencies; extend the list if you add a host capability. */
export declare const inject: string[];
export declare function apply(_ctx: Context): void;
