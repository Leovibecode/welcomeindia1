# Attentionize — Agentur-Website

Statische Website (HTML / CSS / Vanilla JS), ohne Build-Schritt. Alle Abhängigkeiten liegen
lokal im Repository, es werden zur Laufzeit **keine externen Dienste** kontaktiert (keine
CDNs, keine Google Fonts) — das hält die Seite schnell und die Datenschutzerklärung schlank.

## Struktur

```
attentionize/
├── index.html        Startseite
├── impressum.html    Impressum (Platzhalter, siehe unten)
├── datenschutz.html  Datenschutzerklärung (Gerüst, siehe unten)
├── styles.css        Komplettes Design-System
├── main.js           Interaktion und Animation
├── assets/           Wortmarke, Favicon, Social-Bild
├── fonts/            Inter Tight (variabel) + Instrument Serif, lokal
└── vendor/           GSAP, ScrollTrigger, Lenis, SplitType
```

## Lokal ansehen

```bash
npm run dev        # http://localhost:8080
```
(Ein einfacher Dateiserver genügt — die Seite braucht keinen Build.)

## Libraries aktualisieren

```bash
npm install
npm run vendor     # kopiert die Dist-Dateien nach vendor/ und fonts/
```

## Logo

Aus der gelieferten Wortmarke sind zwei freigestellte Fassungen abgeleitet — transparenter
Hintergrund, exakt in den Markenfarben, damit sie auf jedem Untergrund sitzt:

| Datei | Verwendung |
| --- | --- |
| `assets/attentionize-ink.png` | helle Flächen (Kopfzeile, Rechtsseiten) |
| `assets/attentionize-paper.png` | dunkle Flächen (Fußzeile, offenes Menü, Vorspann, großer Schriftzug) |
| `assets/favicon.png`, `assets/apple-touch-icon.png` | Browser-Tab und Homescreen, aufgebaut auf dem „a“ |
| `assets/og-image.png` | Vorschaubild beim Teilen (1200 × 630) |

Beide Fassungen zeigen die Variante **mit Stern**, damit die Marke auf hellem und dunklem
Grund identisch auftritt. Soll auf hellem Grund die schlichte Fassung ohne Stern stehen,
genügt der Austausch von `assets/attentionize-ink.png`.

## Design-Prinzipien

- **Keine Verläufe.** Ausschließlich Flächen, Haarlinien, Typografie und Weißraum.
- **Farbe:** Tiefschwarz `#0b0b0c`, warmes Papierweiß `#f4f3f1`, ein einziger Signalton
  `#d9482b` in kleinsten Dosen (Punkt in der Wortmarke, Aufzählungsmarken, aktive Nummer).
- **Typografie:** Inter Tight für alles Funktionale, Instrument Serif kursiv als Akzent in
  Headlines. Enge Laufweiten, große Sprünge in der Schriftgrößen-Skala.
- **Bewegung:** Lenis für weiches Scrollen, GSAP/ScrollTrigger für Reveals, SplitType für die
  zeilenweise Headline-Animation. Alles respektiert `prefers-reduced-motion`.

## Vor dem Livegang zu ersetzen

Alle Stellen sind im Quelltext mit `TODO:` markiert:

1. **Cases** (`index.html`, Abschnitt „Arbeiten“) — Projektnamen, Kategorien und Kennzahlen
   sind Platzhalter. Ebenso die Kundennamen im Logo-Band und die beiden Kundenstimmen.
2. **Zahlen** in der Statistik-Sektion und die Fakten im Studio-Abschnitt.
3. **Kontaktdaten** — Adresse, Telefon, E-Mail (aktuell `hallo@attentionize.de`).
4. **Formular** — `action` im `<form>` auf einen echten Endpunkt setzen (Formspree, eigenes
   Backend o. ä.). Solange dort `#` steht, öffnet das Formular ersatzweise das Mailprogramm.
5. **Impressum und Datenschutz** — beide Seiten sind Gerüste mit Platzhaltern in eckigen
   Klammern und ersetzen keine Rechtsberatung.

## Hosting

Der Ordner kann unverändert auf jedes statische Hosting (Netlify, Vercel, GitHub Pages,
klassisches Webhosting per FTP) geladen werden. Einstiegspunkt ist `index.html`.
