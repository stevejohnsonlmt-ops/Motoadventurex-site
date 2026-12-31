# Moto Adventure X

Website for Steve Johnson's motorcycle adventure YouTube channel.

- Channel: https://www.youtube.com/@MOTOADVENTUREX
- Domain: MotoAdventureX.com
- Review branch: `v2-redesign` (do not merge until reviewed)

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

The site reads the channel's public RSS feed at build time. No API key is required.

`https://www.youtube.com/feeds/videos.xml?channel_id=UCrunWYnsYdLRCqHPvPwntLA`

- `npm run build` refreshes `public/videos.json`.
- If the feed is down, the site uses the last saved list, then a YouTube link.
- Each homepage video card links to its YouTube page.

## Swap later

- Meet Steve photo: replace `public/images/steve.jpg` and `public/images/steve.webp`, then set `STEVE_PHOTO_IS_PLACEHOLDER` to `false` in `src/config.js`.
- Instagram URL: set `INSTAGRAM_URL` in `src/config.js` when the real handle is confirmed.
- Ask Jack chat: set `CHAT_HELPER_URL` in `src/config.js`. The button embeds that page. If the embed cannot load, the chat opens in a new tab.
- Colors and layout: `src/styles.css`
- Homepage copy: `index.html`

## Accent color

The v2 redesign uses fluorescent hi-vis yellow (`#E4FF1A`) for buttons, underlines, icons, links, and the X in the logo text. Text on yellow buttons is dark for contrast.
