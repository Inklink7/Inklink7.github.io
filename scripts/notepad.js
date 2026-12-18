'use strict';

let noteDraft = '';
try {
  noteDraft = localStorage.getItem('inklink7-notepad') || '';
} catch (_) {
  // The editor remains usable even when browser storage is unavailable.
}

function setupNotepad(win) {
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
    if (action === 'select') {
      editor.focus();
      editor.select();
    }
  });

  editor.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      downloadNote();
    }
  });
}
