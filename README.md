# Namita Nandakumar Varier — Portfolio

A single-page personal portfolio built with plain **HTML, CSS and vanilla JavaScript** — no build step, no framework, no dependencies. It features **NAMI**, an interactive robot mascot whose eyes follow your cursor and who hosts a rule-based chat assistant, plus a **draggable 3D project carousel**.

## Highlights

- **NAMI the robot** — custom CSS/DOM robot with cursor-tracking eyes, head tilt, blinking, waving and a talking mouth. Click it (or press Enter while focused) to open the chat.
- **NAMI chat** — keyword-driven assistant that answers questions about skills, projects, experience, education, contact and the résumé. Includes typing indicator, quick-reply chips and a floating launcher.
- **3D project carousel** — seven featured builds arranged on a rotating ring. Drag / swipe to spin, use the arrow buttons or dots, click a side card to bring it forward, or let it auto-rotate (pauses on hover and after manual interaction). The front card links to its GitHub repo.
- **Responsive** — tuned from 320px phones up to 1440px desktops, with a mobile nav, single-column layouts and card sizing that keeps content inside the carousel.
- **Accessible & resilient** — keyboard controls (Esc closes chat/menu, arrow keys rotate the carousel), `prefers-reduced-motion` support, ARIA labels, `inert` off-canvas chat, and a `<noscript>` fallback that reveals all content.
- **Extras** — scroll progress bar, scroll-spy nav, reveal-on-scroll animations, animated stat counters, rotating hero roles, copy-email button and JSON-LD Person schema.

## Files

```
Nami_Portfolio/
├── index.html   # all page content and markup
├── styles.css   # design system, robot, 3D carousel, responsive rules
├── script.js    # robot, chat, carousel, nav, reveal, counters, copy email
├── assets/
│   └── Namita-Nandakumar-Varier-Resume.pdf
└── README.md
```

## Run locally

Because the page loads a local PDF and Google Fonts, serve it over HTTP rather than opening `index.html` directly:

```bash
cd Nami_Portfolio
python -m http.server 8765
```

Then open <http://localhost:8765/>.

Any static server works, for example:

```bash
npx serve .
# or
npx http-server -p 8765
```

## Deploy

The site is fully static, so any static host works.

### GitHub Pages

1. Push the `Nami_Portfolio` contents to a GitHub repository.
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site appears at `https://<username>.github.io/<repo>/`.

### Netlify

- Drag-and-drop the `Nami_Portfolio` folder onto the Netlify dashboard, or
- Connect the repo with build command empty and publish directory `.`.

### Vercel

- Import the repo, choose **Other** as the framework preset, leave the build command empty and set the output directory to `.`.

## Customizing

- **Content & links** — edit `index.html`. Project cards live inside `#carousel`; each has a `.slide-link` pointing at its GitHub repo.
- **Colors & type** — adjust the CSS custom properties at the top of `styles.css` (`--cyan`, `--violet`, `--gradient`, fonts, radii).
- **Robot lines** — edit the `speechLines` array in `script.js`.
- **Chat answers** — edit the `answers` array in `script.js`; each entry is a regex `test` plus an HTML `reply`.
- **Résumé** — replace `assets/Namita-Nandakumar-Varier-Resume.pdf` (keep the filename, or update the links in `index.html` and the chat answer).

## Notes

- The 3D carousel uses CSS `transform: rotateY(...) translateZ(...)` driven by `requestAnimationFrame`; there is no external 3D library.
- Fonts load from Google Fonts. If you need a fully offline build, self-host the Inter and Space Grotesk font files and update the `<link>` in `index.html`.
- Reduced-motion users get static reveals and no auto-rotation, but can still drag or use the controls.
