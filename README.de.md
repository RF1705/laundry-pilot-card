<p align="center"><img src="images/logo.png" width="128" height="128" alt="Laundry Pilot"></p>

# Laundry Pilot Card (Waschpilot)

[![GitHub release](https://img.shields.io/github/v/release/RF1705/laundry-pilot-card)](https://github.com/RF1705/laundry-pilot-card/releases/latest)
[![GitHub Downloads](https://img.shields.io/github/downloads/RF1705/laundry-pilot-card/total)](https://github.com/RF1705/laundry-pilot-card/releases)

[English](README.md)

Eine Dashboard-Karte für Waschmaschinen in Home Assistant. Wähle ein Programm, lass dir eines für deine Wäsche empfehlen und verfolge den Waschgang an einer animierten Trommel.

![Empfehlung, Programmauswahl und laufender Waschgang](images/overview.png)

- **Einrichtung im visuellen Editor.** Du wählst deine Waschmaschine aus, die Karte findet die Entitäten selbst, egal in welcher Sprache dein Home Assistant läuft.
- **Programmempfehlung.** Du sagst, was in der Trommel ist. Die Karte schlägt ein Programm vor, das deine Maschine wirklich hat. Das läuft lokal im Browser.
- **Laufansicht.** Phase, Restlaufzeit, Endzeit und Fortschritt, dazu Pause, Fortsetzen und Abbrechen.
- **Deutsch und Englisch**, helle und dunkle Themes, reduzierte Bewegung wird beachtet.

## Installation

[![Laundry Pilot Card in HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=RF1705&repository=laundry-pilot-card&category=plugin)

Solange die Karte nicht im Katalog steht, fügst du sie über ihren Link hinzu:

1. Öffne **Einstellungen > Marketplace** und füge ein Repository über den Link hinzu. Vor Home Assistant 2026.11 öffnest du HACS und dort **Benutzerdefinierte Repositories**.
2. Trage `https://github.com/RF1705/laundry-pilot-card` mit dem Typ **Dashboard** ein.
3. Lade **Laundry Pilot Card** herunter und lade den Browser neu.

Manuell: Kopiere `laundry-pilot-card.js` aus dem [neuesten Release](https://github.com/RF1705/laundry-pilot-card/releases/latest) nach `config/www/` und trage `/local/laundry-pilot-card.js` als **JavaScript-Modul** in den Dashboard-Ressourcen ein.

## Konfiguration

Füge dem Dashboard eine Karte hinzu, suche nach **Laundry Pilot Card** und wähle deine Waschmaschine aus. Alle Optionen und Rollen stehen in der [englischen Anleitung](README.md#configuration).

### Andere Waschmaschinen

Trage mindestens die Entität für Programm, Maschinenzustand oder Phase ein, im Editor oder in YAML:

```yaml
type: custom:laundry-pilot-card
title: Waschmaschine
entities:
  cycle: select.washer_program
  running: binary_sensor.washer_running
  phase: sensor.washer_phase
  finish: sensor.washer_finish
  start: button.washer_start
```

## Gut zu wissen

- Eine Empfehlung startet die Maschine nie. Du übernimmst das Programm und drückst selbst auf **Starten**. Prüfe immer die Pflegeetiketten.
- Samsung-Maschinen nehmen Befehle nur an, wenn **Smart Control** an der Maschine eingeschaltet ist.

## Lizenz

[MIT](LICENSE)
