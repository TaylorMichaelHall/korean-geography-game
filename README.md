# Korea Field Guide

A browser game for learning South Korean geography.

Play it here: https://taylormichaelhall.com/games/korea-geo/

Start with a guided trip from Seoul to Busan and Jeju. The 31 lessons cover all 102 places in groups of two to four. Explore each map, listen to Korean names, and compare neighboring places before trying from memory. A hint or a missed answer brings that place back for another try. Independent recall earns 10 XP and advances mastery. Only optional quizzes count toward quiz accuracy.

Progress is saved in your browser with `localStorage`; there is no account or backend.

| Locate | Plan a survey |
| :---: | :---: |
| ![Identify the highlighted region on the map](docs/screenshots/locate.webp) | ![Choose region groups, then start a round](docs/screenshots/setup.webp) |

## Optional practice and reference

* **Field Survey** — mixed practice with maps, pronunciation, hanja, and location questions
* **Locate** — identify the highlighted region on the map
* **Pronounce** — hear a Korean place name and choose the match
* **Hanja** — match Chinese characters to the Korean place name
* **Atlas** — browse all entries as a reference

Quiz keyboard shortcuts

* `1–4` to answer
* `Enter` or `Space` to continue

## Run locally

```
npm install
npm run dev      # http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # preview production build
```

## Tech

Built with Vite, React, and TypeScript. The app is fully static and can be hosted anywhere.

Main project files:

* `src/data/lessons.ts` — lesson groups and map cues
* `src/screens/Learn.tsx` — guided exploration and recall
* `src/data/geography.json` — geography entries
* `public/media/` — map and media assets
* `src/lib/quiz.ts` — question generation
* `src/lib/progress.ts` — progress, XP, and mastery tracking

## Sources and licensing

This is a free, non-commercial study project.

* Maps are from Wikimedia Commons.
* Facts are adapted from English Wikipedia.
* Place names and groupings are adapted from the Ultimate Korean Geography Anki deck.
* Pronunciation audio is generated with text-to-speech; no third-party pronunciation recordings are stored or served.

See the in-app Credits page for attribution and license details.
