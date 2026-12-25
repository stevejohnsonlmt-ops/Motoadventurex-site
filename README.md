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

## Edit later

- About copy: `index.html` (`#about`)
- Bike notes: `index.html` (`#bike`)
- Gear cards and future affiliate links: `src/gear.js`
- Colors and layout: `src/styles.css`
