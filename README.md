# Taylor Trujillo's portfolio

The source for [taylortrujillo.me](https://taylortrujillo.me): a static Astro site with case studies and a small site guide (the tangerine pill at the top of every page).

- **Home:** an intro, role tabs (All work, Design, Learning, AI), and a grid of case study tiles. `/for/<track>/` shows the same page with one tab selected; `?track=<track>` does the same on the home page.
- **Case studies:** one file each in `src/content/projects/`. The page layout, tiles, filters and the guide's knowledge all come from these files.
- **The guide:** the pill opens a menu and a chat. Answers come from the Worker in `ta-worker/` (see its README). Without the Worker, the guide still offers suggestions and an email fallback.

## Commands

Run these from this folder.

| Command | What it does |
| --- | --- |
| `npm install` | Installs dependencies |
| `npm run dev` | Starts the site at http://localhost:4321 |
| `npm run check` | Type-checks the site and the case study files |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site to check before publishing |

`main` publishes the live site through GitHub Pages. Work on a branch.

## Case study files

Write case studies in Markdown (`.md`). Use MDX (`.mdx`) when a page needs the `<Story>` or `<ResultBars>` sections. `src/content/config.ts` checks every field.

**Required**

| Field | What it's for |
| --- | --- |
| `title`, `summary` | The page title and the line under it |
| `role`, `timeline` | The facts list beside Context |
| `tags`, `platform` | Read by the guide; not shown on the page |
| `order`, `featured` | Order on the home page. Featured tiles come first |
| `tracks` | Role tabs: `design`, `learning`, `ai`. The first is the main one |
| `home` | `false` leaves it off All work; it still shows in its tabs and has its own page |
| `hidden` | `true` takes it off the site entirely |

**For the tile and the page opening**

| Field | What it's for |
| --- | --- |
| `cardTitle` | The short name on the tile |
| `tile` | `color` (mint, lavender, peach, sky, butter, rose), `device` (browser or phone), `image` and `stat` for the badge |
| `thumb` | Fallback image when `tile.image` isn't set |
| `eyebrow` | The small label above the title. Describe it; don't use product names |
| `context` | The problem and your part in it, in Markdown |
| `outcome` | One sentence for the Outcome row |
| `results` | Up to three `{ value, label }` pairs. Highlights on the tile; read by the guide |
| `chart` | Bars for `<ResultBars>`: `bars` (`label`, `value` from 0 to 100, `display`), plus `caption` and `note` |
| `links` | "See it live" links: `label`, `url`, `source` |
| `next` | The case study linked at the end. Defaults to the next by `order` |
| `skills` | From the list in `config.ts`. Presets match job postings against these |

**In MDX**

```mdx
import Story from '../../components/Story.astro';
import ResultBars from '../../components/ResultBars.astro';

<Story side="left" image="/images/slug/before.webp" alt="…" caption="…">

## Where admins stalled

Text…

</Story>

<ResultBars chart={frontmatter.chart}>

## Results

Text…

</ResultBars>
```

Leave a blank line after an opening tag and before a closing tag, or the Markdown inside won't render.

## Where things live

| Path | What it is |
| --- | --- |
| `src/styles/tokens.css` | Colors, type, spacing, radii and the tile palette |
| `src/components/Pill.astro`, `src/lib/guide.ts` | The site guide: markup, then behavior |
| `src/components/HomeView.astro`, `CaseTile.astro`, `FilterPills.astro` | Home and `/for/` pages |
| `src/layouts/CaseStudyLayout.astro` | Case study pages |
| `src/pages/ta-knowledge.json.ts` | The guide's knowledge, built from the case study files |
| `public/images/<slug>/` | Screenshots and diagrams for each case study |
