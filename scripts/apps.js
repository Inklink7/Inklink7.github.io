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
  calculator: {
    title: 'Calcolatrice',
    html: ''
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
