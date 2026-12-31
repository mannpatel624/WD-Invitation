# Moksh & Simran: an interactive wedding invitation

React, TypeScript, Tailwind CSS, GSAP (ScrollTrigger, SplitText), Framer Motion, Lenis and Lucide.

## Run it

```bash
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`. Upload that folder to any static host (Netlify, Vercel, GitHub Pages, cPanel). It works from a subfolder too. Opening `dist/index.html` by double-clicking will not work, because browsers block module scripts on `file://`.

## Make it yours

Everything a couple would change is in **`src/config/wedding.ts`**: names, date, venues, words, event colours, photographs, map and music. The layout resizes itself for longer names, and the initials on the wax seal follow the names.

**Photographs.** Put JPG or PNG files in `photos/`, then run `npm run photos`. It makes two web-ready sizes and prints a line to paste into the config. Write a short description for each picture, and use the optional last value (for example `'50% 30%'`) to choose what stays in frame when it is cropped.

**Guest names.** Add `?guest=Meera%20%26%20family` to the link and the envelope is addressed to them.

**Music.** A soft tanpura and plucked strings are generated in the browser, so there is nothing to licence. To use a recording, put it in `public/` and set `music: './music.mp3'`. It only ever starts after the guest opens the envelope.

## Structure

```
src/
  config/wedding.ts   all content
  sections/           Opening, Hero, Interlude, Events, Countdown, Venue, Closing
  components/         Petals, Seal, RevealText, Parallax, Picture, Cursor, Controls, Shapes
  lib/                gsap setup, smooth scroll, music, dates and calendar files
  index.css           design tokens (colour, type, easing) and shared styles
```

On desktop the events travel sideways. On phones, short windows, and for guests who prefer reduced motion, they read vertically.

## Image credits

- Tree of life: palampore, Coromandel Coast, early 18th century, The Metropolitan Museum of Art (public domain). The ground was removed and old repairs were retouched for this site.
- Umiya Mata temple, Unjha: Hirenraj1992, CC BY-SA 4.0 (cut out of its overcast sky, set against a real blue sky, colour-graded for sunlight and given a depth map for the 3D drone flight on the Home screen). **Keep this credit while you use the photograph.**
- City Palace, Udaipur: Jakub Hałun, CC BY-SA 4.0. **Keep this credit while you use the photograph.**
- Other photographs: Unsplash and Pixabay contributors, used as placeholders for the couple's own pictures.
- Home sky: a cumulus cloud photograph from Pixabay (Pixabay Content License), extended upward into blue.
- Venues are not set yet, so events show "To be announced" and the map section is hidden. Add a `venue` to each event, and fill in the main `venue`, in `src/config/wedding.ts`.
