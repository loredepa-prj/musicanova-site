// =========================================================
// CONTENUTI CHE CAMBIANO SPESSO
// I testi NON si scrivono qui, ma nei file della cartella "dati":
//   dati/sezioni.json    → i gruppi e progetti, con il loro colore
//   dati/eventi.json     → gli eventi (calendario e liste)
//   dati/news.json       → le news
//   dati/corsi.json      → i corsi della scuola di musica
//   dati/insegnanti.json → gli insegnanti (con foto e palmares)
//   dati/carosello.json  → le foto che scorrono nella home
//   dati/galleria.json   → gli album della fotogallery
//   dati/impostazioni.json → il logo (header, footer e icona del browser)
//   dati/contatti.json   → email, telefono, indirizzo e social (footer e pagina Contatti)
//   dati/pagine/*.json   → i testi descrittivi di ogni pagina (un file per pagina)
// Questo file legge quei dati e li mette nelle pagine, nei punti
// segnati con un id (es. <div id="eventi-futuri">).
// =========================================================

const MESI = ["GEN", "FEB", "MAR", "APR", "MAG", "GIU", "LUG", "AGO", "SET", "OTT", "NOV", "DIC"];
const MESI_LUNGHI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

// ---------- STRUMENTI DI SERVIZIO ----------

// Trasforma "2027-01-06" in una data (senza problemi di fuso orario)
function leggiData(testo) {
  const [anno, mese, giorno] = testo.split("-").map(Number);
  return new Date(anno, mese - 1, giorno);
}

function dataLunga(testo) {
  const d = leggiData(testo);
  return `${d.getDate()} ${MESI_LUNGHI[d.getMonth()]} ${d.getFullYear()}`;
}

function oggi() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// Evita che un testo scritto nei dati venga letto come codice HTML
function pulisci(testo) {
  const div = document.createElement("div");
  div.textContent = testo ?? "";
  return div.innerHTML.replace(/"/g, "&quot;");
}

// Legge un file della cartella "dati" (una volta sola, poi lo ricorda)
const memoria = {};
function caricaDati(file) {
  if (!memoria[file]) memoria[file] = fetch("dati/" + file).then((r) => r.json());
  return memoria[file];
}

// Se i dati non si caricano (ad esempio aprendo il file col doppio clic)
function mostraErrore(contenitore) {
  contenitore.innerHTML =
    '<p class="avviso">Non riesco a caricare i contenuti. Apri il sito online oppure con "Live Server" (vedi README).</p>';
}

// Esegue una funzione solo se nella pagina c'è l'elemento con quell'id
async function seEsiste(id, funzione) {
  const elemento = document.getElementById(id);
  if (!elemento) return;
  try {
    await funzione(elemento);
  } catch (errore) {
    console.error(errore);
    mostraErrore(elemento);
  }
}

// Etichetta colorata di una sezione (Banda, Majorettes, ...)
const SEZIONI = {};
function etichetta(idSezione) {
  const s = SEZIONI[idSezione];
  if (!s) return "";
  return `<a class="etichetta" style="--colore:${s.colore}" href="${s.pagina}">${pulisci(s.nome)}</a>`;
}

// ---------- EVENTI ----------
function schedaEvento(evento) {
  const data = leggiData(evento.data);
  const colore = SEZIONI[evento.sezione]?.colore || "var(--rosso)";
  return `
    <article class="evento" style="--colore:${colore}">
      <div class="evento-data"><span>${data.getDate()}</span>${MESI[data.getMonth()]} ${data.getFullYear()}</div>
      <div>
        ${etichetta(evento.sezione)}
        <h3>${pulisci(evento.titolo)}</h3>
        <p class="evento-dove">Ore ${pulisci(evento.ora)} · ${pulisci(evento.luogo)}</p>
        ${evento.descrizione ? `<p>${pulisci(evento.descrizione)}</p>` : ""}
      </div>
    </article>`;
}

// Prende gli eventi, eventualmente solo quelli di una sezione (data-sezione="banda")
async function eventiPer(contenitore) {
  const eventi = await caricaDati("eventi.json");
  const sezione = contenitore.dataset.sezione;
  return sezione ? eventi.filter((e) => e.sezione === sezione) : eventi;
}

// <div id="eventi-futuri" data-quanti="3" data-sezione="banda">
async function eventiFuturi(contenitore) {
  let lista = (await eventiPer(contenitore))
    .filter((e) => leggiData(e.data) >= oggi())
    .sort((a, b) => leggiData(a.data) - leggiData(b.data));
  if (contenitore.dataset.quanti) lista = lista.slice(0, Number(contenitore.dataset.quanti));
  contenitore.innerHTML = lista.length
    ? lista.map(schedaEvento).join("")
    : '<p class="avviso">Nessun evento in programma al momento.</p>';
}

// <div id="eventi-passati" data-quanti="5">
async function eventiPassati(contenitore) {
  let lista = (await eventiPer(contenitore))
    .filter((e) => leggiData(e.data) < oggi())
    .sort((a, b) => leggiData(b.data) - leggiData(a.data));
  if (contenitore.dataset.quanti) lista = lista.slice(0, Number(contenitore.dataset.quanti));
  contenitore.innerHTML = lista.length
    ? lista.map(schedaEvento).join("")
    : '<p class="avviso">Ancora nessun evento.</p>';
}

// ---------- CALENDARIO ----------
// <div id="calendario"> mostra un mese alla volta, con gli eventi colorati
async function calendario(contenitore) {
  const eventi = await caricaDati("eventi.json");
  let mese = new Date(oggi().getFullYear(), oggi().getMonth(), 1);
  const nascoste = new Set(); // sezioni spente cliccando sulla legenda

  function disegna() {
    const anno = mese.getFullYear();
    const m = mese.getMonth();
    const giorniNelMese = new Date(anno, m + 1, 0).getDate();
    const primoGiorno = (new Date(anno, m, 1).getDay() + 6) % 7; // lunedì = 0

    let celle = "";
    for (let i = 0; i < primoGiorno; i++) celle += '<div class="cal-giorno vuoto"></div>';
    for (let g = 1; g <= giorniNelMese; g++) {
      const delGiorno = eventi.filter((e) => {
        const d = leggiData(e.data);
        return d.getFullYear() === anno && d.getMonth() === m && d.getDate() === g && !nascoste.has(e.sezione);
      });
      const eOggi = new Date(anno, m, g).getTime() === oggi().getTime() ? " oggi" : "";
      const voci = delGiorno.map((e) =>
        `<span class="cal-evento" style="--colore:${SEZIONI[e.sezione]?.colore || "#777"}" title="${pulisci(e.titolo)}">${pulisci(e.titolo)}</span>`
      ).join("");
      celle += `<div class="cal-giorno${eOggi}"><span class="cal-numero">${g}</span>${voci}</div>`;
    }

    const legenda = Object.values(SEZIONI).map((s) =>
      `<button class="legenda-voce${nascoste.has(s.id) ? " spenta" : ""}" data-sezione="${s.id}" style="--colore:${s.colore}">${pulisci(s.nome)}</button>`
    ).join("");

    contenitore.innerHTML = `
      <div class="cal-testa">
        <button class="cal-freccia" data-sposta="-1" aria-label="Mese precedente">‹</button>
        <h3>${MESI_LUNGHI[m]} ${anno}</h3>
        <button class="cal-freccia" data-sposta="1" aria-label="Mese successivo">›</button>
      </div>
      <div class="cal-griglia">
        <div class="cal-nome">Lun</div><div class="cal-nome">Mar</div><div class="cal-nome">Mer</div>
        <div class="cal-nome">Gio</div><div class="cal-nome">Ven</div><div class="cal-nome">Sab</div><div class="cal-nome">Dom</div>
        ${celle}
      </div>
      <div class="legenda"><span>Clicca per mostrare o nascondere:</span>${legenda}</div>`;
  }

  contenitore.addEventListener("click", function (evento) {
    const freccia = evento.target.closest("[data-sposta]");
    if (freccia) {
      mese = new Date(mese.getFullYear(), mese.getMonth() + Number(freccia.dataset.sposta), 1);
      disegna();
    }
    const voce = evento.target.closest(".legenda-voce");
    if (voce) {
      const id = voce.dataset.sezione;
      if (nascoste.has(id)) nascoste.delete(id);
      else nascoste.add(id);
      disegna();
    }
  });

  disegna();
}

// ---------- NEWS ----------
// <div id="news" data-quanti="3"> → elenco semplice (home)
async function newsElenco(contenitore) {
  let news = [...(await caricaDati("news.json"))].sort((a, b) => leggiData(b.data) - leggiData(a.data));
  if (contenitore.dataset.quanti) news = news.slice(0, Number(contenitore.dataset.quanti));
  contenitore.innerHTML = news.map((n) => `
    <article class="news">
      ${etichetta(n.sezione)}
      <p class="news-data">${dataLunga(n.data)}</p>
      <h3>${pulisci(n.titolo)}</h3>
      <p>${pulisci(n.testo)}</p>
    </article>`).join("");
}

// <div id="giornale"> → pagina news in stile giornale
async function giornale(contenitore) {
  const news = [...(await caricaDati("news.json"))].sort((a, b) => leggiData(b.data) - leggiData(a.data));
  const [primaPagina, ...altre] = news;
  if (!primaPagina) return;

  const articolo = (n, classe) => `
    <article class="${classe}">
      ${n.foto ? `<img src="${pulisci(n.foto)}" alt="">` : ""}
      <div>
        ${etichetta(n.sezione)}
        <p class="news-data">${dataLunga(n.data)}</p>
        <h3>${pulisci(n.titolo)}</h3>
        <p>${pulisci(n.testo)}</p>
      </div>
    </article>`;

  contenitore.innerHTML = `
    ${articolo(primaPagina, "giornale-apertura")}
    <div class="giornale-colonne">${altre.map((n) => articolo(n, "giornale-articolo")).join("")}</div>`;
}

// ---------- CAROSELLO (foto che scorrono nella home) ----------
async function carosello(contenitore) {
  const foto = await caricaDati("carosello.json");
  contenitore.querySelector(".slides").innerHTML = foto.map((f, i) => `
    <div class="slide${i === 0 ? " attiva" : ""}">
      <img src="${pulisci(f.foto)}" alt="${pulisci(f.didascalia)}">
      <p class="slide-didascalia">${pulisci(f.didascalia)}</p>
    </div>`).join("");

  const slides = contenitore.querySelectorAll(".slide");
  if (slides.length < 2) return;

  const SECONDI = 5; // cambia questo numero per andare più veloce o più lento
  let attuale = 0;

  function mostraSlide(numero) {
    slides[attuale].classList.remove("attiva");
    attuale = (numero + slides.length) % slides.length;
    slides[attuale].classList.add("attiva");
  }

  let timer = setInterval(() => mostraSlide(attuale + 1), SECONDI * 1000);
  function cambiaA(numero) {
    mostraSlide(numero);
    clearInterval(timer);
    timer = setInterval(() => mostraSlide(attuale + 1), SECONDI * 1000);
  }

  contenitore.querySelector(".sinistra").addEventListener("click", () => cambiaA(attuale - 1));
  contenitore.querySelector(".destra").addEventListener("click", () => cambiaA(attuale + 1));
}

// ---------- FOTO: miniature e foto ingrandita ----------
function miniatura(f) {
  return `
    <button class="galleria-foto" data-foto="${pulisci(f.foto)}" data-didascalia="${pulisci(f.didascalia)}">
      <img src="${pulisci(f.foto)}" alt="${pulisci(f.didascalia)}" loading="lazy">
    </button>`;
}

// Cliccando una miniatura si apre la foto ingrandita
function attivaIngrandimento(contenitore) {
  let grande = document.getElementById("foto-grande");
  if (!grande) {
    grande = document.createElement("div");
    grande.id = "foto-grande";
    grande.className = "foto-grande";
    grande.hidden = true;
    grande.innerHTML = "<figure><img src='' alt=''><p></p></figure>";
    document.body.append(grande);
    grande.addEventListener("click", () => (grande.hidden = true));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") grande.hidden = true; });
  }
  contenitore.addEventListener("click", function (evento) {
    const bottone = evento.target.closest(".galleria-foto");
    if (!bottone) return;
    grande.querySelector("img").src = bottone.dataset.foto;
    grande.querySelector("p").textContent = bottone.dataset.didascalia;
    grande.hidden = false;
  });
}

// <div id="galleria"> → tutta la fotogallery, divisa per anno e per evento
async function galleria(contenitore) {
  const album = [...(await caricaDati("galleria.json"))].sort((a, b) => leggiData(b.data) - leggiData(a.data));
  const anni = [...new Set(album.map((a) => leggiData(a.data).getFullYear()))];
  let annoScelto = "tutti";

  function disegna() {
    const bottoni = ["tutti", ...anni].map((anno) =>
      `<button class="filtro${String(anno) === String(annoScelto) ? " attivo" : ""}" data-anno="${anno}">${anno === "tutti" ? "Tutti gli anni" : anno}</button>`
    ).join("");

    let elenco = "";
    for (const anno of anni) {
      if (annoScelto !== "tutti" && String(anno) !== annoScelto) continue;
      const delAnno = album.filter((a) => leggiData(a.data).getFullYear() === anno);
      elenco += `<h2 class="anno">${anno}</h2>` + delAnno.map((a) => `
        <section class="album">
          <h3>${pulisci(a.album)}</h3>
          <p class="news-data">${dataLunga(a.data)} ${etichetta(a.sezione)}</p>
          <div class="album-griglia">${a.foto.map(miniatura).join("")}</div>
        </section>`).join("");
    }
    contenitore.innerHTML = `<div class="filtri">${bottoni}</div>${elenco}`;
  }

  contenitore.addEventListener("click", function (evento) {
    const filtro = evento.target.closest(".filtro");
    if (filtro) {
      annoScelto = filtro.dataset.anno;
      disegna();
    }
  });
  disegna();
  attivaIngrandimento(contenitore);
}

// <div id="foto-sezione" data-sezione="banda" data-quanti="6"> → le foto di un gruppo
async function fotoSezione(contenitore) {
  const album = [...(await caricaDati("galleria.json"))]
    .filter((a) => a.sezione === contenitore.dataset.sezione)
    .sort((a, b) => leggiData(b.data) - leggiData(a.data));
  const foto = album.flatMap((a) => a.foto).slice(0, Number(contenitore.dataset.quanti || 6));
  contenitore.innerHTML = foto.length
    ? `<div class="album-griglia">${foto.map(miniatura).join("")}</div>`
    : '<p class="avviso">Le foto arriveranno presto.</p>';
  attivaIngrandimento(contenitore);
}

// ---------- INSEGNANTI ----------
function fotoInsegnante(i) {
  return i.foto
    ? `<div class="insegnante-foto"><img src="${pulisci(i.foto)}" alt=""></div>`
    : '<div class="insegnante-foto">♪</div>';
}

function schedaInsegnante(i) {
  const palmares = (i.palmares || []).map((p) => `<li>${pulisci(p)}</li>`).join("");
  return `
    <article class="riquadro insegnante" id="${pulisci(i.id)}">
      ${fotoInsegnante(i)}
      <h3>${pulisci(i.nome)}</h3>
      <p class="insegnante-ruolo">${pulisci(i.ruolo)}</p>
      <p>${pulisci(i.descrizione)}</p>
      ${palmares ? `<h4>Palmares</h4><ul class="palmares">${palmares}</ul>` : ""}
    </article>`;
}

function schedaInsegnanteBreve(i) {
  return `
    <a class="riquadro insegnante-breve" href="insegnanti.html#${pulisci(i.id)}">
      ${fotoInsegnante(i)}
      <div>
        <h3>${pulisci(i.nome)}</h3>
        <p class="insegnante-ruolo">${pulisci(i.ruolo)}</p>
        <p>${pulisci(i.breve)}</p>
        <span class="link">Leggi la presentazione completa ›</span>
      </div>
    </a>`;
}

// <div id="insegnanti"> → tutti; con data-sezione="yoga" → solo quelli di quella sezione
async function insegnanti(contenitore) {
  let lista = await caricaDati("insegnanti.json");
  if (contenitore.dataset.sezione) lista = lista.filter((i) => i.sezioni.includes(contenitore.dataset.sezione));
  contenitore.innerHTML = lista.map(schedaInsegnante).join("");
  // Se si arriva da un link tipo insegnanti.html#insegnante-yoga, scorre fino a lui
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

// ---------- CORSI ----------
// <div id="corsi"> → tutti i corsi, ognuno cliccabile
async function corsi(contenitore) {
  const lista = await caricaDati("corsi.json");
  contenitore.innerHTML = lista.map((c) => `
    <a href="corso.html?corso=${pulisci(c.id)}" class="scheda">
      <span class="scheda-icona">${pulisci(c.icona)}</span>
      <h3>${pulisci(c.nome)}</h3>
      <p class="corso-eta">${pulisci(c.eta)}</p>
      <p>${pulisci(c.breve)}</p>
      <span class="link">Scopri il corso ›</span>
    </a>`).join("");
}

// <div id="corso"> → la pagina di un singolo corso (corso.html?corso=tromba)
async function corso(contenitore) {
  const id = new URLSearchParams(location.search).get("corso");
  const c = (await caricaDati("corsi.json")).find((x) => x.id === id);
  if (!c) {
    contenitore.innerHTML = '<p class="avviso">Corso non trovato. <a href="scuola-musica.html">Torna ai corsi</a></p>';
    return;
  }
  const tutti = await caricaDati("insegnanti.json");
  const docenti = tutti.filter((i) => c.insegnanti.includes(i.id));

  document.title = c.nome + " · MusiCanova Possagno";
  document.getElementById("corso-titolo").textContent = c.nome;
  document.getElementById("corso-sottotitolo").textContent = c.breve;

  contenitore.innerHTML = `
    <div class="due-colonne">
      <div>
        <h2>Il corso</h2>
        <p>${pulisci(c.descrizione)}</p>
        <p><strong>Età:</strong> ${pulisci(c.eta)}<br><strong>Quando:</strong> ${pulisci(c.orari)}</p>
        <a href="scuola-musica.html?corso=${pulisci(c.id)}#prova" class="bottone">Prenota una lezione di prova</a>
      </div>
      ${c.foto ? `<img src="${pulisci(c.foto)}" alt="${pulisci(c.nome)}">` : ""}
    </div>
    <h2 class="spazio-sopra">${docenti.length > 1 ? "Gli insegnanti" : "L'insegnante"}</h2>
    <div class="griglia">${docenti.map(schedaInsegnanteBreve).join("")}</div>`;
}

// <select id="scelta-corso"> → si riempie da solo con i corsi
async function sceltaCorso(select) {
  const lista = await caricaDati("corsi.json");
  select.innerHTML += lista.map((c) => `<option>${pulisci(c.nome)}</option>`).join("")
    + "<option>Junior Band</option><option>Non lo so ancora</option>";
  // Se si arriva dalla pagina di un corso, il corso è già scelto
  const id = new URLSearchParams(location.search).get("corso");
  const scelto = lista.find((c) => c.id === id);
  if (scelto) select.value = scelto.nome;
}

// ---------- TESTI DELLE PAGINE ----------
// Ogni pagina con <main data-pagina="banda"> prende i suoi testi da dati/pagine/banda.json.
// Nell'HTML si segna dove va ogni testo:
//   data-testo="sottotitolo"     → un testo semplice
//   data-paragrafi="descrizione" → un testo lungo; le righe vuote lo dividono in paragrafi
//   data-foto="foto"             → l'indirizzo di una foto
//   data-riquadri="riquadri"     → una lista di riquadri con titolo e testo
//   data-persone="direttivo"     → una lista di persone con nome e ruolo
//   data-faq="faq"               → una lista di domande e risposte

function paragrafi(testo) {
  return String(testo ?? "").split(/\n\s*\n/).filter((p) => p.trim())
    .map((p) => `<p>${pulisci(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
}

async function testiPagina(main) {
  const testi = await caricaDati("pagine/" + main.dataset.pagina + ".json");
  main.querySelectorAll("[data-testo]").forEach((el) => { el.textContent = testi[el.dataset.testo] ?? ""; });
  main.querySelectorAll("[data-paragrafi]").forEach((el) => { el.innerHTML = paragrafi(testi[el.dataset.paragrafi]); });
  main.querySelectorAll("[data-foto]").forEach((el) => {
    if (testi[el.dataset.foto]) el.src = testi[el.dataset.foto];
    else el.remove(); // nessuna foto scelta: si toglie il riquadro vuoto
  });
  main.querySelectorAll("[data-riquadri]").forEach((el) => {
    el.innerHTML = (testi[el.dataset.riquadri] || []).map((r) =>
      `<div class="riquadro"><h3>${pulisci(r.titolo)}</h3>${paragrafi(r.testo)}</div>`).join("");
  });
  main.querySelectorAll("[data-persone]").forEach((el) => {
    el.innerHTML = (testi[el.dataset.persone] || []).map((p) =>
      `<div class="riquadro centrato"><h3>${pulisci(p.nome)}</h3><p>${pulisci(p.ruolo)}</p></div>`).join("");
  });
  main.querySelectorAll("[data-faq]").forEach((el) => {
    el.innerHTML = (testi[el.dataset.faq] || []).map((f) =>
      `<details><summary>${pulisci(f.domanda)}</summary>${paragrafi(f.risposta)}</details>`).join("");
  });
}

// <div id="attivita"> → un riquadro per ogni gruppo o progetto, da dati/sezioni.json
// (con data-senza="associazione" si salta quella sezione)
async function attivita(contenitore) {
  const lista = Object.values(SEZIONI).filter((s) => s.id !== contenitore.dataset.senza);
  contenitore.innerHTML = lista.map((s) => `
    <a href="${pulisci(s.pagina)}" class="scheda">
      ${s.icona ? `<span class="scheda-icona">${pulisci(s.icona)}</span>` : ""}
      <h3>${pulisci(s.nome)}</h3>
      <p>${pulisci(s.breve)}</p>
    </a>`).join("");
}

// ---------- LOGO ----------
// <img data-logo> → il logo scelto in dati/impostazioni.json (anche come icona della scheda)
const LOGO_DI_RISERVA = "img/logo-provvisorio.svg";
async function logo() {
  let percorso = LOGO_DI_RISERVA;
  try {
    percorso = (await caricaDati("impostazioni.json")).logo || LOGO_DI_RISERVA;
  } catch (errore) {
    console.error(errore);
  }
  document.querySelectorAll("img[data-logo]").forEach((img) => {
    img.src = percorso;
    img.onerror = () => { if (!img.src.endsWith(LOGO_DI_RISERVA)) img.src = LOGO_DI_RISERVA; };
  });
  let icona = document.querySelector("link[rel='icon']");
  if (!icona) {
    icona = document.createElement("link");
    icona.rel = "icon";
    document.head.append(icona);
  }
  icona.href = percorso;
}

// ---------- CONTATTI ----------
// <span data-contatto="email"> → si riempie con il valore di dati/contatti.json
// <a data-contatto-link="facebook"> → link ai social (nascosto se vuoto)
async function contatti() {
  const c = await caricaDati("contatti.json");
  document.querySelectorAll("[data-contatto]").forEach((el) => { el.textContent = c[el.dataset.contatto] ?? ""; });
  document.querySelectorAll("[data-contatto-link]").forEach((el) => {
    const link = c[el.dataset.contattoLink];
    if (link) el.href = link;
    else el.hidden = true;
  });
  // Mappa: "mappa" contiene le coordinate della sede, es. "45.852, 11.880"
  document.querySelectorAll("[data-mappa]").forEach((el) => {
    const [lat, lon] = String(c.mappa || "45.852, 11.880").split(",").map(Number);
    const zona = [lon - 0.009, lat - 0.005, lon + 0.009, lat + 0.005].map((n) => n.toFixed(4)).join(",");
    el.src = `https://www.openstreetmap.org/export/embed.html?bbox=${zona}&layer=mapnik&marker=${lat},${lon}`;
  });
  // Se non c'è nessun social, si nasconde tutta la colonna "Seguici"
  document.querySelectorAll("[data-social]").forEach((el) => {
    el.hidden = !el.querySelector("[data-contatto-link]:not([hidden])");
  });
}

// ---------- AVVIO ----------
// Prima legge le sezioni (servono per i colori), poi riempie la pagina
caricaDati("sezioni.json")
  .then((lista) => { for (const s of lista) SEZIONI[s.id] = s; })
  .catch(() => {})
  .finally(function () {
    const main = document.querySelector("main[data-pagina]");
    if (main) testiPagina(main).catch((errore) => console.error(errore));
    contatti().catch((errore) => console.error(errore));
    logo();
    seEsiste("attivita", attivita);
    seEsiste("eventi-futuri", eventiFuturi);
    seEsiste("eventi-passati", eventiPassati);
    seEsiste("calendario", calendario);
    seEsiste("news", newsElenco);
    seEsiste("giornale", giornale);
    seEsiste("carosello", carosello);
    seEsiste("galleria", galleria);
    seEsiste("foto-sezione", fotoSezione);
    seEsiste("insegnanti", insegnanti);
    seEsiste("corsi", corsi);
    seEsiste("corso", corso);
    seEsiste("scelta-corso", sceltaCorso);
  });
