/**
 * uimoe — moe / kawaii web UI kit  (◕ᴗ◕✿)
 *
 *   import '@metdxt/uimoe/css';             // the stylesheet (dist/uimoe.css)
 *   import { toast } from '@metdxt/uimoe';  // registers every <moe-*> element as a side effect
 *
 * DOM-free renderers (Node/Bun/workers) are also available from '@metdxt/uimoe/svg'.
 *
 * This entry stays free of CSS imports so the shipped .d.ts files have no
 * side-effect import of a stylesheet (which would break a consumer's
 * `tsc --noEmit` unless they happen to load Vite's ambient types).
 * `src/lib.ts` is the bundle entry that also pulls the stylesheet in.
 */
export * from './svg/index';
export * from './elements/index';
export * from './fx/index';
