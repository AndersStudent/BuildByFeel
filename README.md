# BuildByFeel

Physical cards with QR codes. Scanning a card opens a page that plays that card's audio clip.
Static site, hosted on GitHub Pages.

## Adding / editing cards

1. Add the audio file to `audio/` (e.g. `audio/04.mp3`).
2. Add an entry to `cards.json` (`id`, `title`, `subtitle`, `text`, `audio`).
3. Commit and push to `main`. The site redeploys automatically.

A card's URL is `<site>/card.html?id=<id>`.

## Hosting (one-time setup)

In the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Then push to `main` (or run the *Deploy to GitHub Pages* workflow). The URL is shown in the workflow run.

## Making the QR codes

Use the final site URL (no trailing slash):

```sh
npm install
npm run qr -- https://<user>.github.io/BuildByFeel
```

PNG and SVG files are written to `qr/` (one per card) for printing.
Print a test card and scan it before producing the whole batch: the QR URL is baked in, so changing the domain later means reprinting.

## Local preview

```sh
npm run serve   # http://localhost:8000
```

Note: phones block autoplay with sound, so visitors tap the play button once.
