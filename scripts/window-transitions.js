'use strict';

function cancelWindowTransition(entry) {
  if (!entry.transition) return;
  entry.transition.cancel();
  entry.transition = null;
  entry.ghost.remove();
  entry.ghost = null;
  entry.win.style.visibility = '';
}

function animateTitleBar(entry, from, to) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate || !from.width || !to.width) return;

  const ghost = entry.win.querySelector('.title-bar').cloneNode(true);
  ghost.classList.add('window-transition');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.setAttribute('inert', '');
  ghost.querySelectorAll('button').forEach(button => button.tabIndex = -1);
  document.body.append(ghost);

  const frame = rect => ({
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`
  });
  entry.win.style.visibility = 'hidden';
  const animation = ghost.animate([frame(from), frame(to)], {
    duration: 200,
    easing: 'ease-in-out',
    fill: 'both'
  });
  entry.transition = animation;
  entry.ghost = ghost;
  animation.finished.then(() => {
    if (entry.transition === animation) cancelWindowTransition(entry);
  }, () => {});
}

function animateWindow(entry, opening) {
  cancelWindowTransition(entry);
  const windowRect = entry.win.querySelector('.title-bar').getBoundingClientRect();
  const taskRect = entry.task.getBoundingClientRect();
  animateTitleBar(entry, opening ? taskRect : windowRect, opening ? windowRect : taskRect);
}

function toggleMaximize(entry) {
  cancelWindowTransition(entry);
  const win = entry.win;
  const bar = win.querySelector('.title-bar');
  const from = bar.getBoundingClientRect();
  win.classList.toggle('maximized');
  win.querySelector('.window-controls [data-window-action="maximize"]').setAttribute(
    'aria-label',
    win.classList.contains('maximized') ? 'Ripristina' : 'Ingrandisci'
  );
  animateTitleBar(entry, from, bar.getBoundingClientRect());
}
