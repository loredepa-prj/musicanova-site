// =========================================================
// PARTI COMUNI A TUTTE LE PAGINE: header con menu e footer
// Header e footer sono scritti UNA SOLA VOLTA qui, e compaiono
// in ogni pagina che ha <header id="header"> e <footer id="footer">.
// =========================================================

// ---------- VOCI DEL MENU ----------
// Per aggiungere, togliere o spostare una pagina nel menu basta
// modificare questa lista: [ "testo del menu", "nome del file" ]
const MENU = [
  ["Home", "index.html"],
  ["Chi siamo", "associazione.html"],
  ["Eventi e news", "eventi.html"],
  ["Majorettes", "majorettes.html"],
  ["Scuola di musica", "scuola-musica.html"],
  ["Insegnanti", "insegnanti.html"],
  ["MusicAbili", "musicabili.html"],
  ["Yoga e Musica", "yoga-musica.html"],
  ["Fotogallery", "galleria.html"],
  ["Contatti", "contatti.html"],
];

// ---------- CONTATTI (usati nel footer) ----------
const CONTATTI = {
  email: "[da inserire]",
  telefono: "[da inserire]",
  indirizzo: "[Indirizzo della sede da inserire]",
  paese: "Possagno (TV)",
  facebook: "#",
  instagram: "#",
};

// ---------- HEADER ----------
const header = document.getElementById("header");
if (header) {
  // Capisce in che pagina siamo, per evidenziarla nel menu
  const paginaAttuale = location.pathname.split("/").pop() || "index.html";

  let vociMenu = "";
  for (const [testo, file] of MENU) {
    const attiva = file === paginaAttuale ? ' class="attiva"' : "";
    vociMenu += `<li><a href="${file}"${attiva}>${testo}</a></li>`;
  }

  header.className = "header";
  header.innerHTML = `
    <a href="index.html" class="logo">
      <img src="img/logo-provvisorio.svg" alt="" class="logo-immagine">
      <span>MusiCanova<br><small>Possagno</small></span>
    </a>
    <button class="menu-bottone" id="menu-bottone" aria-expanded="false" aria-controls="menu">
      Menu <span aria-hidden="true">☰</span>
    </button>
    <nav class="menu" id="menu">
      <ul>${vociMenu}</ul>
    </nav>
  `;

  // Apre e chiude il menu a tendina
  const menuBottone = document.getElementById("menu-bottone");
  const menu = document.getElementById("menu");

  menuBottone.addEventListener("click", function () {
    const aperto = menu.classList.toggle("aperto");
    menuBottone.setAttribute("aria-expanded", aperto);
  });

  // Chiude il menu se si clicca fuori
  document.addEventListener("click", function (evento) {
    if (!header.contains(evento.target)) {
      menu.classList.remove("aperto");
      menuBottone.setAttribute("aria-expanded", false);
    }
  });
}

// ---------- FOOTER ----------
const footer = document.getElementById("footer");
if (footer) {
  footer.className = "footer";
  footer.innerHTML = `
    <div class="footer-colonne">
      <div>
        <h3>Contatti</h3>
        <p>Email: ${CONTATTI.email}<br>Telefono: ${CONTATTI.telefono}</p>
        <a href="contatti.html">Scrivici</a>
      </div>
      <div>
        <h3>Dove trovarci</h3>
        <p>${CONTATTI.indirizzo}<br>${CONTATTI.paese}</p>
        <a href="contatti.html#mappa">Vedi la mappa</a>
      </div>
      <div>
        <h3>Seguici</h3>
        <p>
          <a href="${CONTATTI.facebook}">Facebook</a><br>
          <a href="${CONTATTI.instagram}">Instagram</a>
        </p>
      </div>
    </div>
    <p class="footer-fondo">© ${new Date().getFullYear()} Associazione MusiCanova Possagno</p>
  `;
}

// ---------- MODULI (lezione di prova, contatti) ----------
// I moduli non sono ancora collegati a un servizio di invio.
// Quando sceglieremo il servizio (es. Formspree o Google Moduli) basterà
// mettere l'indirizzo nell'attributo action="..." del <form> e togliere
// la classe "da-collegare".
for (const modulo of document.querySelectorAll("form.da-collegare")) {
  modulo.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const avviso = modulo.querySelector(".modulo-avviso");
    avviso.textContent =
      "Grazie! (Anteprima: il modulo non è ancora collegato, quindi la richiesta non è stata inviata.)";
    avviso.hidden = false;
    modulo.reset();
  });
}
