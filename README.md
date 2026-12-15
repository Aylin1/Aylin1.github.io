# Aylin - Portfolio

Personal portfolio for Aylin, featuring data analysis, machine learning, and applied AI projects.

## Local preview

```powershell
quarto preview
```

## Build

```powershell
quarto render
```

The published website is generated in `docs/`.

## Extend the portfolio

- Keep the homepage and summary in `index.qmd`; maintain the applied-methods map in `at-a-glance.qmd`, the career snapshot in `career.qmd`, the interests reference page in `interests.qmd`, reading and notes in `journal.qmd`, and interactive demos in `play.qmd`.
- Maintain the CV-based toolkit in `.toolkit-grid` and add project cards to the relevant `.project-category` in `index.qmd`. Keep the methods-to-evidence map concise, linking each practice area to its work and labeling applied methods rather than proficiency scores. Toolkit logos are stored locally in `files/toolkit-icons/`.
- Add reading items inside `.reading-list` as `.reading-card` articles with a type, linked title, and short note.
- Add journal entries inside `.journal-notes` as `.journal-note` articles with a date/topic, title, and short note.
- Add each interactive experiment as a `.play-card` with its own `data-widget` name, then initialize it in `playground.js`. Each widget checks for its own markup, so it can stay independent of the others.
- The decorative ASCII jellyfish in the homepage hero is animated by `playground.js`; it does not follow the cursor.
- Add styles for new sections and widgets in `styles.css`.
- Run `quarto render` to update the published site in `docs/`.
