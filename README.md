# shreyhush

Personal site of Shreyash Mundhe. There are three versions: `resume/`, one plain page where every orange number opens to show where it came from, `film/`, one bad day on one street, and `dots/`, thousands of dots that are all noise until you hold still.

The home page is a copy of one of them. To change which, open Actions, pick **Switch the home page** and press Run workflow. Only the owner can. Changed the page that is showing? Copy its `index.html` over the main one too.

Plain HTML, CSS and one script each. The dots are real records from three projects, copied into `data.json` by `tools/collect.py`. Microphone sound, if you allow it, never leaves the tab.

    python -m http.server 8000                 # run it
    python tools/card.py                       # redraw the picture shown when the link is shared
    python tools/check.py screenshots/         # check and photograph every scene (needs playwright and Edge)

Typeface: Anek by Ek Type, SIL Open Font License (`assets/OFL.txt`).
