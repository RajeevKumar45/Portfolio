# Rajeev Kumar: portfolio

Personal portfolio of Rajeev Kumar, Computer Science Engineering student at BMS Institute of Technology & Management.

The dark panels on the page are small working models of the projects. Visitors can attack the freezer that LegacyGuard protects, close a security hole that CodeLens found, pack a Vigil rescue beacon, or watch four heart formulas disagree.

Built with React 19, TypeScript, Vite 8, and Tailwind CSS 4. It has no backend: everything is static except an optional, unauthenticated call to the public GitHub API.

## Run locally

Requires Node.js 22 or newer.

```powershell
npm install
npm run dev        # http://localhost:5173
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build at http://localhost:4173 |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | Oxlint (React, TypeScript, and accessibility rules) |
| `npm test` | Tests for the logic behind the demos |
| `npm run qa` | Browser QA against a running preview (see below) |
| `npm run assets:brand` | Regenerate the social image and touch icon |

## Edit the content

All content lives in `src/config/`; components read from it.

| File | What it controls |
| --- | --- |
| `site.ts` | Name, headline, links, hero, About text, education, contact copy, and SEO tags |
| `projects.ts` | Every project: selected projects, case studies, cards, and smaller builds |
| `navigation.ts` | Section names and their order in the menu |
| `skills.ts` | Skill groups and links to where each was used |
| `portrait.ts` | Portrait alt text and image files |

### Projects

`projects.ts` has four lists. The list decides how a project is shown:

- `majorProjects`: "Selected Projects", in this order. Each has a picture, highlights and links, with the demo and the inner workings in a panel that opens. `featured` adds the label and a larger title.
- `caseStudies`: a full section with a demo or a large screenshot, the problem, and how it works.
- `moreProjects`: a card with a screenshot.
- `smallerBuilds`: one row.

To add a project, copy an entry and give it a unique `id`. The fields are described in `src/types/project.ts`. A few rules keep the page honest:

- `steps` and `highlights` list only what the code does.
- `role` says which part is yours. Fill it in for team projects and for work built on someone else's.
- `links` holds only pages that you have opened and checked.
- `image`: put a WebP screenshot (about 1280 px wide) in `src/assets/projects/`, import it at the top of the file, and set its `width`, `height`, and `alt`.

### Demos

Each demo has two parts: the logic or data in `src/demos/`, taken from the project's own repository, and the panel in `src/components/demos/`.

| Demo | Logic | Taken from |
| --- | --- | --- |
| LegacyGuard | `guard.ts` | `plasma.conf`, `envelope.c` and `lg_guard.c` |
| CodeLens | `codeTrace.ts` | Saved output of the CodeLens command line tool |
| Same Heartbeat | `qtc.ts`, `ecgBeat.ts` | `formulas.py` and ECG #248 from PTB-XL+ (CC BY 4.0) |
| Vigil | `beacon.ts` | `BleProtocol.kt` and `Urgency.kt` |
| Hidden Clause Finder | `contractTrap.ts` | The sample contracts in the repository |
| TypeForge AI | `typing.ts` | `utils.ts` in the frontend |

If you change a rule in a project, change it here too, then run `npm test`.

To add a demo, write the logic and the panel, add its name to `DemoId` in `src/types/project.ts`, register it in `src/components/demos/ProjectDemo.tsx`, and set `demo` on the project. Link to it with `#demo-<project id>`, which also opens its panel.

### Contact form and email links

Email links open a Gmail compose window addressed to you instead of using `mailto:`, which does nothing on computers without a desktop mail app.

By default, the contact form checks the visitor's name, email, and message, then opens a pre-filled Gmail draft that the visitor sends themselves. To have messages arrive in your inbox directly, without the visitor leaving the site:

1. Sign up at https://formspree.io with rajeevkumar642006@gmail.com and create a form.
2. Copy its endpoint, which looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it into `formEndpoint` in `src/config/site.ts`, then redeploy.

The form shows "Message sent" only after Formspree confirms delivery. If a send fails, it shows an error and offers the Gmail draft instead.

### Portrait

To replace the photo, run:

```powershell
npm run assets:brand -- --portrait "C:/path/to/photo.png"
```

This rewrites the portrait crops in `src/assets/profile/` and refreshes `public/og-image.png`. The crop is set for the current photo (960 x 1280, standing); adjust `PORTRAIT_CROP` in `scripts/brand-assets.mjs` for different framing.

## GitHub integration

The Projects section requests `https://api.github.com/users/rajeevkumar-05/repos` once per browser session (cached in `sessionStorage` for 30 minutes). It uses no token. The data adds the date the code was last updated to each case study and card.

If the API is rate-limited, offline, or returns something unexpected, the dates are left out and everything else still works. If GitHub's list shows that a repository is no longer public, its link is hidden.

## Deploy

**Live site:** https://rajeev-kumar.vercel.app. This is the Vercel project `rajeev-kumar` in the `rajeevkumar642006-labs-projects` team on the Hobby plan.

To publish changes, run this from the project folder:

```powershell
npx vercel@latest deploy --prod --yes --scope rajeevkumar642006-labs-projects --project rajeev-kumar
```

Vercel builds the site remotely using `vercel.json`, which sets `npm run build`, the `dist` output folder, long-term caching for hashed files in `/assets`, and basic security headers. `.vercelignore` keeps local caches and the original photo out of the upload. On Vercel, link-preview URLs use the project's production domain automatically. To use a custom domain instead, set `SITE_URL` in the project's environment variables.

The project isn't connected to Git, so changes go live only when you run the command above. For automatic deploys, push this folder to a GitHub repository and connect it under Project Settings → Git.

**Other static hosts (such as Netlify)**: set the build command to `npm run build`, set the output directory to `dist`, and set `SITE_URL` to the final address so the canonical URL, `og:url`, and `og:image` are absolute.

**GitHub Pages**: for a project site such as `https://rajeevkumar-05.github.io/portfolio/`, build with `BASE_PATH=/portfolio/` and `SITE_URL=https://rajeevkumar-05.github.io/portfolio`, then publish `dist/`. A user site (`rajeevkumar-05.github.io`) needs only `SITE_URL`.

## Quality checks

```powershell
npm run lint
npm test
npm run build
npm run preview    # keep running
npm run qa         # in a second terminal
```

`scripts/qa.mjs` drives a local Chrome or Edge (set `CHROME_PATH` to override). Its groups run at the same time and take about 20 seconds. Use `npm run qa -- --group demos-mobile` to run one group, or `npm run qa -- https://rajeev-kumar.vercel.app/` to check the live site. It checks:

- layout at 375, 430, 768, 1366, and 1920 px;
- every demo, used the way a visitor would, on a phone and a laptop;
- navigation, the mobile menu, the contact form, and the skip link;
- links and metadata;
- axe-core accessibility rules and reduced motion;
- five GitHub API failure modes;
- a guard against fabricated metrics or credentials.

Screenshots are saved to `.cache/qa/`. LinkedIn and LeetCode block automated requests, and Streamlit needs a browser, so the script reports those three links as warnings rather than verifying them. If GitHub's hourly API limit is used up, the script says so and uses a stand-in list of repositories.
