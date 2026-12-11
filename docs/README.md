# Hack the Heck — Track 3 Findings Dashboard

A security-operations dashboard for team **Unkskilled**, built for the CodeWall "Hack the Heck" CTF (Track 3). It visualizes our findings against `c01–c10.ctf.attackfactory.com`: a live target radar, captured flags, severity breakdown, exploit chains, and a click-through reproduction chain for every box.

Data is derived from [`../FINDINGS.md`](../FINDINGS.md) and hand-structured in `data.js`.

## View it

- **Locally:** just open `index.html` in a browser, or
  `python3 -m http.server -d docs 8080` → http://localhost:8080
- **GitHub Pages:** repo **Settings → Pages → Build from branch → `main` / `/docs`**. The site publishes at `https://<user>.github.io/<repo>/`.

## What's inside

| File | Purpose |
|------|---------|
| `index.html` | Page scaffold |
| `styles.css` | Dark SOC aesthetic (cream cards, orange accent) |
| `data.js` | Structured findings (`window.FINDINGS`), derived from `FINDINGS.md` |
| `app.js` | Renders the SVG radar/sparklines, feed, cards, board, and detail drawer |

No build step, no dependencies, no framework.

## Safety

- **No live requests** — the dashboard never calls the target or any network resource; all charts are hand-built SVG.
- **No secrets** — contains no API tokens or credentials.
- Findings are private to the team, judges and organisers.

## Headline results

- **c02** — Mass assignment on registration → privileged JWT → admin-only flag. *(Broken access control, critical)*
- **c05** — NoSQL injection auth bypass → hidden `notes` field in admin assets → flag. *(Injection, critical)*

Open leads: c08 SSRF (`/api/proxy`), c03/c07 NoSQL operand, c04 IDOR. c01/c04 blocked on token minting; c09/c10 down (TLS infra, reported).
