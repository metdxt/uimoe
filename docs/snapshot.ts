// Runs before the uimoe elements are defined (module evaluation order),
// so we capture each demo's *authored* markup, not the rendered SVG.
for (const demo of document.querySelectorAll<HTMLElement>('.demo:not([data-nocode])')) {
  demo.dataset.src = demo.innerHTML;
}
