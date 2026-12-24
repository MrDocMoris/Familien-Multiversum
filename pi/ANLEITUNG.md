# Familien-Multiversum auf dem Raspberry Pi mit Touch-Monitor

Läuft ab Pi 3B+ mit Raspberry Pi OS. Gebaut für 1440 × 900 im Querformat, andere Querformate passen sich an.

## 1. Anschließen
- HDMI: Bild (und Ton)
- USB vom Monitor zum Pi: Touch
- Prüfen, ob der Touch erkannt ist: `grep Name /proc/bus/input/devices`

## 2. Einrichten (am Pi, ohne sudo)
```
curl -fsSLO https://git.mrdocmoris-multiversum.de/maurice/Familien-Multiversum/raw/branch/dev/pi/einrichten.sh
bash einrichten.sh --dev
```
`--dev` ist die Test-Fassung. Sobald der Pi-Modus in der normalen Fassung ist, reicht `bash einrichten.sh`.
Soll der Kalender beim Hochfahren von selbst starten: `bash einrichten.sh --dev --autostart`.

## 3. Starten
`~/.local/bin/familien-multiversum`, im Startmenü unter „Büro“ oder als Eintrag in einem eigenen Menü
(z. B. Retro-Menü: diesen Befehl starten und warten, bis er sich beendet).
Beenden: Zahnrad → App → Vollbild „Beenden“.

## 4. Anmelden (einmalig)
Zahnrad → Gemeinsamer Speicher → E-Mail und Passwort. Am besten ein eigenes Konto für den Pi anlegen
(siehe `server/ANLEITUNG.md`, Schritt 2), dann lässt es sich einzeln sperren.
Einträge mit „🔒 Nur für mich“ gehen nie auf den Server und tauchen deshalb hier nicht auf.

## Was im Pi-Modus anders ist (`index.html?kiosk=1`)
- Monat links über die ganze Höhe, Tag und „Demnächst“ rechts, Navigation am linken Rand
- Bildschirmtastatur in der App; mit echter Tastatur blendet sie sich aus
- Wischen und langes Drücken gehen auch, wenn der Touch als Maus gemeldet wird
- Keine Unschärfe und keine Dauer-Animationen
- Nach 5 Minuten ohne Berührung zurück zu „Heute“; um Mitternacht springt der Tag um
- Updates: jede Nacht gegen 4 Uhr, die Anzeige lädt sich danach selbst neu
- Keine Erinnerungen (die kommen weiter auf die Handys)

## Entfernen
`bash einrichten.sh --entfernen`
