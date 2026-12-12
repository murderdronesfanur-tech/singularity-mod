# Singularity (singularity-mod)

A Mindustry mod about **exotic physics**: singular reactors, antimatter and dark-matter generators, quantum logistics and inter-dimensional ships. It also rebuilds the game's main menu with a custom layout, animated background, logo animation and its own soundtrack.

![Gameplay preview](docs/previews/preview-gameplay.gif)

## Contents

The mod ships **44 block definitions, 12 items, 3 liquids and 8 units**, plus a fully customised interface.

**Blocks & production**
- Singular reactors and exotic-energy generators (antimatter, dark matter)
- Quantum logistics — conveyor and liquid lines with the mod's own look
- Defence: turrets with custom laser effects
- Cores, factories and support structures

**Units**
- 8 units, including interstellar cruisers and heavy combat ships
- Custom weapon behaviour and effects for the mod's ships

**Interface**
- Reworked main menu: two columns of buttons arranged around the Singularity symbol
- Expandable sub-menus — click a button to open its branch, click it again to close
- Animated "3D" tunnel background and frame-by-frame animated logo
- Menu soundtrack (only in the main menu, paused in game)
- Custom mouse cursor, loading screen styling and a violet accent palette

## Animated previews

| | |
|---|---|
| ![Base showcase](docs/previews/preview-base.gif) | ![Quantum flow](docs/previews/preview-quantum-flow.gif) |

## Screenshots

| | |
|---|---|
| ![Quantum](docs/previews/preview-quantum.jpg) | ![Turrets](docs/previews/preview-turrets.jpg) |
| ![Fleet](docs/previews/preview-fleet.jpg) | ![Dark matter](docs/previews/preview-darkmatter-wall.jpg) |
| ![Black hole](docs/previews/preview-blackhole.jpg) | ![Crawler](docs/previews/preview-crawler.jpg) |

## Requirements

- **Mindustry 160.7 – 160.8** (desktop build)
- No other mods or libraries required

## Installation

1. Download `singularity-mod.zip` from the [Releases](https://github.com/murderdronesfanur-tech/singularity-mod/releases) page.
2. Copy the archive into the game's mods folder:
   - **Windows:** `%APPDATA%\Mindustry\mods`
   - **Linux:** `~/.local/share/Mindustry/mods`
   - **macOS:** `~/Library/Application Support/Mindustry/mods`
3. Start Mindustry — the mod is picked up automatically. If it is not, enable it in **Mods → Imported**.

**From source:** clone this repository into the mods folder as `singularity-mod` (the folder must contain `mod.json`).

## Repository layout

```
content/   blocks, items, liquids, units  (JSON definitions)
scripts/   menu, effects, cursor, music   (10 JS files)
sprites/   block, unit and UI graphics
sounds/    menu soundtrack
docs/      preview screenshots
icon.png   mod icon
mod.json   mod metadata
```

## Notes

- Menu music plays in the main menu only and is paused while a game is running.
- The custom menu replaces the vanilla button column; the mod keeps all standard menu actions (custom game, join, campaign, schematics, maps, research, mods, language, settings, controls, quit).
- Effects use the mod's own rendering code, so they may differ slightly from vanilla visuals.

## Credits

- **Author:** MultiTool
- **Idea & concept:** ultra Dustry

## Version

`1.4.1` · minimum game version `160`
