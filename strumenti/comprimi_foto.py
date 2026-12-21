"""
COMPRESSIONE AUTOMATICA DELLE FOTO
Viene eseguito da GitHub (vedi .github/workflows/comprimi-foto.yml) ogni volta
che arrivano foto nuove nella cartella img/. Per ogni foto:
  - la gira nel verso giusto (le foto del telefono a volte arrivano storte)
  - la rimpicciolisce se il lato più lungo supera LATO_MAX pixel
  - la comprime e toglie i dati nascosti (es. la posizione GPS del telefono)
Il nome del file NON cambia, così i percorsi nei file dati restano validi.

Uso: python strumenti/comprimi_foto.py img/foto/a.jpg img/foto/b.png ...
"""
import os
import sys

from PIL import Image, ImageOps

LATO_MAX = 1600       # pixel: abbastanza per uno schermo grande
QUALITA = 80          # qualità JPEG/WebP (da 1 a 100)
ESTENSIONI = {".jpg", ".jpeg", ".png", ".webp"}


def comprimi(percorso):
    estensione = os.path.splitext(percorso)[1].lower()
    if estensione not in ESTENSIONI or not os.path.isfile(percorso):
        return
    prima = os.path.getsize(percorso)

    with Image.open(percorso) as originale:
        foto = ImageOps.exif_transpose(originale)  # verso giusto
        # Le immagini "a tavolozza" (P) vanno convertite prima di rimpicciolirle,
        # altrimenti si perde la trasparenza (importante per i loghi PNG)
        if foto.mode == "P":
            foto = foto.convert("RGBA" if "transparency" in foto.info else "RGB")
        rimpicciolita = max(foto.size) > LATO_MAX
        foto.thumbnail((LATO_MAX, LATO_MAX), Image.LANCZOS)

        temporaneo = percorso + ".tmp"
        if estensione in (".jpg", ".jpeg"):
            foto.convert("RGB").save(temporaneo, "JPEG", quality=QUALITA, optimize=True, progressive=True)
        elif estensione == ".webp":
            foto.save(temporaneo, "WEBP", quality=QUALITA)
        else:  # PNG
            foto.save(temporaneo, "PNG", optimize=True)

    dopo = os.path.getsize(temporaneo)
    # Si tiene la versione nuova solo se pesa davvero meno
    # (un PNG già ottimizzato, come un logo, a volte crescerebbe: in quel caso resta com'era)
    if dopo < prima * 0.9 or (rimpicciolita and dopo < prima):
        os.replace(temporaneo, percorso)
        print(f"{percorso}: {prima // 1024} KB -> {dopo // 1024} KB")
    else:
        os.remove(temporaneo)
        print(f"{percorso}: già leggera, lasciata com'era")


if __name__ == "__main__":
    for file in sys.argv[1:]:
        try:
            comprimi(file)
        except Exception as errore:  # una foto rovinata non deve bloccare le altre
            print(f"{file}: non riesco a elaborarla ({errore})")
