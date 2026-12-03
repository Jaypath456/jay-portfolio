# Jay Niketan Pathare: Portfolio

Next.js 14 (App Router), TypeScript, Tailwind CSS and Framer Motion. Includes an AI assistant that answers questions about my work using the Gemini API.

## Requirements

- Node.js 18.17 or newer (tested with Node 22)
- npm

## Setup

```bash
npm install
cp .env.example .env.local   # then add your key (see below)
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Only for the chat assistant | Used server-side by `app/api/chat/route.ts`. |

Without the key the site works normally. The chat panel replies that the key is missing.
On Netlify set `GEMINI_API_KEY` under Site configuration, then Environment variables. The key is read only on the server and is never sent to the browser.

The build downloads the Inter font from Google Fonts through `next/font`, so it needs internet access.

## Where to edit things

| What | Where |
| --- | --- |
| Projects, domain filters and Technical Competencies | `app/portfolio-data.ts` |
| Page layout, About, Experience, Education, Awards and Contact | `app/page.tsx` |
| Chat assistant knowledge base | `app/api/chat/context.ts` |
| Resume PDF | `public/resume.pdf` |

### Projects

Each entry in `app/portfolio-data.ts` has a purpose, my contribution, a result and a context line with qualifiers. These are always visible on the card. `details` become the bullets under "Technical details".

- `featured: true` puts a project in the default Featured view. The default is four projects.
- `domains` controls which filters a project appears under. A project can have more than one.
- Each view is sorted newest first by `sortKey` (`YYYY-MM`).
- Set `repo` only to a real public URL. If a project has no public repository use `repoNote` instead of a link.
- Add `highlightTags: ['Agentic AI']` to accent a tag. The phrase "Agentic AI" is also accented inside the purpose text.

Keep the chat knowledge base (`app/api/chat/context.ts`) consistent with these entries when you change numbers or dates.

## Deploying

`netlify.toml` already runs `npm run build` and uses `@netlify/plugin-nextjs`.
