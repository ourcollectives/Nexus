
if (window.visualViewport) {
  const setViewportHeight = () => document.documentElement.style.setProperty('--nx-visual-height', window.visualViewport.height + 'px');
  window.visualViewport.addEventListener('resize', setViewportHeight);
  setViewportHeight();
}
