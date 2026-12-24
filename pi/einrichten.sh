#!/usr/bin/env bash
# Familien-Multiversum als Vollbild-Display auf dem Raspberry Pi (ab Pi 3B+, Raspberry Pi OS)
#
#   bash einrichten.sh               normale Fassung
#   bash einrichten.sh --dev         Test-Fassung (dev-Zweig)
#   bash einrichten.sh --autostart   Kalender startet zusätzlich von selbst beim Hochfahren
#   bash einrichten.sh --entfernen   alles wieder entfernen
#
# Kann beliebig oft ausgeführt werden. An bestehenden Programmen (z. B. dem Retro-Menü) ändert es nichts.
set -euo pipefail

KANAL=main; AUTOSTART=0; WEG=0
for a in "$@"; do case "$a" in
  --dev) KANAL=dev ;;
  --autostart) AUTOSTART=1 ;;
  --entfernen) WEG=1 ;;
  *) echo "Unbekannte Option: $a"; exit 1 ;;
esac; done
[ "$(id -u)" != 0 ] || { echo "Bitte ohne sudo starten (als normaler Benutzer)."; exit 1; }

PORT=8099
BASIS="$HOME/familien-multiversum"
BIN="$HOME/.local/bin"
UNITS="$HOME/.config/systemd/user"
LABWC="$HOME/.config/labwc/autostart"
XDG="$HOME/.config/autostart/familien-multiversum.desktop"
APPS="$HOME/.local/share/applications/familien-multiversum.desktop"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"

autostart_weg(){ rm -f "$XDG"; [ ! -f "$LABWC" ] || sed -i '/# familien-multiversum$/d' "$LABWC"; }

if [ "$WEG" = 1 ]; then
  systemctl --user disable --now familien-web.service familien-update.timer 2>/dev/null || true
  autostart_weg
  rm -rf "$BASIS" "$UNITS"/familien-web.service "$UNITS"/familien-update.{service,timer} "$BIN/familien-multiversum" "$APPS"
  systemctl --user daemon-reload || true
  echo "Entfernt. Die Browser-Daten liegen noch in ~/.config/familien-kiosk (bei Bedarf selbst löschen)."
  exit 0
fi

echo "1/4  Programme prüfen"
PAKETE=()
command -v chromium >/dev/null || command -v chromium-browser >/dev/null || PAKETE+=(chromium)
command -v curl >/dev/null || PAKETE+=(curl)
command -v python3 >/dev/null || PAKETE+=(python3)
# Ohne Desktop (Raspberry Pi OS Lite) braucht Chromium „cage“ als einfache Vollbild-Umgebung
command -v labwc >/dev/null || command -v Xorg >/dev/null || command -v cage >/dev/null || PAKETE+=(cage)
if [ ${#PAKETE[@]} -gt 0 ]; then sudo apt-get update -qq; sudo apt-get install -y "${PAKETE[@]}"; fi

echo "2/4  Dateien anlegen"
mkdir -p "$BASIS" "$BIN" "$UNITS" "$(dirname "$APPS")"
echo "$KANAL" > "$BASIS/kanal"

cat > "$BASIS/server.py" <<'PY'
# Liefert die App nur auf diesem Pi aus (127.0.0.1), ohne Zwischenspeicher, damit Updates sofort greifen.
import functools, http.server, os, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def log_message(self, *a):
        pass
os.chdir(os.path.dirname(os.path.abspath(__file__)))
http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), functools.partial(H, directory="aktuell")).serve_forever()
PY

cat > "$BASIS/update.sh" <<'SH'
#!/usr/bin/env bash
# Holt die neueste Fassung (dieselben App-Dateien wie beim Handy-Update) und prüft die Prüfsumme.
set -euo pipefail
cd "$(dirname "$0")"
GIT=https://git.mrdocmoris-multiversum.de/maurice/Familien-Multiversum
KANAL=$(cat kanal)
if [ "$KANAL" = dev ]; then INFO="$GIT/raw/branch/dev/app/dev/version.json"; else INFO="$GIT/raw/branch/main/app/version.json"; fi
TMP=$(mktemp -d ./.neu.XXXXXX); trap 'rm -rf "$TMP"' EXIT
curl -fsSL --retry 5 --retry-delay 5 --retry-connrefused "$INFO" -o "$TMP/info.json"
read -r BUILD SUMME WEB < <(python3 -c 'import json,sys; v=json.load(open(sys.argv[1])); print(int(v["build"]), v["checksum"], v["web"])' "$TMP/info.json")
ZIEL="$KANAL-$BUILD"
if [ "$(readlink aktuell 2>/dev/null || true)" = "$ZIEL" ]; then echo "Schon aktuell: $ZIEL"; exit 0; fi
case "$WEB" in "$GIT"/releases/download/*) ;; *) echo "Unerwartete Download-Adresse: $WEB"; exit 1 ;; esac
curl -fsSL --retry 5 --retry-delay 5 "$WEB" -o "$TMP/web.zip"
echo "$SUMME  $TMP/web.zip" | sha256sum -c --quiet
mkdir "$TMP/web"; python3 -m zipfile -e "$TMP/web.zip" "$TMP/web"
[ -f "$TMP/web/kiosk.js" ] || { echo "Die Fassung 1.$BUILD ($KANAL) hat noch keinen Pi-Modus. Bitte mit --dev einrichten."; exit 1; }
echo "{\"build\":$BUILD}" > "$TMP/web/version.json"
rm -rf "$ZIEL"; mv "$TMP/web" "$ZIEL"
ln -sfn "$ZIEL" aktuell.neu; mv -T aktuell.neu aktuell
for d in main-* dev-*; do [ ! -d "$d" ] || [ "$d" = "$ZIEL" ] || rm -rf "$d"; done
echo "Installiert: 1.$BUILD ($KANAL)"
SH

cat > "$BIN/familien-multiversum" <<SH
#!/usr/bin/env bash
# Startet den Familienkalender im Vollbild. Läuft auf dem Desktop, aus einem eigenen Menü oder ohne Desktop (dann über cage).
export XDG_RUNTIME_DIR="\${XDG_RUNTIME_DIR:-/run/user/\$(id -u)}"
export LANGUAGE=de   # deutsche Datums- und Uhrzeitfelder
URL="http://localhost:$PORT/index.html?kiosk=1"
curl -fs -o /dev/null "\$URL" || systemctl --user start familien-web.service || true
for _ in \$(seq 30); do curl -fs -o /dev/null "\$URL" && break; sleep 0.5; done
CH=\$(command -v chromium || command -v chromium-browser) || { echo "Chromium fehlt"; exit 1; }
ARGS=(--kiosk --user-data-dir="\$HOME/.config/familien-kiosk" --touch-events=enabled --disable-pinch
  --overscroll-history-navigation=0 --noerrdialogs --no-first-run --disable-infobars --hide-crash-restore-bubble
  --password-store=basic --lang=de --disable-extensions --disable-sync --ozone-platform-hint=auto "\$URL")
# Per SSH gestartet, während der Desktop läuft? Dann dort anzeigen.
if [ -z "\${WAYLAND_DISPLAY:-}\${DISPLAY:-}" ] && [ -S "\$XDG_RUNTIME_DIR/wayland-0" ]; then export WAYLAND_DISPLAY=wayland-0; fi
if [ -n "\${WAYLAND_DISPLAY:-}\${DISPLAY:-}" ]; then exec "\$CH" "\${ARGS[@]}"; else exec cage -- "\$CH" "\${ARGS[@]}"; fi
SH

cat > "$UNITS/familien-web.service" <<U
[Unit]
Description=Familien-Multiversum (App-Dateien auf diesem Pi)
[Service]
ExecStart=/usr/bin/env python3 $BASIS/server.py $PORT
Restart=always
RestartSec=3
[Install]
WantedBy=default.target
U
cat > "$UNITS/familien-update.service" <<U
[Unit]
Description=Familien-Multiversum aktualisieren
[Service]
Type=oneshot
ExecStart=$BASIS/update.sh
U
cat > "$UNITS/familien-update.timer" <<U
[Unit]
Description=Familien-Multiversum jede Nacht aktualisieren
[Timer]
OnCalendar=*-*-* 04:00
RandomizedDelaySec=10m
Persistent=true
[Install]
WantedBy=timers.target
U
cat > "$APPS" <<U
[Desktop Entry]
Type=Application
Name=Familien-Multiversum
Comment=Familienkalender im Vollbild
Exec=$BIN/familien-multiversum
Icon=$BASIS/aktuell/icon.svg
Categories=Office;
U
chmod +x "$BASIS/update.sh" "$BIN/familien-multiversum"

echo "3/4  App laden"
"$BASIS/update.sh"

echo "4/4  Dienste starten"
sudo loginctl enable-linger "$USER" || echo "   Hinweis: Dienst läuft nur, solange du am Pi angemeldet bist."
systemctl --user daemon-reload
systemctl --user enable familien-web.service familien-update.timer
systemctl --user restart familien-web.service familien-update.timer

autostart_weg
if [ "$AUTOSTART" = 1 ]; then
  if command -v labwc >/dev/null; then
    mkdir -p "$(dirname "$LABWC")"
    echo "$BIN/familien-multiversum & # familien-multiversum" >> "$LABWC"
  elif command -v Xorg >/dev/null; then
    mkdir -p "$(dirname "$XDG")"; cp "$APPS" "$XDG"
  else
    echo "   Autostart gibt es hier nur mit Desktop. Ohne Desktop bitte aus deinem Menü starten: $BIN/familien-multiversum"
  fi
  # Bildschirm nicht nach 10 Minuten abschalten
  ! command -v raspi-config >/dev/null || sudo raspi-config nonint do_blanking 1 || true
fi

echo
echo "Fertig. Starten mit:  $BIN/familien-multiversum"
echo "Danach in der App einmal anmelden: Zahnrad → Gemeinsamer Speicher."
