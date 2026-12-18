'use strict';

function setupWindowResize(win, desktop) {
  const directions = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
  directions.forEach(direction => {
    const handle = document.createElement('span');
    handle.className = `resize-handle resize-${direction}`;
    handle.setAttribute('aria-hidden', 'true');
    win.append(handle);

    handle.addEventListener('pointerdown', event => {
      if (event.button !== 0 || win.classList.contains('maximized')) return;
      event.preventDefault();
      const bounds = win.getBoundingClientRect();
      const area = desktop.getBoundingClientRect();
      const startX = event.clientX, startY = event.clientY;
      const left = bounds.left - area.left, top = bounds.top - area.top;
      const right = left + bounds.width, bottom = top + bounds.height;
      const minWidth = Math.min(260, desktop.clientWidth);
      const minHeight = Math.min(210, desktop.clientHeight);
      win.style.translate = 'none';
      win.style.left = `${left}px`;
      win.style.top = `${top}px`;
      win.style.width = `${bounds.width}px`;
      win.style.height = `${bounds.height}px`;
      handle.setPointerCapture(event.pointerId);

      const move = e => {
        const dx = e.clientX - startX, dy = e.clientY - startY;
        let l = left, r = right, t = top, b = bottom;
        if (direction.includes('w')) l = Math.max(0, Math.min(right - minWidth, left + dx));
        if (direction.includes('e')) r = Math.max(left + minWidth, Math.min(desktop.clientWidth, right + dx));
        if (direction.includes('n')) t = Math.max(0, Math.min(bottom - minHeight, top + dy));
        if (direction.includes('s')) b = Math.max(top + minHeight, Math.min(desktop.clientHeight, bottom + dy));
        win.style.left = `${l}px`;
        win.style.top = `${t}px`;
        win.style.width = `${r - l}px`;
        win.style.height = `${b - t}px`;
      };
      const end = () => {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', end);
        handle.removeEventListener('pointercancel', end);
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);
    });
  });
}
