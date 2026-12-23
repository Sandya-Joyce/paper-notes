# PaperNotes

PaperNotes is a local-first journaling and planning app built with React and
Vite. It keeps notes, notebooks, planner entries, and goals in browser
`localStorage`; it does not require an account or cloud service.

## Journal and planner

- See a time-aware dashboard banner with gently animated flowers and plants,
  plus morning, afternoon, evening, and night themes.
- Write and edit rich-text notes, organize them by category and notebook, and
  mark favorites or pinned notes.
- Link a journal entry to a specific date using its **Journal date** field.
- Use the **Planner** for daily, weekly, and monthly views, with dated tasks,
  moments, and journal entries in one place.
- Add personal goals with optional target dates and notebook associations.
- Create, edit, and delete notebooks. Removing a notebook keeps its notes and
  clears planner/goal references to it.

The main routes are `/` (dashboard), `/notes`, `/journal`, `/favorites`,
`/planner`, `/notebooks`, and `/settings`.

## Local data and backups

Data stays in this browser. The Settings page exports notes, notebooks, planner
entries, and goals to a JSON backup. Restore can merge a backup with existing
data or replace all data; version 1 notes/notebooks backups are still accepted.
Malformed local records and dangling planner references are ignored or
normalized with a console warning rather than preventing the app from opening.

Run the app with `npm run dev`. Run `npm run lint` and `npm run build` to check
the source and production bundle.

## GIPHY animated stickers

The sticker picker calls GIPHY's client-side API directly. Create a web API key
in the [GIPHY Developer Dashboard](https://developers.giphy.com/dashboard/),
copy `.env.example` to `.env.local`, and set `VITE_GIPHY_API_KEY` to that key.
Restart the Vite dev server after changing the environment file.

Vite exposes `VITE_` variables in browser code, so use a GIPHY client API key,
not a private server credential. Sticker search terms are sent directly to
GIPHY. Notes retain GIPHY embed references rather than downloaded sticker files.

## Local note images

Use the **Image** button in the note toolbar to add a PNG, JPEG, GIF, or WebP
image from your device. Images must be 1 MB or smaller and are embedded in
the note, so they remain available in previews and are stored with notes in
this browser.
