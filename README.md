# May the Force be with You · Jeremy Xie

Minimalist phosphor-green CRT terminal portfolio built with React, Vite, and Cloudflare Workers.

## Structure

- **Hero (`TerminalHero`)**: Full-width ASCII art banner (`MAY THE FORCE BE WITH YOU`) with X-Wing terminal art.
- **Profile (`WhoamiSection`)**: `$ whoami` terminal readout covering name (`Jeremy Xie`), location (`Nantong, China`), role (`AI Agent Engineer`), background (`Former Backend Developer`), stack (`Java`, `Python`, `TypeScript`, `C#`, `AI Agents`), and GitHub profile.
- **Projects (`ProjectsSection`)**: [Loomind](https://loomind.jeremyxie.com), [StickerJam](https://sticker.jeremyxie.com), and [3D Game Center](https://game.jeremyxie.com), each with a custom CRT SVG preview and click-to-zoom lightbox.
- **Interactive Shell (`TerminalShell`)**: Supports `help`, `whoami`, `projects`, `open <name>`, `force`, `github`, and `clear`.
- **Telemetry (`/stats`)**: Standalone lazy-loaded route for visit and outbound link stats, not linked from the homepage.

## Telemetry API

| Endpoint | Purpose |
| --- | --- |
| `POST /api/visit` | Record a page view. |
| `POST /api/click` | Record an outbound project or repository click by link ID. |
| `GET /go/:id` | Record a click and redirect to the target URL. |
| `GET /api/stats` | Return total clicks, UTC daily/12h trend, recent pulses, and page views. |
| `GET /api/health` | Return service status and storage backend (`d1` or `memory`). |

Cloudflare Workers persist stats to D1 when bound, falling back to Worker memory or browser `localStorage` on static hosting.

## Local Development

Requires Node.js 22.12+:

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

## CI / CD (GitHub Actions + Cloudflare Workers)

- **CI (`.github/workflows/ci.yml`)**: Runs `npm run typecheck`, `npm test`, `npm run build`, and `npx wrangler deploy --dry-run` on PRs and pushes to `main`.
- **CD (`.github/workflows/cd.yml`)**: Injects production D1 and custom domain config via `scripts/prepare-wrangler-config.mjs`, applies remote D1 migrations, deploys, and verifies `/api/health`.
