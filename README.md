# Sito MusiCanova Possagno

Sito statico (solo HTML, CSS e un po' di JavaScript), pensato per essere modificato facilmente.
Online su: https://loredepa-prj.github.io/musicanova-site/ (si aggiorna da solo a ogni modifica sul ramo `main`).

## Struttura
- `index.html` e le altre pagine `.html` → una per ogni sezione del sito
- `css/style.css` → tutti gli stili (i colori ufficiali rosso, blu e bianco sono in cima al file)
- `js/comune.js` → **header, menu e footer**, scritti una volta sola per tutte le pagine
  (per aggiungere una pagina al menu si modifica la lista `MENU`; i contatti del footer sono in `CONTATTI`)
- `js/contenuti.js` → legge eventi, news e foto dalla cartella `dati` e li mette nelle pagine
- `dati/` → **i contenuti che cambiano spesso** (vedi sotto)
- `img/` → immagini (quelle attuali sono provvisorie); le foto degli eventi vanno in `img/foto/`

## Aggiornare eventi, news e foto (senza toccare il resto del sito)
Basta modificare i file nella cartella `dati`:

- `dati/eventi.json` → un blocco per evento. Gli eventi passati spariscono da soli dalla home
  e finiscono in "Eventi passati".
  ```json
  { "data": "2027-01-06", "ora": "17:00", "titolo": "Concerto", "luogo": "Chiesa", "descrizione": "..." }
  ```
- `dati/news.json` → `{ "data": "2026-12-15", "titolo": "...", "testo": "..." }`
- `dati/carosello.json` → le foto che scorrono nella home: `{ "foto": "img/foto/nome.jpg", "didascalia": "..." }`
- `dati/galleria.json` → un album per evento, con la sua lista di foto.

Attenzione: le date si scrivono sempre `anno-mese-giorno`, e tra un blocco e l'altro serve la virgola.

## Come vedere il sito sul computer
Eventi, news e foto vengono letti dai file `dati`, e il browser non li legge se si apre `index.html` col doppio clic.
Con Visual Studio Code: installa l'estensione **Live Server**, apri la cartella e premi "Go Live".
In alternativa guarda direttamente il sito online.

## Moduli
I moduli (lezione di prova e contatti) non sono ancora collegati a un servizio di invio: vedi il commento in fondo a `js/comune.js`.
