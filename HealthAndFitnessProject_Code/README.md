# HealthSync — Health & Fitness Dashboard

Eight pages recreated from the supplied Stitch reference using HTML, plain CSS, and vanilla JavaScript. There are no website frameworks, CSS variables, package dependencies, or build steps. Fonts, icons, and reference images are included locally.

## Open the website

For reliable storage shared across all pages, serve this folder with a local web server. For example, open a terminal in this folder and run:

```text
python -m http.server 8000
```

Then open http://localhost:8000 in your browser. VS Code Live Server or any static website host also works. Directly opening `index.html` displays the site, but browsers may isolate local-file storage between pages.

Use a current browser with native Web Locks on localhost or HTTPS for saving. This native browser feature keeps writes from different tabs in order. A stale edit is rejected with a reload message instead of overwriting newer records. Failed saves keep form values available for retry.

## Pages and controls

- **Overview:** daily totals, water logging, activity chart tabs, page search, notifications, profile menu, and links to other pages.
- **Activity Tracker:** add, edit, delete, and search activities. Optional steps are included in overview totals. Charts use saved records.
- **Fitness Goals:** create, edit, delete, filter, and update goal progress.
- **BMI Calculator:** calculate adult BMI, show its category and weight range, and retain the last calculation.
- **Nutrition Tracker:** log and remove foods; update calories, remaining calories, macros, and charts.
- **Workout Planner:** schedule, edit, filter, inspect, delete, and complete workouts. Completion logs an activity once.
- **Progress Reports:** select a reporting range and download a plain-text report. Saved activities update report totals and bars.
- **Settings:** save profile details, daily targets, and notification preferences. Reset restores form defaults; Save Changes persists them.

The initial sample content follows the reference. Once records are saved, related summaries use those records. Water is stored by local calendar day. Activities have explicit dates. Nutrition is a saved food ledger, and goals are manually updated. This is a device-local dashboard, with no server accounts or wearable connection. “Logout” ends the visible local session without deleting health records.

Data is stored in this browser's localStorage under `healthsync-data`. Workout completion and its activity record save together in one write. No health records are uploaded. Clearing browser site data clears these records. Use the same host and port to retain access to saved data. The report download is a summary, not a full data backup.

## Files

- Eight `.html` files: complete page markup.
- `style.css`: ordinary CSS rules and responsive media queries.
- `js/`: basic JavaScript functions, arrays, DOM updates, and localStorage helpers.
- `assets/`: bundled reference images, font, and icon font.
- `tests/check.cjs`: a small dependency-free check. Run `node tests/check.cjs`.
- `graphify-out/`: project graph and relationship report.

See the adjacent verification report in the delivered package for checks and external-review status.
