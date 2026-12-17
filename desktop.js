'use strict';

// Contenuti del CV: sostituisci questi testi con i tuoi dati.
const apps = {
  profile: {
    title: 'Il mio profilo', icon: '👤',
    html: `<h1>Riccardo Marcaccio</h1><p>Benvenuto nel mio desktop personale.</p><h2>Profilo</h2><p class="note">Aggiungi qui una breve presentazione, il tuo ruolo e ciò che ti appassiona.</p>`
  },
  experience: {
    title: 'Esperienze', icon: '📁',
    html: `<h1>Esperienze</h1><p>Il mio percorso professionale e formativo.</p><p class="note">Qui potrai inserire ruoli, aziende, date e formazione.</p>`
  },
  skills: {
    title: 'Competenze', icon: '💻',
    html: `<h1>Competenze</h1><p>Strumenti, tecnologie e abilità.</p><p class="note">Qui potrai aggiungere le tue competenze tecniche e personali.</p>`
  },
  projects: {
    title: 'Progetti', icon: '📂',
    html: `<h1>Progetti</h1><h2>EG6 Highway Runner</h2><p>Un piccolo gioco arcade con una Civic EG6. Il progetto è attualmente in sviluppo locale.</p><h2>Altri progetti</h2><p>Scopri i repository pubblici sul mio <a href="https://github.com/Inklink7?tab=repositories" target="_blank" rel="noopener noreferrer">profilo GitHub ↗</a>.</p>`
  },
  contact: {
    title: 'Contatti', icon: '✉️',
    html: `<h1>Contatti</h1><p>Puoi trovarmi su <a href="https://github.com/Inklink7" target="_blank" rel="noopener noreferrer">GitHub: Inklink7 ↗</a>.</p><p class="note">Aggiungi qui i recapiti che desideri rendere pubblici.</p>`
  },
  notepad: {
    title: 'appunti.txt - Blocco note',
    html: `<textarea class="notepad-editor" aria-label="Contenuto di appunti.txt" spellcheck="false"></textarea>`
  },
  recycle: {
    title: 'Cestino', icon: '🗑️',
    html: `<h1>Cestino</h1><p>Il cestino è vuoto.</p><p class="note">Anche le idee scartate meritano una seconda possibilità.</p>`
  },
  about: {
    title: 'Informazioni sul desktop', icon: '❔',
    html: `<h1>Benvenuto!</h1><p>Questo sito è un piccolo desktop ispirato a Windows XP.</p><p>Seleziona un'icona con un clic e aprila con un doppio clic o premendo Invio. Su touch basta un tocco. Trascina le barre delle finestre, usa il menu Start e prova il clic destro sul desktop.</p>`
  }
};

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
let noteDraft = '';
try {
  noteDraft = localStorage.getItem('inklink7-notepad') || '';
} catch (_) {
  // The editor remains usable even when browser storage is unavailable.
}

const startImage = startButton.querySelector('img');
startImage.addEventListener('error', () => { startImage.hidden = true; });
if (startImage.complete && !startImage.naturalWidth) startImage.hidden = true;

function toggleStart(open) {
  startMenu.hidden = !open;
  startButton.setAttribute('aria-expanded', String(open));
}
function focusWindow(entry) {
  entry.win.hidden = false;
  entry.win.style.zIndex = ++zIndex;
  document.querySelectorAll('.task-button').forEach(button => button.classList.remove('active'));
  entry.task.classList.add('active');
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
  win.classList.add('opening');
  setTimeout(() => win.classList.remove('opening'), 500);

  if (id === 'notepad') {
    win.classList.add('notepad');
    const editor = win.querySelector('.notepad-editor');
    const status = win.querySelector('.window-status');
    const toolbar = win.querySelector('.window-toolbar');
    toolbar.innerHTML = '<button type="button" data-note-action="download">Salva come .txt</button><button type="button" data-note-action="select">Seleziona tutto</button>';
    editor.value = noteDraft;
    status.textContent = 'Gli appunti vengono salvati in questo browser, se disponibile.';
    editor.addEventListener('input', () => {
      noteDraft = editor.value;
      try {
        localStorage.setItem('inklink7-notepad', noteDraft);
        status.textContent = 'Salvato in questo browser.';
      } catch (_) {
        status.textContent = 'Salvataggio nel browser non disponibile: scarica il file prima di uscire.';
      }
    });
    function downloadNote() {
      const url = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'appunti.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    toolbar.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.noteAction;
      if (action === 'download') downloadNote();
      if (action === 'select') { editor.focus(); editor.select(); }
    });
    editor.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        downloadNote();
      }
    });
  }

  task.addEventListener('click', () => {
    if (!win.hidden && task.classList.contains('active')) {
      win.hidden = true;
      task.classList.remove('active');
    } else focusWindow(entry);
  });
  win.addEventListener('pointerdown', () => focusWindow(entry));
  win.addEventListener('click', event => {
    const action = event.target.closest('button[data-window-action]')?.dataset.windowAction;
    if (action === 'close') {
      win.remove();
      task.remove();
      openWindows.delete(id);
    } else if (action === 'minimize') {
      win.hidden = true;
      task.classList.remove('active');
    } else if (action === 'maximize') {
      win.classList.toggle('maximized');
      win.querySelector('.window-controls [data-window-action="maximize"]').setAttribute('aria-label', win.classList.contains('maximized') ? 'Ripristina' : 'Ingrandisci');
    } else if (action === 'help') {
      openApp('about');
    }
  });

  const bar = win.querySelector('.title-bar');
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || win.classList.contains('maximized')) return;
    event.preventDefault();
    const bounds = win.getBoundingClientRect();
    const dx = event.clientX - bounds.left;
    const dy = event.clientY - bounds.top;
    bar.setPointerCapture(event.pointerId);
    const move = e => {
      const x = Math.max(0, Math.min(desktop.clientWidth - 60, e.clientX - dx));
      const y = Math.max(0, Math.min(desktop.clientHeight - 32, e.clientY - dy));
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
  if (event.button !== 0 || event.target.closest('.desktop-icon, .window, .context-menu')) return;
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
