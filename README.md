# Sito MusiCanova Possagno

Sito statico (solo HTML, CSS e un po' di JavaScript), pensato per essere modificato facilmente.
Online su: https://loredepa-prj.github.io/musicanova-site/ (si aggiorna da solo a ogni modifica sul ramo `main`).

## Struttura
- `index.html` e le altre pagine `.html` → una per ogni sezione del sito
- `css/style.css` → tutti gli stili (i colori ufficiali rosso, blu e bianco sono in cima al file)
- `js/comune.js` → **header, menu e footer**, scritti una volta sola per tutte le pagine
  (per aggiungere una pagina al menu si modifica la lista `MENU`; i contatti del footer sono in `CONTATTI`)
- `js/contenuti.js` → legge i file della cartella `dati` e li mette nelle pagine
- `corso.html` → pagina unica che mostra il corso scelto (es. `corso.html?corso=tromba`)
- `dati/` → **i contenuti che cambiano spesso** (vedi sotto)
- `img/` → immagini (quelle attuali sono provvisorie); le foto degli eventi vanno in `img/foto/`

## Aggiornare i contenuti (senza toccare il resto del sito)
Tutto quello che cambia spesso sta nella cartella `dati`. Chi aggiorna il sito modifica solo questi file
e mette le foto nuove in `img/foto/` (le foto degli insegnanti in `img/insegnanti/`).

| File | Cosa contiene |
|---|---|
| `dati/eventi.json` | gli eventi: compaiono nel calendario, in home e nelle pagine dei gruppi |
| `dati/news.json` | le news (la più recente va in "prima pagina") |
| `dati/galleria.json` | gli album della fotogallery, divisi per anno da soli |
| `dati/carosello.json` | le foto che scorrono nella home |
| `dati/corsi.json` | i corsi della scuola di musica (ognuno ha la sua pagina automatica) |
| `dati/insegnanti.json` | insegnanti con foto, descrizione e palmares |
| `dati/sezioni.json` | i gruppi e progetti con il loro colore |

Esempio di evento:
```json
{ "data": "2027-01-06", "ora": "17:00", "sezione": "banda", "titolo": "Concerto", "luogo": "Chiesa", "descrizione": "..." }
```
`"sezione"` può essere: `banda`, `majorettes`, `junior-band`, `scuola`, `musicabili`, `yoga`, `associazione`.
Lo stesso campo si usa in news e album, così prendono il colore giusto e compaiono nella pagina del gruppo.

Attenzione: le date si scrivono sempre `anno-mese-giorno`, e tra un blocco e l'altro serve la virgola.

## Come vedere il sito sul computer
I contenuti vengono letti dai file `dati`, e il browser non li legge se si apre `index.html` col doppio clic.
Con Visual Studio Code: installa l'estensione **Live Server**, apri la cartella e premi "Go Live".
In alternativa guarda direttamente il sito online.

## Moduli (lezione di prova, Yoga e Musica, contatti)
Le richieste arrivano per email con il servizio gratuito Web3Forms (250 invii al mese).
Per attivarli: crea la chiave su https://web3forms.com con l'email dell'associazione e incollala in
`CHIAVE_MODULI` in cima a `js/comune.js`. Finché è vuota i moduli funzionano solo per prova.
