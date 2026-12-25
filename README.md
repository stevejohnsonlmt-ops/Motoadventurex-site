# Moto Adventure X

Website for Steve Johnson's motorcycle adventure YouTube channel.

- Channel: https://www.youtube.com/@motoadventurex
- Intended domain: MotoAdventureX.com

## Run locally

```bash
npm install
npm run dev
```

Production build and local server:

```bash
npm run build
npm start
```

## Latest videos

The site reads the channel's public RSS feed:

`https://www.youtube.com/feeds/videos.xml?channel_id=UCrunWYnsYdLRCqHPvPwntLA`

- `npm run build` refreshes `public/videos.json`.
- `npm start` also refreshes `/api/videos` about every 10 minutes.
- If the feed is down, the site uses the last saved list, then a YouTube link.

## Featured Year in Review

Set the montage in `src/config.js`:

1. Open the YouTube video and copy the ID from the URL (`watch?v=` or `youtu.be/`).
2. Set `FEATURED_VIDEO_ID` to that 11-character ID.
3. Optionally edit `FEATURED_VIDEO_TITLE` and `FEATURED_VIDEO_CAPTION`.
4. Rebuild or refresh the site.

Leave `FEATURED_VIDEO_ID` empty to keep the "Montage coming soon" placeholder.

## Edit later

- About copy: `index.html` (`#about`)
- Bike notes: `index.html` (`#bike`)
- Featured montage ID: `src/config.js` (`FEATURED_VIDEO_ID`)
- Gear cards and future affiliate links: `src/gear.js`
- Colors and layout: `src/styles.css`
