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
| `dati/sezioni.json` | i gruppi e progetti con colore, icona e descrizione breve (riquadri "Le nostre attività") |
| `dati/impostazioni.json` | il logo (header, footer e icona della scheda del browser); il file va in `img/logo/` |
| `dati/contatti.json` | email, telefono, indirizzo e social (footer e pagina Contatti) |
| `dati/pagine/*.json` | i testi descrittivi di ogni pagina: sottotitolo, presentazione, foto, riquadri, direttivo, domande frequenti |

### Il pannello dei contenuti (per chi non tocca il codice)
I file qui sopra si possono modificare con moduli semplici da **https://app.pagescms.org** (Pages CMS, gratuito).
Cosa mostra il pannello e con quali campi è deciso nel file `.pages.yml`: ogni salvataggio diventa una modifica
su GitHub e il sito si aggiorna da solo in un paio di minuti. Le foto caricate dal pannello finiscono in `img/foto/`
(quelle degli insegnanti in `img/insegnanti/`).

Se si aggiunge un nuovo campo a un file dati, va aggiunto anche in `.pages.yml`,
altrimenti il pannello, salvando, lo cancella.

### Foto compresse in automatico
Ogni volta che arrivano foto nuove in `img/`, GitHub le rimpicciolisce (lato massimo 1600 pixel), le comprime
e toglie i dati nascosti come la posizione GPS. Il nome del file resta uguale. Lo fa l'automatismo
`.github/workflows/comprimi-foto.yml` con lo script `strumenti/comprimi_foto.py` (dimensione e qualità sono in cima allo script).
Si può anche lanciare a mano su tutte le foto: su GitHub, scheda **Actions** → **Comprimi foto** → **Run workflow**.

### Come funzionano i testi delle pagine
Nell'HTML il `<main>` dice da quale file prendere i testi (`<main data-pagina="banda">` → `dati/pagine/banda.json`)
e gli elementi vuoti dicono quale testo mettere: `data-testo="sottotitolo"`, `data-paragrafi="descrizione"`
(le righe vuote dividono i paragrafi), `data-foto="foto"`, `data-riquadri="riquadri"`, `data-persone="direttivo"`, `data-faq="faq"`.
Il codice che li riempie è in `js/contenuti.js`, sezione "TESTI DELLE PAGINE".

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
La chiave dell'associazione è già in `CHIAVE_MODULI` in cima a `js/comune.js`.
Le richieste si vedono anche nel pannello di web3forms.com (ultimi 30 giorni).
