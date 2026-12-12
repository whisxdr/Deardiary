/**
 * Project environment variables, merged into the declaration from `vite/client`.
 *
 * Only keys the app reads belong here: an unlisted variable would silently type as
 * `any`, and a typo would compile.
 */
interface ImportMetaEnv {
  readonly VITE_ENABLE_SPEED_INSIGHTS?: 'true' | 'false';
}
