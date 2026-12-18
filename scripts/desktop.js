'use strict';

const desktop = document.getElementById('desktop');
const windows = document.getElementById('windows');
const tasks = document.getElementById('task-buttons');
const startButton = document.getElementById('start-button');
const startMenu = document.getElementById('start-menu');
const contextMenu = document.getElementById('context-menu');
const selection = document.getElementById('selection');
const icons = [...document.querySelectorAll('.desktop-icon')];
const openWindows = new Map();
let zIndex = 10;

const startImage = startButton.querySelector('img');
startImage.addEventListener('error', () => { startImage.hidden = true; });
if (startImage.complete && !startImage.naturalWidth) startImage.hidden = true;

function toggleStart(open) {
  startMenu.hidden = !open;
  startButton.setAttribute('aria-expanded', String(open));
}
function focusWindow(entry) {
  const restoring = entry.win.hidden;
  entry.win.hidden = false;
  entry.win.style.zIndex = ++zIndex;
  document.querySelectorAll('.task-button').forEach(button => button.classList.remove('active'));
  entry.task.classList.add('active');
  if (restoring) animateWindow(entry, true);
}

function minimizeWindow(entry) {
  if (entry.win.hidden) return;
  animateWindow(entry, false);
  entry.win.hidden = true;
  entry.task.classList.remove('active');
}
function openApp(id) {
  const app = apps[id];
  if (!app) return;
  toggleStart(false);
  contextMenu.hidden = true;
  if (openWindows.has(id)) {
    focusWindow(openWindows.get(id));
    return;
  }
  const win = document.getElementById('window-template').content.firstElementChild.cloneNode(true);
  const task = document.createElement('button');
  win.setAttribute('aria-label', app.title);
  win.querySelector('.window-title').textContent = app.title;
  win.querySelector('.window-icon').dataset.icon = id;
  win.querySelector('.window-content').innerHTML = app.html;
  task.className = 'task-button';
  const taskIcon = document.createElement('span');
  taskIcon.className = 'task-icon';
  taskIcon.dataset.icon = id;
  taskIcon.setAttribute('aria-hidden', 'true');
  task.append(taskIcon, document.createTextNode(app.title));
  task.title = app.title;
  tasks.append(task);
  windows.append(win);
  const entry = { win, task };
  openWindows.set(id, entry);
  focusWindow(entry);

  if (id === 'calculator') {
    win.classList.add('calculator');
    win.querySelector('.window-toolbar').hidden = true;
    win.querySelector('.window-status').hidden = true;
    setupCalculator(win);
  }
  setupWindowResize(win, desktop);

  if (id === 'notepad') setupNotepad(win);

  task.addEventListener('click', () => {
    if (!win.hidden && task.classList.contains('active')) {
      minimizeWindow(entry);
    } else focusWindow(entry);
  });
  win.addEventListener('pointerdown', () => focusWindow(entry));
  win.addEventListener('click', event => {
    const action = event.target.closest('button[data-window-action]')?.dataset.windowAction;
    if (action === 'close') {
      cancelWindowTransition(entry);
      win.remove();
      task.remove();
      openWindows.delete(id);
    } else if (action === 'minimize') {
      minimizeWindow(entry);
    } else if (action === 'maximize') {
      toggleMaximize(entry);
    } else if (action === 'help') {
      openApp('about');
    }
  });

  const bar = win.querySelector('.title-bar');
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || win.classList.contains('maximized')) return;
    event.preventDefault();
    cancelWindowTransition(entry);
    const bounds = win.getBoundingClientRect();
    const desktopBounds = desktop.getBoundingClientRect();
    const dx = event.clientX - bounds.left;
    const dy = event.clientY - bounds.top;
    win.style.left = `${bounds.left - desktopBounds.left}px`;
    win.style.top = `${bounds.top - desktopBounds.top}px`;
    win.style.translate = 'none';
    bar.setPointerCapture(event.pointerId);
    const move = e => {
      const x = Math.max(0, Math.min(desktop.clientWidth - 60, e.clientX - desktopBounds.left - dx));
      const y = Math.max(0, Math.min(desktop.clientHeight - 32, e.clientY - desktopBounds.top - dy));
      win.style.left = `${x}px`;
      win.style.top = `${y}px`;
    };
    const end = () => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', end);
      bar.removeEventListener('pointercancel', end);
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  });

  animateWindow(entry, true);
}

function clearSelection() {
  icons.forEach(icon => icon.classList.remove('selected'));
}
icons.forEach(icon => {
  icon.addEventListener('click', event => {
    if (!event.ctrlKey && !event.metaKey) clearSelection();
    icon.classList.add('selected');
    if (event.detail === 0 || matchMedia('(pointer: coarse)').matches) openApp(icon.dataset.app);
  });
  icon.addEventListener('dblclick', () => openApp(icon.dataset.app));
});
startButton.addEventListener('click', () => {
  contextMenu.hidden = true;
  toggleStart(startMenu.hidden);
});
document.getElementById('shutdown').addEventListener('click', () => toggleStart(false));
document.querySelectorAll('.quick-launch [data-app]').forEach(button => {
  button.addEventListener('click', () => openApp(button.dataset.app));
});
startMenu.querySelectorAll('[data-app]').forEach(button => {
  button.addEventListener('click', () => openApp(button.dataset.app));
});
document.addEventListener('pointerdown', event => {
  if (!startMenu.contains(event.target) && !startButton.contains(event.target)) toggleStart(false);
  if (!contextMenu.contains(event.target)) contextMenu.hidden = true;
});

desktop.addEventListener('contextmenu', event => {
  if (event.target.closest('.window')) return;
  event.preventDefault();
  toggleStart(false);
  contextMenu.hidden = false;
  contextMenu.style.left = `${Math.max(0, Math.min(event.clientX, desktop.clientWidth - contextMenu.offsetWidth))}px`;
  contextMenu.style.top = `${Math.max(0, Math.min(event.clientY, desktop.clientHeight - contextMenu.offsetHeight))}px`;
});
contextMenu.addEventListener('click', event => {
  const action = event.target.closest('button')?.dataset.action;
  contextMenu.hidden = true;
  if (action === 'refresh') clearSelection();
  if (action === 'about') openApp('about');
});
desktop.addEventListener('pointerdown', event => {
  if (event.button !== 0 || event.target.closest('.desktop-icon, .window, .context-menu, #rover')) return;
  clearSelection();
  const x = event.clientX, y = event.clientY;
  selection.hidden = false;
  selection.style.cssText = `left:${x}px;top:${y}px;width:0;height:0`;
  desktop.setPointerCapture(event.pointerId);
  const move = e => {
    const left = Math.min(x, e.clientX), top = Math.min(y, e.clientY);
    const right = Math.max(x, e.clientX), bottom = Math.max(y, e.clientY);
    selection.style.cssText = `left:${left}px;top:${top}px;width:${right-left}px;height:${bottom-top}px`;
    icons.forEach(icon => {
      const r = icon.getBoundingClientRect();
      icon.classList.toggle('selected', right > r.left && left < r.right && bottom > r.top && top < r.bottom);
    });
  };
  const end = () => {
    selection.hidden = true;
    desktop.removeEventListener('pointermove', move);
    desktop.removeEventListener('pointerup', end);
    desktop.removeEventListener('pointercancel', end);
  };
  desktop.addEventListener('pointermove', move);
  desktop.addEventListener('pointerup', end);
  desktop.addEventListener('pointercancel', end);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    toggleStart(false);
    contextMenu.hidden = true;
    clearSelection();
  }
});
function updateClock() {
  document.getElementById('clock').textContent = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 10000);
