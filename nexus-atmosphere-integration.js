/* Official Atmosphere SDK v2: native bottom-left floating control.
   Do not re-parent the SDK shell into the sticky header. */
(() => {
  'use strict';
  const init = () => {
    if (!window.Atmosphere) return;
    window.Atmosphere.init({
      product: 'nexus-website',
      division: 'parent',
      defaults: { appearance: 'dark', background: 'original', motion: 50 },
      features: { physics: false, audio: false },
      onChange({resolved, effective}) {
        document.documentElement.dataset.nexusAppearance = resolved;
        document.body.classList.toggle('nexus-eco', effective?.performance === 'eco');
      }
    });
    document.querySelector('.at-trigger')?.setAttribute('title', 'Atmosphere experience settings');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
