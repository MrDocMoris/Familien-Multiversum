# Gemeinsamer Speicher – Server einrichten

Familien-Multiversum gleicht sich über euren eigenen PocketBase-Server ab
(Raspberry Pi, erreichbar über Cloudflare Tunnel).

## 1. Sammlungen importieren (einmalig)

1. Admin-Seite öffnen: `https://multiversum.mrdocmoris-multiversum.de/_/`
2. Links auf **Settings** (Zahnrad) → **Import collections**
3. Den kompletten Inhalt von `pocketbase-sammlungen.json` (hier im Ordner) einfügen
4. **Review** → In der Vorschau dürfen nur `familie_mitglieder` und `familie_daten` neu dazukommen.
   Gibt es ein Häkchen „Merge“, setzen. Steht dort, dass `users` gelöscht wird: **abbrechen**.
5. **Confirm and import**

Es entstehen zwei Sammlungen:

| Sammlung | Zweck |
| --- | --- |
| `familie_mitglieder` | Konten für euch beide (nur der Admin kann Konten anlegen) |
| `familie_daten` | ein Eintrag „haushalt“ mit allen gemeinsamen Daten; nur Familienmitglieder dürfen ihn lesen und ändern |

## 2. Konten anlegen

In **Collections → familie_mitglieder → New record**, zweimal:

- E-Mail, Passwort (zweimal), Name (z. B. „Moris“ / Name deiner Frau)

## 3. In der App verbinden

Auf beiden Handys: **Einstellungen → 🔄 Gemeinsamer Speicher** →
Server (vorausgefüllt), E-Mail, Passwort → **Verbinden**.

Beim ersten Verbinden werden die vorhandenen Daten beider Handys zusammengeführt – nichts geht verloren.
Gleichnamige Listen (z. B. „Einkaufsliste“) werden zu einer zusammengelegt.

## Was wird abgeglichen?

Termine, Listen, Essensplan, Lieblingsgerichte, Pinnwand, Hunde-Ecke, Müllabfuhr, Namen & Farben.
**Nicht**: Einträge mit „🔒 Nur für mich“, „Wem gehört dieses Handy?“, Erinnerungen an/aus.

Die App gleicht ab beim Start, beim Zurückkehren in die App, nach jeder Änderung und alle 30 Sekunden.
