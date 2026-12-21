// =========================================================
// CONTENUTI CHE CAMBIANO SPESSO: eventi, news, foto
// I testi NON si scrivono qui, ma nei file della cartella "dati":
//   dati/eventi.json     → gli eventi (quelli passati spariscono da soli dalla home)
//   dati/news.json       → le news
//   dati/carosello.json  → le foto che scorrono nella home
//   dati/galleria.json   → gli album della fotogallery
// Questo file legge quei dati e li mette nella pagina.
// =========================================================

const MESI = ["GEN", "FEB", "MAR", "APR", "MAG", "GIU", "LUG", "AGO", "SET", "OTT", "NOV", "DIC"];
const MESI_LUNGHI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

// Trasforma "2027-01-06" in una data (senza problemi di fuso orario)
function leggiData(testo) {
  const [anno, mese, giorno] = testo.split("-").map(Number);
  return new Date(anno, mese - 1, giorno);
}

// Evita che un testo scritto nei dati venga letto come codice HTML
function pulisci(testo) {
  const div = document.createElement("div");
  div.textContent = testo || "";
  return div.innerHTML.replace(/"/g, "&quot;");
}

// Legge un file della cartella "dati"
async function caricaDati(file) {
  const risposta = await fetch("dati/" + file);
  return risposta.json();
}

// Se i dati non si caricano (ad esempio aprendo il file col doppio clic)
function mostraErrore(contenitore) {
  contenitore.innerHTML =
    '<p class="avviso">Non riesco a caricare i contenuti. Apri il sito online oppure con "Live Server" (vedi README).</p>';
}

// ---------- EVENTI ----------
// <div id="eventi-futuri" data-quanti="3"> mostra i prossimi 3 eventi
// <div id="eventi-passati"> mostra gli eventi già passati
function schedaEvento(evento) {
  const data = leggiData(evento.data);
  return `
    <article class="evento">
      <div class="evento-data"><span>${data.getDate()}</span>${MESI[data.getMonth()]} ${data.getFullYear()}</div>
      <div>
        <h3>${pulisci(evento.titolo)}</h3>
        <p class="evento-dove">Ore ${pulisci(evento.ora)} · ${pulisci(evento.luogo)}</p>
        ${evento.descrizione ? `<p>${pulisci(evento.descrizione)}</p>` : ""}
      </div>
    </article>`;
}

async function mostraEventi() {
  const futuri = document.getElementById("eventi-futuri");
  const passati = document.getElementById("eventi-passati");
  if (!futuri && !passati) return;

  try {
    const eventi = await caricaDati("eventi.json");
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    if (futuri) {
      let lista = eventi
        .filter((e) => leggiData(e.data) >= oggi)
        .sort((a, b) => leggiData(a.data) - leggiData(b.data));
      if (futuri.dataset.quanti) lista = lista.slice(0, Number(futuri.dataset.quanti));
      futuri.innerHTML = lista.length
        ? lista.map(schedaEvento).join("")
        : '<p class="avviso">Nessun evento in programma al momento.</p>';
    }

    if (passati) {
      const lista = eventi
        .filter((e) => leggiData(e.data) < oggi)
        .sort((a, b) => leggiData(b.data) - leggiData(a.data));
      passati.innerHTML = lista.map(schedaEvento).join("");
    }
  } catch (errore) {
    mostraErrore(futuri || passati);
  }
}

// ---------- NEWS ----------
// <div id="news" data-quanti="3"> mostra le ultime 3 news
async function mostraNews() {
  const contenitore = document.getElementById("news");
  if (!contenitore) return;

  try {
    let news = await caricaDati("news.json");
    news.sort((a, b) => leggiData(b.data) - leggiData(a.data));
    if (contenitore.dataset.quanti) news = news.slice(0, Number(contenitore.dataset.quanti));

    contenitore.innerHTML = news.map(function (n) {
      const data = leggiData(n.data);
      return `
        <article class="news">
          <p class="news-data">${data.getDate()} ${MESI_LUNGHI[data.getMonth()]} ${data.getFullYear()}</p>
          <h3>${pulisci(n.titolo)}</h3>
          <p>${pulisci(n.testo)}</p>
        </article>`;
    }).join("");
  } catch (errore) {
    mostraErrore(contenitore);
  }
}

// ---------- CAROSELLO (foto che scorrono nella home) ----------
async function mostraCarosello() {
  const carosello = document.getElementById("carosello");
  if (!carosello) return;

  try {
    const foto = await caricaDati("carosello.json");
    carosello.querySelector(".slides").innerHTML = foto.map((f, i) => `
      <div class="slide${i === 0 ? " attiva" : ""}">
        <img src="${pulisci(f.foto)}" alt="${pulisci(f.didascalia)}">
        <p class="slide-didascalia">${pulisci(f.didascalia)}</p>
      </div>`).join("");
  } catch (errore) {
    return;
  }

  const slides = carosello.querySelectorAll(".slide");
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

  carosello.querySelector(".sinistra").addEventListener("click", () => cambiaA(attuale - 1));
  carosello.querySelector(".destra").addEventListener("click", () => cambiaA(attuale + 1));
}

// ---------- FOTOGALLERY ----------
async function mostraGalleria() {
  const contenitore = document.getElementById("galleria");
  if (!contenitore) return;

  try {
    const album = await caricaDati("galleria.json");
    album.sort((a, b) => leggiData(b.data) - leggiData(a.data));

    contenitore.innerHTML = album.map(function (a) {
      const data = leggiData(a.data);
      const foto = a.foto.map((f) => `
        <button class="galleria-foto" data-foto="${pulisci(f.foto)}" data-didascalia="${pulisci(f.didascalia)}">
          <img src="${pulisci(f.foto)}" alt="${pulisci(f.didascalia)}" loading="lazy">
        </button>`).join("");
      return `
        <section class="album">
          <h2>${pulisci(a.album)}</h2>
          <p class="news-data">${MESI_LUNGHI[data.getMonth()]} ${data.getFullYear()}</p>
          <div class="album-griglia">${foto}</div>
        </section>`;
    }).join("");
  } catch (errore) {
    mostraErrore(contenitore);
    return;
  }

  // Cliccando una foto si apre ingrandita
  const grande = document.getElementById("foto-grande");
  contenitore.addEventListener("click", function (evento) {
    const bottone = evento.target.closest(".galleria-foto");
    if (!bottone) return;
    grande.querySelector("img").src = bottone.dataset.foto;
    grande.querySelector("p").textContent = bottone.dataset.didascalia;
    grande.hidden = false;
  });
  grande.addEventListener("click", () => (grande.hidden = true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") grande.hidden = true; });
}

mostraEventi();
mostraNews();
mostraCarosello();
mostraGalleria();
