/**
 * Bundle entry for both dist builds: loads the stylesheet (so Vite emits
 * dist/uimoe.css) and re-exports the whole public API.
 */
import './styles/index.css';

export * from './index';
