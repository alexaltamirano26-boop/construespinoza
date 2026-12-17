# Website ConstruEspinoza – Anleitung

## Dateien
- `index.html` – Startseite (alle Bereiche)
- `privacidad.html` – Datenschutzerklärung (Platzhalter in Orange ausfüllen)
- `404.html` – Fehlerseite
- `assets/styles.css` – Design · `assets/main.js` – Funktionen · `assets/img/` – Fotos · `assets/fonts/` – Schriften
- `robots.txt`, `sitemap.xml` – für Google (aktuell mit der GitHub-Adresse; bei eigener Domain dort ersetzen)

## Einstellungen (oben in `assets/main.js`)
| Einstellung | Wirkung |
|---|---|
| `WHATSAPP = "593…"` | Zeigt den WhatsApp-Button, das Formular sendet per WhatsApp |
| `FORM_ENDPOINT = "https://formspree.io/f/…"` | Formular sendet direkt per E-Mail (empfohlen) |
| `CONTACT_EMAIL = "…"` | Formular öffnet das E-Mail-Programm des Besuchers |

Ohne Einstellung kopiert das Formular die Nachricht und öffnet Messenger.

## Fotos austauschen
Neue Fotos als `.webp` oder `.jpg` in `assets/img/` legen (ideal: 1600 px Breite, unter 300 KB)
und in `index.html` den Dateinamen ersetzen (jeweils `src` und `data-full`).

## Veröffentlichen
Den kompletten Ordner bei einem beliebigen Webhoster hochladen (z. B. Netlify, Cloudflare Pages,
Hostinger). Es wird kein PHP und keine Datenbank benötigt.
Nach dem Hochladen: Domain in `robots.txt`, `sitemap.xml` und beim Vorschaubild (`og:image`, absolute URL) eintragen.
