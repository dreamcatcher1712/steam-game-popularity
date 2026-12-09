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

## Publish on GitHub Pages
1. Create a GitHub repository and push this folder.
2. Repository *Settings > Pages*.
3. Source: *Deploy from a branch*, branch `main`, folder `/docs`. Save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Where to change things
- Colors and fonts: top of `docs/css/styles.css` (the `.p1` to `.p5` and `.p0` / `.p6` palette classes).
- Article text: `docs/index.html`.
- Popularity thresholds: `T=[...]` (owners) and `TY=[...]` (owners per year) in `analysis/prepare_data.py`, then rebuild the data.
- Game search uses every game’s name and data stored in `docs/data/data.json`.
