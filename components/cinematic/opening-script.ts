// Inline once per document, before first paint. The fallback releases the page
// if hydration stalls, without cutting off a later replay from settings.
export const openingScript = `try {
  if (location.pathname === '/' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const root = document.documentElement;
    const started = String(performance.now());
    root.dataset.intro = started;
    setTimeout(() => { if (root.dataset.intro === started) delete root.dataset.intro; }, 4900);
  }
} catch {}`
