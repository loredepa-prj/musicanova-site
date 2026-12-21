// =========================================================
// MENU A TENDINA: apre e chiude il menu quando si clicca "Menu"
// =========================================================
const menuBottone = document.getElementById("menu-bottone");
const menu = document.getElementById("menu");

menuBottone.addEventListener("click", function () {
  const aperto = menu.classList.toggle("aperto");
  menuBottone.setAttribute("aria-expanded", aperto);
});

// Chiude il menu se si clicca fuori
document.addEventListener("click", function (evento) {
  if (!menu.contains(evento.target) && !menuBottone.contains(evento.target)) {
    menu.classList.remove("aperto");
    menuBottone.setAttribute("aria-expanded", false);
  }
});

// =========================================================
// CAROSELLO: le immagini cambiano da sole ogni 5 secondi
// (solo nelle pagine che hanno il carosello)
// =========================================================
const slides = document.querySelectorAll(".slide");

if (slides.length > 0) {
  let attuale = 0;
  const SECONDI = 5; // cambia questo numero per andare più veloce o più lento

  function mostraSlide(numero) {
    slides[attuale].classList.remove("attiva");
    attuale = (numero + slides.length) % slides.length;
    slides[attuale].classList.add("attiva");
  }

  let timer = setInterval(function () { mostraSlide(attuale + 1); }, SECONDI * 1000);

  function ricominciaTimer() {
    clearInterval(timer);
    timer = setInterval(function () { mostraSlide(attuale + 1); }, SECONDI * 1000);
  }

  document.getElementById("slide-prec").addEventListener("click", function () {
    mostraSlide(attuale - 1);
    ricominciaTimer();
  });
  document.getElementById("slide-succ").addEventListener("click", function () {
    mostraSlide(attuale + 1);
    ricominciaTimer();
  });
}
