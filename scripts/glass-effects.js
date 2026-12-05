/* A faint edge glint follows the pointer on JY//OS glass panels. */
(() => {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  let glintPanel = null;
  let glintFrame = 0;

  function clearGlint() {
    cancelAnimationFrame(glintFrame);
    glintFrame = 0;
    glintPanel?.style.removeProperty('--lg-px');
    glintPanel?.style.removeProperty('--lg-py');
    glintPanel = null;
  }

  document.addEventListener('pointermove', event => {
    const panel = root.dataset.glass === 'on' && root.dataset.style === 'tech' && event.pointerType !== 'touch'
      ? event.target.closest?.('.announcement, .hud') : null;
    if (panel !== glintPanel) clearGlint();
    if (!panel || glintFrame) return;
    glintPanel = panel;
    glintFrame = requestAnimationFrame(() => {
      glintFrame = 0;
      const box = panel.getBoundingClientRect();
      panel.style.setProperty('--lg-px', Math.round(event.clientX - box.left) + 'px');
      panel.style.setProperty('--lg-py', Math.round(event.clientY - box.top) + 'px');
    });
  }, { passive: true });
  document.addEventListener('pointerleave', clearGlint);
})();
