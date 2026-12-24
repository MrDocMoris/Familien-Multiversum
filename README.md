# Familien-Multiversum

Euer gemeinsamer Familienkalender – im gleichen Stil und mit dem gleichen Update-Weg wie TCG Multiversum.

## Aufbau
- `web/` – die App: `index.html` (Aufbau), `app.css` (Design), `app.js` (Logik). Läuft auch im Browser zum Testen
- `web/kiosk.js`, `web/kiosk.css` – Pi-Modus fürs Wanddisplay (`index.html?kiosk=1`)
- `pi/` – Einrichtung auf dem Raspberry Pi mit Touch-Monitor: [`pi/ANLEITUNG.md`](pi/ANLEITUNG.md)
- `tests/smoke.py` – automatischer Test, läuft vor jedem Update; ohne Erfolg wird nichts veröffentlicht
- `assets/icon.svg` – App-Icon
- `.github/workflows/build-apk.yml` – baut bei jeder Änderung die Android-App (Capacitor),
  signiert sie immer mit dem geheimen Schlüssel aus dem GitHub-Secret `FAMILIE_KEYSTORE_B64`,
  veröffentlicht sie als Release
  und schreibt `app/version.json`
- `app/version.json` – daraus liest die App beim Start, ob es eine neue Version gibt

## Funktionen
- Monatsansicht mit farbigen Punkten pro Person, Wischen zum Monatswechsel
- Termine mit Uhrzeit oder ganztägig, für mich / meine Frau / beide
- Wiederholung: wöchentlich, monatlich, jährlich (z. B. Geburtstage)
- „Demnächst“-Liste und Übersicht oben
- Namen und Farben der Personen einstellbar
- Sicherung kopieren / einfügen
- Automatische Update-Prüfung wie bei TCG Multiversum
- Geburtstage & Jahrestage, „🔒 nur für mich“, Countdowns auf der Startseite
- Erinnerungen, mehrtägige Termine, automatische Sicherung (Dokumente/Familien-Multiversum)
- Feiertage & Schulferien NRW
- Essensplan mit Lieblingsgerichten → Zutaten auf die Einkaufsliste
- Listen-Vorlagen (Umzug, Urlaub packen, Wocheneinkauf, Hund)
- Pinnwand, Hunde-Ecke (Impfung, Wurmkur … mit Erinnerung), Müllabfuhr (Rhythmus oder .ics-Datei)

- 🔄 Gemeinsamer Speicher über den eigenen Server (PocketBase auf dem Raspberry Pi) – Einrichtung: [`server/ANLEITUNG.md`](server/ANLEITUNG.md)

Ohne Server-Verbindung liegen die Daten nur auf dem jeweiligen Handy. Mit Verbindung gleichen sich beide Handys
automatisch ab; Einträge mit „🔒 Nur für mich“ bleiben immer nur auf dem eigenen Handy.

## Wichtig für Updates
Die App liest `app/version.json` und lädt die APK aus den Releases. Das funktioniert ohne
Anmeldung nur, wenn das Repo **öffentlich** ist (Settings → General → Danger Zone →
Change visibility). Im Repo liegen keine persönlichen Daten – eure Termine liegen auf den Handys und auf eurem eigenen Server.
