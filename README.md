# What makes a game popular on Steam?

An interactive data article built from `steam.csv` (Steam store listings with SteamSpy owner estimates).

## Folder layout
```
steam-popularity/
├── data/raw/              steam.csv, steamspy_tag_data.csv (original files)
├── analysis/
│   └── prepare_data.py    cleans data, computes popularity tables, writes docs/data/data.json
├── docs/                  the website (this is what gets published)
│   ├── index.html         article structure and text
│   ├── css/styles.css     colors, typography, layout
│   ├── js/main.js         all charts and interactions
│   └── data/data.json     prepared data the browser loads
├── requirements.txt
└── README.md
```

## Run locally
The page loads `data/data.json` with `fetch`, so open it through a local server, not by double-clicking.

- **VS Code:** install the *Live Server* extension, right-click `docs/index.html`, choose *Open with Live Server*.
- **Or terminal:** `cd docs && python3 -m http.server 8000`, then visit http://localhost:8000

## Rebuild the data (optional)
```
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python analysis/prepare_data.py
```
Note: `steamspy_tag_data.csv` is included for reference but the analysis uses the tags in `steam.csv` (`steamspy_tags`, each game's top tags).

## Where to change things
- **Colors:** the section palettes are the `.p1` to `.p5` (light) and `.p0` / `.p6` (dark) classes in `docs/css/styles.css`. Some colors are typed directly into the code rather than taken from the palette, so change these too:
  - in `docs/css/styles.css`: the page background on `body`, the search bar (`#sbar`, `#q`, `#qres`) and the tooltip (`#tip`)
  - in `docs/js/main.js`: the release-year color gradient (`YS`) and the legend dot colors in the release-year charts
- **Fonts:** loaded from Google Fonts by the `<link>` in the `<head>` of `docs/index.html`, and used by name (`Source Serif 4`, `Bricolage Grotesque`) throughout `docs/css/styles.css`. To change a font, update both files.
- **Article text:** `docs/index.html`. Each section's class (`p0` to `p6`) sets which palette it uses.
- **Chart wording:** the explanations of the counting modes (`MN`) and the genre definitions (`DEF`) are in `docs/js/main.js`, not in `index.html`.
- **Popularity thresholds:** `T=[...]` (owners) and `TY=[...]` (owners per year) in `analysis/prepare_data.py`. Rebuild the data, then update the matching labels `TL` and `TLY` in `docs/js/main.js` so the page shows the new numbers.
- **Game search:** the code is under the `/* search */` comment in `docs/js/main.js`. It searches the game names in `docs/data/data.json`, so rebuild the data to change which games appear.