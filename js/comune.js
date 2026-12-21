// =========================================================
// PARTI COMUNI A TUTTE LE PAGINE: header con menu, footer e moduli
// Header e footer sono scritti UNA SOLA VOLTA qui, e compaiono
// in ogni pagina che ha <header id="header"> e <footer id="footer">.
// =========================================================

// ---------- VOCI DEL MENU ----------
// Il menu è diviso in gruppi. Per aggiungere, togliere o spostare
// una pagina basta modificare questa lista: [ "testo del menu", "nome del file" ]
const MENU = [
  { gruppo: "", voci: [["Home", "index.html"], ["Chi siamo", "associazione.html"]] },
  { gruppo: "I gruppi", voci: [["Banda musicale", "banda.html"], ["Majorettes", "majorettes.html"], ["Junior Band", "junior-band.html"]] },
  { gruppo: "Scuola di musica", voci: [["Corsi e lezione di prova", "scuola-musica.html"], ["Insegnanti", "insegnanti.html"]] },
  { gruppo: "Progetti", voci: [["MusicAbili", "musicabili.html"], ["Yoga e Musica", "yoga-musica.html"]] },
  { gruppo: "Notizie", voci: [["Eventi e calendario", "eventi.html"], ["News", "news.html"], ["Fotogallery", "galleria.html"]] },
  { gruppo: "", voci: [["Contatti", "contatti.html"]] },
];

// ---------- LOGO ----------
// Il logo NON si cambia qui: si carica dal pannello (voce "Logo") e il percorso sta
// nel file dati/impostazioni.json. js/contenuti.js lo mette in header, footer e
// nell'icona della scheda del browser.

// ---------- CONTATTI ----------
// Email, telefono, indirizzo e social NON si scrivono qui:
// stanno nel file dati/contatti.json (js/contenuti.js li mette nel footer).

// ---------- INVIO DEI MODULI ----------
// I moduli (lezione di prova, domande, contatti) vengono inviati per email
// con il servizio gratuito Web3Forms (https://web3forms.com).
// La chiave qui sotto è quella dell'associazione (creata su web3forms.com):
// non è segreta, serve solo a dire a Web3Forms a quale email inviare.
// Se la si svuota (""), i moduli tornano a funzionare solo "per prova".
const CHIAVE_MODULI = "36e63c37-2358-4fea-9978-f420c2dc2a87";

// ---------- HEADER ----------
const header = document.getElementById("header");
if (header) {
  // Capisce in che pagina siamo, per evidenziarla nel menu
  const paginaAttuale = location.pathname.split("/").pop() || "index.html";

  let gruppiMenu = "";
  for (const { gruppo, voci } of MENU) {
    let link = "";
    for (const [testo, file] of voci) {
      const attiva = file === paginaAttuale ? ' class="attiva"' : "";
      link += `<li><a href="${file}"${attiva}>${testo}</a></li>`;
    }
    const titolo = gruppo ? `<p class="menu-gruppo">${gruppo}</p>` : "";
    gruppiMenu += `<div>${titolo}<ul>${link}</ul></div>`;
  }

  header.className = "header";
  header.innerHTML = `
    <a href="index.html" class="logo">
      <img data-logo alt="" class="logo-immagine">
      <span>MusiCanova<br><small>Possagno</small></span>
    </a>
    <button class="menu-bottone" id="menu-bottone" aria-expanded="false" aria-controls="menu">
      Menu <span aria-hidden="true">☰</span>
    </button>
    <nav class="menu" id="menu">${gruppiMenu}</nav>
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
        <p>Email: <span data-contatto="email"></span><br>Telefono: <span data-contatto="telefono"></span></p>
        <a href="contatti.html">Scrivici</a>
      </div>
      <div>
        <h3>Dove trovarci</h3>
        <p><span data-contatto="indirizzo"></span><br><span data-contatto="paese"></span></p>
        <a href="contatti.html#mappa">Vedi la mappa</a>
      </div>
      <div data-social>
        <h3>Seguici</h3>
        <p class="social">
          <a data-contatto-link="facebook">Facebook</a>
          <a data-contatto-link="instagram">Instagram</a>
        </p>
      </div>
    </div>
    <p class="footer-fondo"><img data-logo alt="" class="footer-logo">© ${new Date().getFullYear()} Associazione di Promozione Sociale MusiCanova Possagno</p>
  `;
}

// ---------- DOMANDE CHE COMPAIONO SOLO SE SERVONO ----------
// Un blocco con data-mostra-se="attivita=Majorettes" si vede solo quando
// nel modulo il campo "attivita" vale "Majorettes". I campi nascosti
// vengono anche disattivati: non sono obbligatori e non vengono inviati.
function aggiornaDomande(modulo) {
  for (const blocco of modulo.querySelectorAll("[data-mostra-se]")) {
    const [campo, valore] = blocco.dataset.mostraSe.split("=");
    const scelto = modulo.querySelector(`[name="${campo}"]:checked`);
    const visibile = scelto && scelto.value === valore;
    blocco.hidden = !visibile;
    for (const elemento of blocco.querySelectorAll("input, select, textarea")) {
      elemento.disabled = !visibile;
    }
  }
}

for (const modulo of document.querySelectorAll("form.modulo")) {
  // Se si arriva con ?prova=majorettes (es. dalla pagina Majorettes) la scelta è già fatta
  const prova = new URLSearchParams(location.search).get("prova");
  if (prova === "majorettes") {
    const scelta = modulo.querySelector('[name="attivita"][value="Majorettes"]');
    if (scelta) scelta.checked = true;
  }
  modulo.addEventListener("change", () => aggiornaDomande(modulo));
  modulo.addEventListener("reset", () => setTimeout(() => aggiornaDomande(modulo)));
  aggiornaDomande(modulo);
}

// ---------- MODULI ----------
// Ogni <form class="modulo"> ha un campo nascosto "modulo" che dice di che
// richiesta si tratta (es. "Lezione di prova"): finisce nell'oggetto dell'email.
for (const modulo of document.querySelectorAll("form.modulo")) {
  modulo.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    const avviso = modulo.querySelector(".modulo-avviso");
    const bottone = modulo.querySelector("button[type=submit]");
    avviso.hidden = false;

    if (!CHIAVE_MODULI) {
      avviso.textContent =
        "Grazie! (Anteprima: il modulo non è ancora collegato, quindi la richiesta non è stata inviata.)";
      modulo.reset();
      return;
    }

    const dati = Object.fromEntries(new FormData(modulo));
    dati.access_key = CHIAVE_MODULI;
    dati.subject = "Sito MusiCanova: " + (dati.modulo || "nuovo messaggio");
    dati.from_name = "Sito MusiCanova";

    bottone.disabled = true;
    avviso.textContent = "Invio in corso…";
    try {
      const risposta = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(dati),
      });
      if (!risposta.ok) throw new Error();
      avviso.textContent = "Grazie! Abbiamo ricevuto la tua richiesta e ti risponderemo al più presto.";
      modulo.reset();
    } catch (errore) {
      avviso.textContent = "Ops, l'invio non è riuscito. Riprova più tardi o scrivici via email.";
    }
    bottone.disabled = false;
  });
}
