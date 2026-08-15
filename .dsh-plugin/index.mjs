/**
 * dsh-chain-toggle-all — host half.
 *
 * The node half is an empty apply: it exists so the plugin appears in the
 * host cordis.yml / Loader, while the browser half ships through
 * exports["./client"] and is discovered through the dsh.client manifest
 * declaration. All functionality lives client-side.
 */

export const name = 'dsh-chain-toggle-all'

/** @param {import('@deepseek-ai/cordis').Context} ctx - host root context. */
export function apply(_ctx) {
  // Intentionally empty: this plugin is browser-only.
}
