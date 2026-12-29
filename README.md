# Tony Baker CV site

Tony Baker's CV as a website, live at [tonybakercv.work](https://tonybakercv.work). It serves two audiences from one set of facts:

| Address | Audience | CV offered |
| --- | --- | --- |
| `/` | Anyone. States who Tony is and offers both profiles. | Both |
| `/engineering` | People hiring an AI engineer or software architect. | AI Engineering CV |
| `/executive` | People hiring a managing director or technology leader. | Executive CV |

Send the address that matches the role. Each profile page has its own headline, figures, link preview and CV download. The header keeps the download button and the profile switch in view.

## How it is built

- **React Router 8 (framework mode), React 19, TypeScript, Vite.** `react-router.config.ts` sets `ssr: false` and lists the addresses to prerender. The build writes each page to plain HTML in `build/client`, then React hydrates it. No server, database or environment variables.
- **One content file.** All copy and figures are in `app/content/cv.ts`. Pages hold no facts of their own.
- **Grounded design system.** Colours and fonts are fixed tokens at the top of `app/styles.css`. Fonts are self-hosted through `@fontsource-variable`.

```text
app/
  content/cv.ts          All copy, figures, roles, case studies and skills
  content/cv-files.json  Size and date of each CV PDF (written by pnpm sync-cv)
  routes.ts              The route table
  routes/                home, engineering, executive, not-found, and the three text routes
  components/            SiteShell (header, contact panel, footer) and shared parts
  meta.ts                Title, description, canonical link and link-preview tags
  structured-data.ts     schema.org data added to every page
  markdown.ts            Builds llms.txt and the Markdown copy of each profile
  motion.js              Scroll motion: counting figures, joining lines, settling cards
  styles.css             The whole stylesheet
public/                  CV PDFs, headshot, link-preview images, favicon, sitemap
scripts/
  sync-cv.mjs            Copies the CVs from Dropbox into public/
  make-images.py         Builds the headshot and link-preview images
  postbuild.mjs          Adds the security policy to each page and copies the not-found page to 404.html
  check-build.mjs        Checks the build: pages, links and size budget
test/                    Page behaviour, accessibility and content checks
vercel.json              Hosting settings and redirects for old CV links
```

## Commands

Requires Node 22.22 or later and pnpm.

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs dependencies. |
| `pnpm dev` | Starts the development server on `127.0.0.1`. |
| `pnpm build` | Builds and prerenders the site into `build/client`. |
| `pnpm preview` | Serves `build/client` on `http://127.0.0.1:4173`. Run `pnpm build` first. |
| `pnpm test` | Runs the tests. |
| `pnpm typecheck` | Generates route types, then type-checks. |
| `pnpm check:build` | Checks the last build. |
| `pnpm verify` | Runs type-check, tests, build and build check in order. |
| `pnpm sync-cv` | Copies the two CV PDFs from Dropbox into `public/`. |

## Update the content

All wording changes are made in `app/content/cv.ts`.

- **Figures.** Each figure is defined once in `facts`. A page shows a figure by listing its id in a `stats` group, so a corrected number changes everywhere at once. `counts` says whether the number counts up: see [Motion](#motion).
- **Profiles.** `profiles` holds the headline, introduction, landing-page tab, figures and page description for each profile.
- **Career.** `roles` holds each job once, with one summary line per profile. Set `only` to show a job on one profile only.
- **Case studies, skills, milestones.** Each has its own list in the same file.
- **Titles end with a full stop.** A test enforces this.

The CVs are the source of truth. When a CV changes, update `cv.ts` to match, then follow the next section.

## Search engines and AI tools

Three things help search engines and AI assistants read the site. All are built from `app/content/cv.ts`, so they need no separate upkeep.

- **Prerendered HTML.** The full text of every page is in the HTML, so crawlers that do not run JavaScript can read it.
- **Structured data (`app/structured-data.ts`).** Every page carries a schema.org `ProfilePage` and the same `Person` record: occupations, current and past employers, education, skills, LinkedIn and GitHub. Current employers are the roles whose period ends in "present".
- **Plain-text copies (`app/markdown.ts`).** `/llms.txt` is an index for AI tools. `/engineering.md` and `/executive.md` are Markdown copies of the two profiles. Each profile page links to its copy with a `rel="alternate"` tag.

`person.description` is a third-person summary. It feeds these and also appears in the footer of every page, so search engines and AI tools can quote it from the visible text. The page descriptions in `profiles` also name Tony in the third person. Two fields feed these and do not appear on the pages: `occupations` and `github`.

`public/sitemap.xml` lists the pages. The build adds a `lastmod` date to each entry: the date of the last commit, or the build date if git history is missing.

After launch, register the site with Google Search Console and Bing Webmaster Tools and submit `https://tonybakercv.work/sitemap.xml`. To check the structured data, paste a page address into Google's Rich Results Test.

## Update the CVs

The Word and PDF files are in Dropbox at `Information/CV and Resume`:

- `Tony Baker CV - AI Engineering.pdf`
- `Tony Baker CV - Executive.pdf`

1. Export the changed CV to PDF in that folder, with the same file name.
2. Run `pnpm sync-cv`. It copies both PDFs into `public/` and records their size and date in `app/content/cv-files.json`.
3. Run `pnpm verify`.
4. Commit the PDFs and `cv-files.json` together.

If the PDFs are in another folder, set `CV_SOURCE_DIR` to that folder before step 2. A test fails if a PDF in `public/` differs in size from the record, which catches a PDF replaced by hand.

The public file names are `/Tony-Baker-CV-AI-Engineering.pdf` and `/Tony-Baker-CV-Executive.pdf`. Do not rename them: links in sent applications point to them.

## Update the images

`scripts/make-images.py` builds the headshot (`public/tony-baker.webp` for the page, `public/tony-baker.jpg` for structured data) and the three link-preview images (`og-*.png`) from `scripts/assets/tony-baker-headshot.png`. It needs Python with Pillow and reads Arial from `C:/Windows/Fonts`.

Run `python scripts/make-images.py` after you replace the headshot or change a profile headline. The headlines on the preview images are set at the bottom of the script.

## Checks

`pnpm verify` runs everything CI runs. `.github/workflows/ci.yml` runs it on every push and pull request.

- **Tests (`test/site.test.tsx`).** Render each page and check what a visitor relies on: headlines, the profile switch, every CV link, contact details and the not-found page. An axe accessibility scan runs on each page.
- **Content checks (`test/content.test.ts`).** CV files match their record, link-preview images exist, descriptions fit in a search result and titles follow house style.
- **Motion checks (`test/motion.test.ts`).** Figures count once and keep their real text, lines join in order, and nothing moves with reduced motion.
- **Discovery checks (`test/discovery.test.ts`).** The structured data names the right person, employers and profiles, and the text copies carry every figure, job and link.
- **Build check (`scripts/check-build.mjs`).** Confirms every page was prerendered with a heading, title, canonical link and valid structured data, that the three text copies were built, that every local link resolves to a file, that the security policy allows every inline script, and that JavaScript and CSS stay inside the size budget (135 KB and 12 KB gzipped).

The axe scan in the tests cannot measure colour contrast, because the test environment does not render. If you change colours or put text on a new background, check contrast in a browser, in both themes.

## Deploy

The site is hosted on Vercel. Pushing to `main` deploys to production. Pushing any other branch creates a preview deployment with its own address.

`vercel.json` overrides the project settings in the Vercel dashboard:

- Build command `pnpm build`, output directory `build/client`, no framework preset.
- `/Tony_Baker_CV.pdf` redirects to the AI Engineering CV, so links to the previous site still work.
- `/Tony_Baker_AI_Business_Adviser_CV.pdf` redirects to `/executive`. That CV is retired.
- Files under `/assets/` are cached for a year. Their names change when their content changes.
- `.md` files and `/llms.txt` are served as UTF-8 text.
- Every response carries security headers: no framing, no content-type guessing, HTTPS only, and no camera, microphone or location access.

Each page also carries a Content-Security-Policy in a `<meta>` tag. `scripts/postbuild.mjs` writes it, because it lists a hash of each inline script and those change with every build. Scripts, styles, fonts and images load only from this site. To use another origin, add it to the policy in that file. The policy also blocks the Vercel toolbar on preview deployments, which is expected.

Vercel serves `build/client/404.html` for unknown addresses.

Visitor numbers come from Vercel Web Analytics (`@vercel/analytics`, added in `app/root.tsx`). It counts page views, including moves between pages, without cookies, so the site needs no consent banner. Turn it on once in the Vercel dashboard: open the project, choose Analytics, then Enable. Until then the script loads but nothing is recorded. It runs only on Vercel, so local previews log a missing `/_vercel/insights/script.js`; that is expected. Counting CV downloads as events needs a paid Vercel plan.

Before you merge to `main`, open the preview deployment and check the three pages, both downloads and one old CV link.

## Change the design

- Colours and fonts: the tokens at the top of `app/styles.css`. The Grounded system fixes these. Lime is used only on forest backgrounds or as a shape, never as text on white.
- Light and dark themes: each theme-dependent token is a `light-dark(light, dark)` pair, so a colour change is made once, in the token. Use `--accent` for small accent text and icons, and `--primary` with `--on-primary` for buttons and selected states. `--forest`, `--green` and `--lime` are the same in both themes.
- Theme choice: the footer switch (`app/components/ThemeSwitch.tsx`) offers System, Light and Dark. System is the default and follows the device. A Light or Dark choice is saved in the browser's `localStorage` under `theme`, and a small script in `app/root.tsx` applies it before the page paints. Printing always uses the light theme.
- Text size: use `rem` for font sizes, never `px`, so text follows the visitor's browser setting.
- Layout breakpoints: 56.25em (900 px, narrow layout) and 35em (560 px, two-row phone header), at the bottom of `app/styles.css`. They are in `em` so that large text gets the narrow layout sooner. On phones only the top header row (`.head-bar`) stays at the top of the screen; the profile buttons scroll away.
- A new page: add it to `app/routes.ts`, to `prerender` in `react-router.config.ts`, to `public/sitemap.xml` and to the page list in `scripts/check-build.mjs`.

## Motion

`app/motion.js` plays each effect once per page view. The Motion block in `app/styles.css` draws it.

| What | Effect |
| --- | --- |
| Headline figures with `counts: true` | Count up from zero over 1.4 seconds. |
| Career timeline (`/`) and system diagram (`/engineering`) | The lines join up in order. The text stays still. |
| Milestone numbers and AI panels (`/executive`), "How this site is built" (`/engineering`) | Rise 16 px and fade in. |

Everything else stays still, including headings, paragraphs and case studies.

- **Include or exclude a figure.** Set `counts` on the figure in `facts` in `app/content/cv.ts`. Leave it `false` for years, very small amounts and values where the digits are not a quantity, such as "7 figures".
- **Add another element.** Add its selector to `KINDS` in `app/motion.js`, style its `[data-motion]` state in the Motion block and put `suppressHydrationWarning` on it. The script can set attributes before React hydrates.
- **The finished page is always in the HTML.** The script sets an element back only while it is out of sight below the screen, or before the first paint. Nothing moves without JavaScript, in print or when the visitor's system asks for reduced motion.
- **The script sets data attributes only.** React owns the text. While a figure counts, its real value stays in the page for screen readers, and CSS draws the count over it from `data-shown`.
- **Figures on screen at load.** The profile pages load the script with `blocking="render"` (in `app/root.tsx`), which holds the first paint until it has run. In a browser without support for that, figures already on screen stay still instead of flashing.
- **Moving between pages.** The script watches for new elements, so a page opened from a link plays too. `SiteShell` makes a new page open at its position at once. Without that, the smooth scrolling in the stylesheet would glide there from the last page's position.

After a change, scroll each page at desktop and phone width, then again with reduced motion turned on.

## History

- `docs/mockups/redesign-mockup.html` is the mockup this design was built from.
- `docs/stitch-reference` and `docs/superpowers` describe the previous site, which had Interactive and Static layouts of a single profile. They are kept for reference only.
