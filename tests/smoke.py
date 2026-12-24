"""Automatischer Test: klickt die App einmal durch, bevor ein Update veröffentlicht wird.

Aufruf:  python tests/smoke.py            (nutzt das Chromium von Playwright)
         CHROME=/usr/bin/google-chrome python tests/smoke.py
Schlägt irgendein Schritt fehl oder wirft die App einen JavaScript-Fehler, endet das Skript mit Fehler.
"""
import asyncio, os, sys, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "web" / "index.html").as_uri()
ok_count = 0


def check(cond, msg):
    global ok_count
    if not cond:
        raise AssertionError(msg)
    ok_count += 1
    print("  ✔", msg)


async def kiosk(browser):
    """Pi-Modus: Wanddisplay 1440 × 900, Touch kommt einmal echt und einmal als Maus an."""
    print("Pi-Modus")
    for touch in (True, False):
        art = "Touch" if touch else "Touch als Maus"
        ctx = await browser.new_context(viewport={"width": 1440, "height": 900}, has_touch=touch, locale="de-DE")
        pg = await ctx.new_page(); errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        await pg.route("http*://**", lambda r: r.abort())
        await pg.goto(URL + "?kiosk=1"); await pg.wait_for_timeout(500)
        tap = pg.tap if touch else pg.click

        async def drag(x, y, dx, dy):
            if touch:
                c = await ctx.new_cdp_session(pg)
                await c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
                for i in range(1, 11):
                    await c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + dx * i / 10, "y": y + dy * i / 10}]}); await pg.wait_for_timeout(16)
                await c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            else:
                await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + dx, y + dy, steps=10); await pg.mouse.up()
            await pg.wait_for_timeout(400)

        box = await pg.evaluate("(() => { const c = document.querySelector('#v-cal .card').getBoundingClientRect(), d = document.querySelector('#dlist').getBoundingClientRect(), n = document.querySelector('nav').getBoundingClientRect(); return [n.right <= c.left, c.right <= d.left, c.bottom <= innerHeight, c.height > 700]; })()")
        check(all(box), f"{art}: Leiste, Monat und Tag nebeneinander, Monat füllt die Höhe")
        m0 = await pg.evaluate("S.month.join()")
        await drag(700, 450, -300, 0)
        m1 = await pg.evaluate("S.month.join()")
        check(m0 != m1 and not await pg.evaluate("document.querySelector('#sheet').classList.contains('on')"), f"{art}: Wischen wechselt den Monat, ohne etwas zu öffnen")
        await tap("#prev"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("S.month.join()") == m0, f"{art}: Antippen geht nach dem Wischen weiter")

        # Termin nur mit der Bildschirmtastatur anlegen
        await tap("#fab"); await pg.wait_for_timeout(400); await tap("#e-title"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("document.documentElement.classList.contains('kb')"), f"{art}: Bildschirmtastatur erscheint")
        for c in ["Ö", "l", "x"]:
            await tap(f'#kb button[data-c="{c}"]'); await pg.wait_for_timeout(130)
        await tap('#kb button[data-k="del"]'); await tap('#kb button[data-c=" "]'); await tap('#kb button[data-k="sym"]'); await tap('#kb button[data-c="&"]')
        check(await pg.input_value("#e-title") == "Öl &", f"{art}: Tippen, Löschen, Umlaute und Zeichen ({await pg.input_value('#e-title')})")
        await tap('#kb button[data-k="hide"]'); await pg.wait_for_timeout(200)
        check(not await pg.evaluate("document.documentElement.classList.contains('kb')"), f"{art}: Tastatur schließen")
        top = await pg.evaluate("document.querySelector('#sheet').scrollTop")
        await drag(720, 700, 0, -250)
        check(await pg.evaluate("document.querySelector('#sheet').scrollTop") > top, f"{art}: Fenster scrollt beim Ziehen")
        await pg.evaluate("document.querySelector('#e-save').scrollIntoView()"); await tap("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.events.some(e => e.title === 'Öl &')"), f"{art}: Termin gespeichert")

        # Felder, die erst bei „change“ speichern
        await pg.evaluate("openSettings(); document.querySelector('#sheet details[data-g=pers]').open = true"); await pg.wait_for_timeout(400)
        await tap("#s-na"); await pg.wait_for_timeout(200); await tap('#kb button[data-c="a"]'); await tap('#kb button[data-k="enter"]'); await pg.wait_for_timeout(200)
        check("a" in await pg.evaluate("S.cfg.nameA"), f"{art}: Name wird mit der Bildschirmtastatur gespeichert")
        r = await pg.evaluate("(() => { const b = document.querySelector('#sheet').getBoundingClientRect(); return [b.left + b.width / 2, b.top + 12]; })()")
        await drag(r[0], r[1], 0, 300)
        check(not await pg.evaluate("document.querySelector('#sheet').classList.contains('on')"), f"{art}: Fenster nach unten wegziehen")

        # Dauerbetrieb: nach 5 Minuten zurück auf heute, um Mitternacht neuer Tag
        await pg.evaluate("showView('more'); openSettings(); _kiosk.setLastUse(Date.now()); _kiosk.tick(); _kiosk.setLastUse(Date.now() - 6 * 60000); _kiosk.tick()")
        check(await pg.evaluate("S.view === 'cal' && S.sel === todayStr() && !document.querySelector('#sheet').classList.contains('on')"), f"{art}: Ohne Berührung zurück zu Heute")
        await pg.evaluate("(() => { const D = Date, ms = 864e5; window.Date = class extends D { constructor(...a){ if(a.length) super(...a); else super(D.now() + ms); } static now(){ return D.now() + ms; } }; _kiosk.tick(); })()")
        check(await pg.evaluate("S.sel === todayStr() && document.querySelector('#grid .bmd.today').dataset.d === todayStr()"), f"{art}: Um Mitternacht springt der Tag um")
        check(not errors, f"{art}: keine JavaScript-Fehler" + (f": {errors}" if errors else ""))
        await pg.evaluate("window.close = () => { window._zu = true; }; openSettings(); document.querySelector('#s-quit').click()")
        check(await pg.evaluate("window._zu === true"), f"{art}: Vollbild beenden")
        await ctx.close()


async def main():
    async with async_playwright() as p:
        kw = {"args": ["--no-sandbox"]}
        if os.environ.get("CHROME"):
            kw["executable_path"] = os.environ["CHROME"]
        browser = await p.chromium.launch(**kw)
        ctx = await browser.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True)
        pg = await ctx.new_page()
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        # Netzwerk nach außen sperren (Test soll offline laufen)
        await pg.route("http*://**", lambda r: r.abort())

        await pg.goto(URL); await pg.wait_for_timeout(400)
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(600)
        check(not errors, "App startet ohne Fehler" + (f": {errors}" if errors else ""))
        check(await pg.locator("#grid .bmw").count() >= 4 and await pg.locator("#grid .bmd").count() >= 28, "Kalender startet als Monatsansicht (FamilyWall-Stil)")
        await pg.click("#mmode"); await pg.wait_for_timeout(200)
        check(await pg.locator("#grid .day").count() == 7, "Umschalten auf Wochenstreifen")
        await pg.click("#next"); await pg.click("#prev"); await pg.click("#mmode"); await pg.wait_for_timeout(200)
        check(await pg.locator("#grid .bmw").count() >= 4, "Zurück zur Monatsansicht")

        # Termin anlegen
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.fill("#e-title", "Testtermin")
        await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.events.some(e => e.title === 'Testtermin')"), "Termin anlegen")
        check(await pg.locator("#dlist .ev").count() >= 1, "Termin erscheint in der Tagesliste")
        check(await pg.locator("#grid .bmb", has_text="Testtermin").count() == 1, "Termin als Balken in der Monatsansicht")

        # Kategorie mit eigener Farbe
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.fill("#e-title", "Schicht"); await pg.click("#e-cat button[data-c=arbeit]")
        await pg.evaluate("document.querySelector('#e-enddate').value = addDays(todayStr(), 2)")
        await pg.click("#e-save"); await pg.wait_for_timeout(300)
        col = await pg.evaluate("getComputedStyle([...document.querySelectorAll('#grid .bmb')].find(b => b.textContent === 'Schicht')).backgroundColor")
        check(col == "rgb(79, 195, 199)", f"Kategorie-Farbe am Balken ({col})")
        await pg.evaluate("S.events = S.events.filter(e => e.title !== 'Schicht'); saveEvents(); renderAll()")

        # Neue Kategorie direkt im Termin-Fenster anlegen und eine bestehende umbenennen
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.fill("#e-title", "Elternabend")
        await pg.click("#e-catadd"); await pg.wait_for_timeout(200)
        await pg.fill("#nc-name", "Kindergarten"); await pg.click("#nc-cols button >> nth=4"); await pg.click("#nc-ok"); await pg.wait_for_timeout(200)
        check(await pg.locator("#e-cat .catc.on", has_text="Kindergarten").count() == 1, "Neue Kategorie im Termin anlegen und auswählen")
        await pg.click("#e-catedit"); await pg.wait_for_timeout(200)
        await pg.locator("#e-catmgr .catrow input[type=text]").first.fill("Job"); await pg.locator("#e-catmgr .catrow input[type=text]").first.dispatch_event("change"); await pg.wait_for_timeout(200)
        check(await pg.locator("#e-cat .catc", has_text="Job").count() == 1, "Bestehende Kategorie im Termin umbenennen")
        await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("(() => { const e = S.events.find(x => x.title === 'Elternabend'); const c = catOf(e); return c && c.name === 'Kindergarten' && S.cfg.cats.some(x => x.name === 'Job'); })()"), "Termin mit neuer Kategorie gespeichert")
        await pg.evaluate("S.events = S.events.filter(e => e.title !== 'Elternabend'); saveEvents(); renderAll()")

        # Mehrtägig + Geburtstag mit Countdown
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.click("#e-type button[data-k=bday]"); await pg.fill("#e-title", "Oma Test")
        await pg.evaluate("document.querySelector('#e-date').value = '1950-' + todayStr().slice(5, 7) + '-' + todayStr().slice(8)")
        await pg.click("#e-star"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.events.some(e => e.type === 'bday' && e.star)"), "Geburtstag mit Countdown anlegen")
        check(await pg.locator("#cdowns .cd").count() >= 1, "Countdown auf der Startseite")

        # Geburtstag ohne Jahr: nur Tag + Monat
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.click("#e-type button[data-k=bday]"); await pg.fill("#e-title", "Nachbarin")
        await pg.click("#e-year"); await pg.wait_for_timeout(150)
        check(await pg.locator("#e-dmrow").is_visible() and not await pg.locator("#e-date").is_visible(), "Jahr weglassen: Tag- und Monatsauswahl statt Kalenderfeld")
        await pg.select_option("#e-dd", "17"); await pg.select_option("#e-mm", "08"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        ok = await pg.evaluate("(() => { const e = S.events.find(x => x.title === 'Nachbarin'); return e && e.noYear && e.date.slice(5) === '08-17' && occursOn(e, (new Date().getFullYear() + 1) + '-08-17') && ageOn(e, '2030-08-17') === null; })()")
        check(ok, "Geburtstag ohne Jahr: jedes Jahr am 17. August, ohne Alter")
        await pg.evaluate("S.events = S.events.filter(e => e.title !== 'Nachbarin'); saveEvents(); renderAll()")

        # Urlaub (für alle sichtbar, im Kalender hinterlegt)
        await pg.click("#fab"); await pg.wait_for_timeout(300)
        await pg.click("#e-type button[data-k=vac]"); await pg.wait_for_timeout(100)
        await pg.evaluate("document.querySelector('#e-enddate').value = addDays(todayStr(), 3)")
        await pg.click("#e-who button[data-k=a]"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.events.some(e => e.type === 'vac' && e.vis === 'both' && e.title === 'Urlaub' && spanDays(e) === 3)"), "Urlaub eintragen (für alle, mehrtägig)")
        nv, nh = await pg.locator("#grid .bmb", has_text="Urlaub").count(), await pg.locator("#hints .hint.vac").count()
        check(nv >= 1 and nh == 1, f"Urlaub im Kalender hinterlegt und oben als Hinweis (Tage: {nv}, Hinweise: {nh}, heute: {await pg.evaluate('todayStr()')}, Auswahl: {await pg.evaluate('S.sel')})")

        # Liste
        await pg.click("nav button[data-v=lists]"); await pg.wait_for_timeout(300)
        await pg.click("#ltiles .tile[data-id]"); await pg.wait_for_timeout(300)
        await pg.fill("#l-input", "Milch"); await pg.press("#l-input", "Enter"); await pg.wait_for_timeout(200)
        await pg.locator(".li .ck").first.click(); await pg.wait_for_timeout(200)
        check(await pg.evaluate("curList().items.some(i => i.text === 'Milch' && i.done)"), "Listeneintrag anlegen und abhaken")

        # Essen -> Einkaufsliste
        await pg.click("nav button[data-v=meals]"); await pg.wait_for_timeout(300)
        await pg.locator("#meals .meal").first.click(); await pg.wait_for_timeout(300)
        await pg.fill("#m-name", "Lasagne"); await pg.fill("#m-ing", "Hackfleisch, Tomaten")
        await pg.click("#m-shop"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("shoppingList().items.some(i => i.text === 'Tomaten')"), "Essensplan: Zutaten auf die Einkaufsliste")

        # Mehr: Pinnwand, Hund, Müll
        await pg.click("nav button[data-v=more]"); await pg.wait_for_timeout(300)
        await pg.click("#mtiles .tile[data-k=notes]"); await pg.wait_for_timeout(300)
        await pg.click("#n-new"); await pg.wait_for_timeout(300)
        await pg.fill("#o-title", "WLAN"); await pg.fill("#o-text", "Test"); await pg.click("#o-save"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("S.notes.length === 1"), "Pinnwand: Notiz anlegen")
        await pg.click("#sub-back"); await pg.click("#mtiles .tile[data-k=dog]"); await pg.wait_for_timeout(300)
        await pg.locator(".care .ok").first.click(); await pg.wait_for_timeout(200)
        check(await pg.evaluate("dogItems().some(i => i.last === todayStr())"), "Hunde-Ecke: erledigt eintragen")
        await pg.click("#sub-back"); await pg.click("#mtiles .tile[data-k=waste]"); await pg.wait_for_timeout(300)
        await pg.click("#w-add"); await pg.wait_for_timeout(300); await pg.click("#b-save"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("S.waste.bins.length === 1 && wasteOn(todayStr()).length === 1"), "Müllabfuhr: Tonne anlegen")

        # Einstellungen
        await pg.click("nav button[data-v=cal]"); await pg.wait_for_timeout(200)
        await pg.click("#gear"); await pg.wait_for_timeout(400)
        check(await pg.locator("#sheet.on").count() == 1, "Einstellungen öffnen")
        check(await pg.locator("#sheet details.grp").count() == 8, "Einstellungen in 8 Bereichen")
        await pg.locator("#sheet details.grp summary").nth(2).click(); await pg.wait_for_timeout(200)
        check(await pg.locator("#sheet details.grp[open]").count() == 1, "Immer nur ein Bereich offen")
        await pg.click("#sheet details.grp[data-g=look] summary"); await pg.wait_for_timeout(200)
        await pg.click("#s-colors"); await pg.wait_for_timeout(300)
        await pg.click(".cc-pal[data-i='7']"); await pg.wait_for_timeout(300)
        bg = await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()")
        check(bg == "#f4f3fb" and await pg.evaluate("document.documentElement.classList.contains('light')"), f"Farbwelt „Papier“ (hell) anwenden ({bg})")
        await pg.click("#cc-reset"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()") == "#0b0a1a", "Original-Farben wiederherstellen")
        await pg.evaluate("closeSheet()")

        # Import aus FamilyWall / iCal
        ics = "\r\n".join([
          "BEGIN:VCALENDAR", "VERSION:2.0",
          "BEGIN:VEVENT", "UID:fw-1", "DTSTART;TZID=Europe/Berlin:20300312T090000", "DTEND;TZID=Europe/Berlin:20300312T100000", "SUMMARY:Frisör", "LOCATION:Düren", "BEGIN:VALARM", "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT",
          "BEGIN:VEVENT", "UID:fw-2", "DTSTART;VALUE=DATE:19800704", "DTEND;VALUE=DATE:19800705", "SUMMARY:Geburtstag von Tante Uschi", "RRULE:FREQ=YEARLY", "END:VEVENT",
          "BEGIN:VEVENT", "UID:fw-3", "DTSTART;VALUE=DATE:20300801", "DTEND;VALUE=DATE:20300815", "SUMMARY:Sommerurlaub", "END:VEVENT",
          "BEGIN:VEVENT", "UID:fw-4", "DTSTART:20300107T170000Z", "DTEND:20300107T180000Z", "SUMMARY:Sport", "RRULE:FREQ=WEEKLY;BYDAY=MO,TH;UNTIL=20300630T000000Z", "END:VEVENT",
          "BEGIN:VEVENT", "UID:fw-5", "DTSTART;VALUE=DATE:20200101", "SUMMARY:Ganz alt", "END:VEVENT",
          "END:VCALENDAR"])
        evs = await pg.evaluate("t => icsToEvents(t)", ics)
        names = {e["title"]: e for e in evs}
        check(len(evs) == 6, f"iCal einlesen: 6 Termine erkannt ({len(evs)})")
        check(names["Frisör"]["start"] == "09:00" and names["Frisör"]["end"] == "10:00" and "Düren" in names["Frisör"]["note"], "iCal: Uhrzeit und Ort")
        check(names["Tante Uschi"]["type"] == "bday", "iCal: Geburtstag erkannt")
        check(names["Sommerurlaub"]["endDate"] == "2030-08-14" and names["Sommerurlaub"]["type"] == "vac", "iCal: mehrtägig, als Urlaub erkannt")
        check(sum(1 for e in evs if e["title"] == "Sport" and e["repeat"] == "weekly" and e["until"] == "2030-06-30") == 2, "iCal: wöchentlich Mo+Do als zwei Serien")
        r1 = await pg.evaluate("t => applyImport(icsToEvents(t), true)", ics)
        r2 = await pg.evaluate("t => applyImport(icsToEvents(t), true)", ics)
        check(r1["neu"] == 5 and r1["skip"] == 1 and r2["neu"] == 0 and r2["upd"] == 5, f"Import ohne Doppelte, alte weggelassen ({r1}, {r2})")
        check(await pg.evaluate("eventsOn('2030-03-14').some(e => e.title === 'Sport') && eventsOn('2030-03-12').some(e => e.title === 'Frisör')"), "Importierte Termine im Kalender")
        await pg.evaluate("S.events = S.events.filter(e => !e.uid); saveEvents()")

        # Sicherung: exportieren, alles löschen, wieder einlesen
        data = await pg.evaluate("backupJSON()")
        await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(500)
        await pg.evaluate("t => importBackup(t)", data); await pg.wait_for_timeout(400)
        check(await pg.evaluate("S.events.length === 3 && S.notes.length === 1 && S.waste.bins.length === 1"), "Sicherung exportieren und wieder einlesen")

        # Alle Bereiche einmal öffnen
        for v in ["lists", "meals", "more", "cal"]:
            await pg.click(f"nav button[data-v={v}]"); await pg.wait_for_timeout(200)
        await pg.evaluate("select(addDays(todayStr(), 40))"); await pg.wait_for_timeout(200)

        # Für mich ausblenden / wieder einblenden
        await pg.evaluate("""() => { S.cfg.me = 'a'; S.events.push({id:'hid1', type:'event', title:'Tattoo', date:todayStr(), allDay:true, who:'b', vis:'both', repeat:'none'}); saveEvents(); renderAll(); }""")
        await pg.evaluate("editEvent('hid1')"); await pg.wait_for_timeout(300)
        await pg.click("#e-priv"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("!eventsOn(todayStr()).some(e => e.id === 'hid1')"), "Termin für mich ausgeblendet")
        check(await pg.evaluate("S.cfg.me = 'b'; const r = eventsOn(todayStr()).some(e => e.id === 'hid1'); S.cfg.me = 'a'; r"), "Ausgeblendeter Termin bleibt für den anderen sichtbar")
        await pg.evaluate("openSettings()"); await pg.wait_for_timeout(300)
        await pg.click('details.grp[data-g=pers] summary'); await pg.wait_for_timeout(200)
        await pg.click("#s-showhid"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("eventsOn(todayStr()).some(e => e.id === 'hid1')"), "„Ausgeblendete anzeigen“ zeigt ihn wieder")
        await pg.click("#s-showhid"); await pg.click("[data-unhide=hid1]"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("!S.cfg.showHidden && eventsOn(todayStr()).some(e => e.id === 'hid1') && !S.events.find(e => e.id === 'hid1').hide"), "Einzeln wieder einblenden")
        await pg.evaluate("closeSheet(); S.events = S.events.filter(e => e.id !== 'hid1'); saveEvents(); renderAll()")

        # Termin für die Frau: „Nur …“ – ich sehe ihn danach nicht mehr
        await pg.evaluate("S.cfg.showHidden = false; select(todayStr()); editEvent()"); await pg.wait_for_timeout(300)
        check(not await pg.locator("#e-dmrow").is_visible(), "Normaler Termin: keine Tag/Monat-Auswahl")
        await pg.fill("#e-title", "Tattoo Frau"); await pg.click("#e-who button[data-k=b]"); await pg.click("#e-priv")
        check(await pg.evaluate("document.querySelector('#e-privl').textContent.startsWith('🙈 Nur')"), "Ein Schalter: „Für wen?“ = Frau → „Nur sie sieht das“")
        await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("const e = S.events.find(x => x.title === 'Tattoo Frau'); e && e.vis === 'both' && e.hide.includes('a') && !eventsOn(e.date).includes(e)"), "Termin für die Frau: für mich unsichtbar")
        check(await pg.evaluate("S.cfg.me = 'b'; const r = eventsOn(todayStr()).some(e => e.title === 'Tattoo Frau'); S.cfg.me = 'a'; r"), "… und für die Frau sichtbar")
        await pg.evaluate("S.cfg.showHidden = true; editEvent(S.events.find(x => x.title === 'Tattoo Frau').id)"); await pg.wait_for_timeout(300)
        await pg.click("#e-priv"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.cfg.showHidden = false; const e = S.events.find(x => x.title === 'Tattoo Frau'); !e.hide && eventsOn(e.date).includes(e)"), "Nachträglich zurück auf „Wir beide“")
        await pg.evaluate("S.events = S.events.filter(e => e.title !== 'Tattoo Frau'); saveEvents(); renderAll()")

        # „Nur ich sehe das“ (Für wen = ich)
        await pg.evaluate("select(todayStr()); editEvent()"); await pg.wait_for_timeout(300)
        await pg.fill("#e-title", "Kollege"); await pg.click("#e-who button[data-k=a]"); await pg.click("#e-priv"); await pg.click("#e-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("const e = S.events.find(x => x.title === 'Kollege'); e.vis === 'a' && !e.hide"), "„Nur ich sehe das“ macht den Eintrag privat")
        await pg.evaluate("S.events = S.events.filter(e => e.title !== 'Kollege'); saveEvents(); renderAll()")

        # Medikamente
        await pg.evaluate("openSub('meds')"); await pg.wait_for_timeout(300)
        await pg.click("#md-add"); await pg.wait_for_timeout(300)
        await pg.fill("#m-name", "Ibuprofen"); await pg.fill("#m-dose", "400 mg")
        await pg.click("#m-rep button[data-v='10']")
        await pg.evaluate("document.querySelector('#m-times [data-ti]').value = '00:00'")
        await pg.click("#m-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.meds.length === 1 && S.meds[0].rep === 10 && S.meds[0].times[0] === '00:00' && JSON.parse(localStorage.fm_meds).length === 1"), "Medikament angelegt (Uhrzeit, Wiederholung)")
        check(await pg.evaluate("medDue().length === 1 && document.querySelectorAll('#sub .care').length === 1"), "Fällige Einnahme wird angezeigt")
        await pg.evaluate("showView('cal')"); await pg.wait_for_timeout(300)
        check(await pg.locator("#hints .medhint").count() == 1, "Fällige Einnahme steht oben im Kalender")
        await pg.click("#hints .medhint"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("medDue().length === 0 && Object.values(S.medlog)[0] > 0 && !document.querySelector('#hints .medhint')"), "Tippen bestätigt „Genommen“")
        check(await pg.evaluate("S.meds.length === 1 && !('meds' in syncDoc()) && 'meds' in JSON.parse(backupJSON())"), "Medikamente werden nicht abgeglichen")
        await pg.evaluate("S.meds = []; S.medlog = {}; saveMeds(); renderAll()")

        # Automatisches Update (Plugin simuliert)
        ok = await pg.evaluate("""async () => { const calls = [];
          const sum = 'ab'.repeat(32);
          // wie das echte Modul: ohne Prüfsumme wird nichts geladen
          const U = {list: async () => ({bundles: []}), download: async o => { if(o.checksum !== sum) throw new Error('Checksum required'); calls.push('dl:' + o.version); return {id: 'b1', version: o.version}; }, next: async o => { calls.push('next:' + o.id); }};
          await otaLoad(U, 99, 'https://x/web.zip', sum, false);
          return calls.join(',') === 'dl:1.99,next:b1' && S.otaReady && S.otaReady.id === 'b1' && !!document.querySelector('#otabar'); }""")
        check(ok, "Automatisches Update: lädt mit Prüfsumme im Hintergrund und zeigt Hinweis")
        await pg.evaluate("S.otaReady = null; document.querySelector('#otabar') && document.querySelector('#otabar').remove()")
        ok = await pg.evaluate("""async () => { S.update = {build: 98, url: 'x', notes: '', ota: true};
          const U = {list: async () => ({bundles: []}), download: async () => { throw new Error('Checksum required'); }, next: async () => {}};
          await otaLoad(U, 98, 'https://x/web.zip', '', false);
          const r = S.update.ota === false && !!S.otaErr && !S.otaReady; S.update = null; S.otaErr = null; return r; }""")
        check(ok, "Automatisches Update schlägt fehl: wird angezeigt, APK-Weg bleibt offen")

        # Garten & Pflanzen
        await pg.evaluate("openSub('garden')"); await pg.wait_for_timeout(300)
        await pg.click("#pl-add"); await pg.wait_for_timeout(300)
        await pg.fill("#pp-q", "Monst"); await pg.wait_for_timeout(100)
        await pg.click("#pp-list .plchip[data-k=monstera]"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("document.querySelector('#p-name').value === 'Monstera' && document.querySelector('#p-w').value === '7'"), "Pflanze aus dem Lexikon: Werte voreingestellt")
        await pg.click("#p-save"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.plants.length === 1 && plDueList().length === 1 && document.querySelectorAll('#sub .care').length === 1"), "Pflanze angelegt und fällig")
        await pg.click("#sub .care .ok"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("S.plants[0].lastW === todayStr() && plDueList().length === 0 && plNext(S.plants[0], 'w') > todayStr()"), "„Gegossen“ schiebt den nächsten Termin weiter")
        check(await pg.evaluate("syncDoc().plants.length === 1 && JSON.parse(backupJSON()).plants.length === 1"), "Pflanzen werden abgeglichen und gesichert")
        ok = await pg.evaluate("""() => { const p = {id:'x1', name:'Tomate', place:'beet', water:2, feed:14, lastW:'', lastF:''};
          return plWaterDays(p, '2026-12-11') === 0 && plWaterDays(p, '2026-07-01') === 2 && !plFeedOn(p, '2026-12-11') && plFeedOn(p, '2026-06-01'); }""")
        check(ok, "Winterpause draußen, Düngen nur März–September")
        await pg.click("#g-tabs button[data-t=cal]"); await pg.wait_for_timeout(200)
        check(await pg.locator(".gtodo li").count() >= 3, "Gartenkalender zeigt Aufgaben des Monats")
        await pg.click("#g-tabs button[data-t=lex]"); await pg.wait_for_timeout(200)
        await pg.click("#sub .plchip[data-k=tomate]"); await pg.wait_for_timeout(300)
        check(await pg.locator("#pi-add").count() == 1, "Lexikon: Pflanzeninfo mit „Hinzufügen“")
        await pg.evaluate("closeSheet(); S.plants = []; S.plantsDel = {}; S.gTab = 'mine'; savePlants(); renderAll()")

        # Wetter (Daten simuliert – im Test gibt es kein Internet)
        ok = await pg.evaluate("""async () => {
          const t = todayStr(), days = [...Array(8)].map((_, i) => addDays(t, i)), hrs = [];
          for(let i = 0; i < 48; i++){ const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + i - 2); hrs.push(d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':00'); }
          const fake = {current:{temperature_2m:3.4, apparent_temperature:0.2, weather_code:61, wind_speed_10m:12, wind_gusts_10m:30, relative_humidity_2m:88, precipitation:0.4, is_day:1},
            hourly:{time:hrs, temperature_2m:hrs.map(() => 3), precipitation_probability:hrs.map(() => 40), precipitation:hrs.map(() => 0), weather_code:hrs.map(() => 3), is_day:hrs.map(() => 1)},
            daily:{time:days, weather_code:days.map(() => 61), temperature_2m_max:days.map(() => 5), temperature_2m_min:days.map((_, i) => i === 1 ? -2 : 1), precipitation_sum:days.map(() => 4.2), precipitation_probability_max:days.map(() => 80), sunrise:days.map(d => d + 'T08:25'), sunset:days.map(d => d + 'T16:28'), uv_index_max:days.map(() => 1), wind_gusts_10m_max:days.map(() => 30)}};
          window.fetch = async () => ({ok:true, json:async () => fake});
          localStorage.removeItem('fm_wx_50.81_6.64'); S.wx = {};
          showView('wx'); await new Promise(r => setTimeout(r, 400));
          return document.querySelectorAll('.wxd').length === 8 && document.querySelectorAll('.wxh').length === 24 && document.querySelector('.wxt').textContent === '3°'; }""")
        check(ok, "Wetter-Reiter: jetzt, 24 Stunden, 8 Tage")
        check(await pg.evaluate("wxTips().some(x => x[0] === '🥶') && wxTips().some(x => x[0] === '🌧️')"), "Wetter-Hinweise: Frost und Regen")
        await pg.evaluate("showView('cal'); select(todayStr())"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("!!document.querySelector('#dtitle .wxtag')"), "Wetter steht beim Tag im Kalender")

        # Serie: einzelnen Termin löschen / ab hier löschen
        await pg.evaluate("""() => { S.events.push({id:'ser1', type:'event', title:'Turnen', date:todayStr(), allDay:true, who:'both', vis:'both', repeat:'weekly', every:1}); saveEvents(); renderAll(); }""")
        await pg.evaluate("editEvent('ser1', addDays(todayStr(), 7))"); await pg.wait_for_timeout(300)
        await pg.click("#e-del1"); await pg.click("#e-del1"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("!eventsOn(addDays(todayStr(), 7)).some(e => e.id === 'ser1') && eventsOn(addDays(todayStr(), 14)).some(e => e.id === 'ser1') && eventsOn(todayStr()).some(e => e.id === 'ser1')"), "Serie: nur einen Termin gelöscht")
        await pg.evaluate("editEvent('ser1', addDays(todayStr(), 21))"); await pg.wait_for_timeout(300)
        await pg.click("#e-delfrom"); await pg.click("#e-delfrom"); await pg.wait_for_timeout(300)
        check(await pg.evaluate("eventsOn(addDays(todayStr(), 14)).some(e => e.id === 'ser1') && !eventsOn(addDays(todayStr(), 21)).some(e => e.id === 'ser1') && !eventsOn(addDays(todayStr(), 28)).some(e => e.id === 'ser1')"), "Serie: ab einem Termin beendet")
        await pg.evaluate("S.events = S.events.filter(e => e.id !== 'ser1'); saveEvents(); renderAll()")

        # Testliste
        await pg.evaluate("openTestList()"); await pg.wait_for_timeout(300)
        await pg.click("#sheet [data-ok]"); await pg.wait_for_timeout(200)
        check(await pg.evaluate("testDone() === 1 && testReport().includes('✓')"), "Testliste: abhaken und Bericht")
        await pg.evaluate("localStorage.removeItem('fm_testliste'); S.testl = {}; closeSheet()")

        # Fenster nach unten wegwischen (Touch simulieren)
        swipe = """async (dist) => {
          openSheet('<div style="height:900px">x</div>'); await new Promise(r => setTimeout(r, 300));
          const sh = document.querySelector('#sheet'), r = sh.getBoundingClientRect(), x = 200, y = r.top + 10;
          const mk = (type, yy) => { const t = new Touch({identifier: 1, target: sh, clientX: x, clientY: yy});
            sh.dispatchEvent(new TouchEvent(type, {touches: type === 'touchend' ? [] : [t], changedTouches: [t], bubbles: true, cancelable: true})); };
          mk('touchstart', y); for(let i = 1; i <= 10; i++){ mk('touchmove', y + dist * i / 10); await new Promise(r => setTimeout(r, 30)); }
          mk('touchend', y + dist); await new Promise(r => setTimeout(r, 350));
          return sh.classList.contains('on'); }"""
        check(await pg.evaluate(swipe, 40) is True, "Fenster bleibt bei kurzem Ziehen offen")
        check(await pg.evaluate(swipe, 250) is False, "Fenster lässt sich nach unten wegwischen")

        await pg.evaluate("reportError('Testfehler', 'stack')"); await pg.wait_for_timeout(400)
        check(await pg.locator("#errbar.on").count() == 1 and await pg.evaluate("errList().length") == 1, "Fehler-Melder zeigt Hinweis und merkt den Fehler")
        await pg.evaluate("localStorage.removeItem('fm_errors')")
        check(await pg.evaluate("!KIOSK && !document.querySelector('#kb') && !document.documentElement.classList.contains('kiosk')"), "Handy-App bleibt ohne Pi-Modus")
        check(not errors, "keine JavaScript-Fehler während des Tests" + (f": {errors}" if errors else ""))
        await kiosk(browser)
        await browser.close()
    print(f"\nAlle {ok_count} Prüfungen bestanden ✅")


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except AssertionError as e:
        print("\n❌ TEST FEHLGESCHLAGEN:", e); sys.exit(1)
