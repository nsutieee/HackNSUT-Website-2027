# HackNSUT ’27 / Mission Control

Standalone Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4. Run these commands from this directory with Node 22.12+.

```sh
npm ci
npm run dev
```

Open http://localhost:3200. For a production preview, stop the dev server and run `npm run build` followed by `npm start`. The original Create React App source and its Firebase Hosting configuration are retained as a historical reference. The new build uses Next.js and has its own package, lockfile, server and assets.

| Command | Checks |
| --- | --- |
| `npm run lint` | App Router files and current TypeScript source |
| `npm run typecheck` | Next route types and TypeScript |
| `npm test` | Schedule, exact 24-hour window, timer boundaries and application handoff |
| `npm run test:browser` | Local server on port 3200, installed Chrome, six viewport sizes, keyboard, axe, no-JS and the intro |

Public entry points include `/`, `/register`, `/rules`, `/team` and `/privacy`. The typed event catalogue is `mission/event.ts`. The proposed timetable in `mission/draft-schedule.ts` is for organizer planning. The public timeline reads from the separate confirmed/pending catalogue, formatted in Asia/Kolkata. A confirmed window requires offset-bearing timestamps exactly 24 hours apart.

The archived application button used an older Devfolio event. The 2027 application page defaults to closed and has a typed handoff for an approved HTTPS application URL, eligibility text and privacy URL. There is no participant-data collection or live provider integration in this edition. The parent TechWeek infrastructure is independent.

The local production homepage measured 176,100 bytes gzip across its six external script tags, including the legacy tag. The three local WOFF2 files total 133,224 bytes. The hero uses AVIF and SVG, and archive photography loads lazily.

## Asset credits

- `official-mark.png` is a byte-for-byte copy of the original HackNSUT white and purple mark from the template. `wordmark.svg` is the proposed edition lettering. `station.svg` is original artwork created for Mission Control.
- Aurora and Zenith AVIF files are copies of TechWeek’s approved station renders, v6 and v7 respectively. The original renders retain their project provenance.
- Both archive WebP photographs were optimized from the template’s HackNSUT 2.0 gallery files. Original photographs are in `src/components/images/galleryimgs/`.
- The local WOFF2 fonts were converted from TechWeek’s Barlow Condensed, DM Sans and Space Mono files. The SIL Open Font License text for each ships beside the font.

## Design notes

The design uses Techfest’s emphasis on event identity and clear registration entry points, plus the independent concept’s idea of a distinct edition mark. The orbital station and lettering were drawn for HackNSUT. [Official Techfest](https://techfest.org/) and [independent design concept](https://github.com/sainikhil-sys/techfest.org).

Hallmark, design-taste-frontend, frontend-design, frontend-design-direction and the UI/UX Pro Max design-system query informed the editorial layout. Impeccable supplied the visual critique and detector pass. Emil Design Engineering, animation-performance, motion-patterns and motion-advanced informed the short interruptible intro and native scrolling. ECC TypeScript, coding standards, accessibility, security review, browser-qa, break-ui, mobile-native, testing-strategy, Karpathy guidelines and verification-before-completion informed implementation and testing. The requested scroll-site-generator skill was not found in the local inventory.
