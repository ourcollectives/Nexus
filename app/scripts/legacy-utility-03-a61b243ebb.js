
/* Keep the selected workspace discoverable in the horizontal mobile tabs.
   This observes existing renders only; it does not change workspace routing. */
(() => {
  const root = document.getElementById('app');
  if (!root) return;
  let pending = 0;
  const reveal = () => {
    pending = 0;
    const tabs = root.querySelector('.workspace-tabs');
    const selected = tabs?.querySelector('.workspace-option.active');
    if (!tabs || !selected || tabs.clientWidth === 0) return;
    const box = tabs.getBoundingClientRect();
    const active = selected.getBoundingClientRect();
    if (active.left < box.left + 12) tabs.scrollLeft -= (box.left + 12 - active.left);
    else if (active.right > box.right - 12) tabs.scrollLeft += (active.right - box.right + 12);
  };
  new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(reveal); })
    .observe(root, {childList: true});
  reveal();
})();
