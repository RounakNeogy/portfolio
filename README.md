# Comma Lane

The portfolio of Rounak Neogy: a 3D paper-craft street in Kolkata, told as one sentence that keeps trying to end. Scrolling drives a tram through nine stops. At seven of them a Full Stop waits, and visitors turn him into a comma.

Built with [Vite](https://vite.dev) and [three.js](https://threejs.org). No framework, no backend, no environment variables.

```bash
npm install
npm run dev      # work on it
npm run build    # production build in dist/
npm run preview  # look at the production build
```

## Where things are

| To change | Edit |
|---|---|
| Card text, the work ledger, contact links, search and sharing text | `index.html` |
| Stop names, the sentence, Suri's and the Full Stop's lines, projects, resume list | `src/story.js` |
| What each stop looks like, time of day, camera angles | `src/scene.js` |
| Houses, shops, characters, matchbox labels | `src/kit.js` |
| Scrolling, interactions, animation | `src/main.js` |
| Sounds (all made in code, no audio files) | `src/sound.js` |
| Colours and layout | `src/style.css` |

**Resumes:** `public/resumes/` holds three PDFs, plus a `.webp` picture of each that the site shows. Replace both together.

**Cutouts:** `public/art/` holds the paper figures of Rounak.

## The AI slop list page

`/slop/` is the page the Instagram DM automation links to. Someone types their email and presses **Get the list**. They are emailed a personal link that opens the PDF with a download button. If the day's free emails are used up (about 100 on a personal Gmail account), the page shows the list straight away. It lives in `slop/`, with its pictures and the PDF in `public/slop/`.

- Emails go to a Google Sheet through `slop/google-sheet.gs`, a script that runs in Rounak's Google account. Its web app link goes in `src/sheet.js`. **While `SHEET` is empty, nothing is saved or emailed and the page just shows the list.** An address turns **Confirmed** in the Sheet once its link is opened.
- **One list for every reel:** give each reel its own link, such as `/slop/?from=slop-reel`. The name after `from=` lands in the Reel column. The Sheet also gets the page, rough location, IP address and device.
- The location and IP come from `api/email.js`, which runs on Vercel, so they stay empty with `npm run dev` and `npm run preview`. If it fails, the page talks to Google directly and only those two are missing.
- A new page needs its own entry in `PAGES` in the script, with the words of its email. Without one, its emails are saved but nothing is sent.
- After editing the script in Google, use Deploy, Manage deployments, Edit, New version. A new deployment would change the link.
- Instagram's own browser cannot show PDFs reliably, so the page shows a picture of each page. After changing the PDF, replace `page-1.webp` to `page-15.webp` as well.

## Good to know

- Sound is off until a visitor chooses it, and the choice is remembered.
- Without WebGL the ride runs on pictures of each stop (`public/stills/`). After changing how a scene looks, run `npm run stills`. Without JavaScript the cards become an ordinary page.
- `npm run check` rides the built site in Chrome, Brave, Opera and Firefox, with and without graphics. Start `npm run preview -- --host 127.0.0.1` first.
- `vercel.json` sends the old addresses (`/projects`, `/experience`, the old resume PDF) to the right place here.
