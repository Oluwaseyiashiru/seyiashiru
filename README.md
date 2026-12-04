<p align="center">
  <a href="https://oluwaseyiashiru.com"><img src="assets/brand/linkedin-cover.png" alt="Oluwaseyi Ashiru, Knowledge Strategist. Making Knowledge Usable. oluwaseyiashiru.com" width="100%"></a>
</p>

<h1 align="center">oluwaseyiashiru.com</h1>

<p align="center">
  <b>Oluwaseyi Ashiru · Knowledge Strategist</b><br>
  <i>Making Knowledge Usable.</i>
</p>

<p align="center">
  <a href="https://oluwaseyiashiru.com">Website</a> ·
  <a href="https://oluwaseyiashiru.com/start.html">Act on it</a> ·
  <a href="https://oluwaseyiashiru.com/tools.html">Free tools</a> ·
  <a href="https://oluwaseyiashiru.com/about.html">About</a> ·
  <a href="https://oluwaseyiashiru.com/speak.html">Speaking</a> ·
  <a href="https://oluwaseyiashiru.com/dothis">DO THIS</a>
</p>

---

> **Information is what you hear. Learning is what you do about it.**

I help people act on what they know. This repository is the personal website behind that work: a static site (HTML, CSS, vanilla JavaScript) served by GitHub Pages, with no build step.

> *"But prove yourselves doers of the word, and not merely hearers who delude themselves."*
> James 1:22 (NASB 1995)

## The USE method

Every tool on the site follows three steps.

| | Step | What it means |
|---|---|---|
| **U** | Understand it | Find what the teaching actually says. |
| **S** | Simplify it | Cut it down to the next clear step. |
| **E** | Execute it | Do it, and keep the evidence. |

## What lives here

| Page | Purpose |
|---|---|
| `index.html` | Home |
| `start.html` | **Act on it**: one question at a time, ending in an Action Card and a USE Pack |
| `commit.html` | The next level: Deeper Systems and Inner Circle |
| `roast.html`, `roast-room/` | Roast Room: a council of simulated advisors debates a business decision |
| `speak.html` | Speaking enquiries |
| `dothis/` | DO THIS: a free, sponsor-funded event |
| `about.html` | About Oluwaseyi |
| `privacy.html`, `terms.html` | Privacy and terms (visitors consent before any data is stored) |

```
assets/
  css/     styles for each page
  js/      the living knowledge field (core.js) and each page's script
  img/     approved logo exports, icons and portrait
  brand/   approved social covers (LinkedIn, Facebook)
backend/   Google Apps Script USE Pack engine
```

## Home and free tools

The home page leads with "What are you stuck on?". `assets/js/home3.js` matches what a visitor types against a short catalogue of problems and solutions, in the browser (no server, no cost per search); `?q=` pre-fills it. `tools.html` ("Problems we solve") runs its fixes in the visitor's browser: CV match, week plan, task board, voice typing, voiceover, screen recorder and a page check. Booking and AI images need a server or a strong computer, so they are offered as "set up for you".

## USE Pack engine

`backend/` holds the Google Apps Script that turns each Start entry into a USE Pack (Drive, Sheet, Gemini, PDF, email). Setup steps are in `backend/SETUP.md`. Free visitors get the first step and the first half of every part of the pack (`freePart` in `Code.gs`); the $1 unlock releases the rest. The site switches it on when `assets/js/config.js` has the web app URL. Keys live in Script Properties, never in this public repository.

## Brand

| | |
|---|---|
| Designation | Knowledge Strategist |
| Philosophy (logo line) | Making Knowledge Usable. |
| Introduction | I’m Oluwaseyi Ashiru, a Knowledge Strategist. I make knowledge usable. |
| How I work | Diagnose · Identify · Develop · Structure · Translate · Apply |
| Visitor method | USE: understand it, simplify it, execute it |
| Colours | Midnight Navy `#060D20` · Ice Blue `#DCEBFF` · Gold `#D4A24C` for every action and accent (small gold text on light: `#8A5F12`; on dark: `#E2B866`). |
| Type | Fraunces (headings) · Montserrat (text) |
| Retired | Applied Learning Designer; Turning knowing into doing as the master line; Teacher · Builder · Priest |

The full strategy is the Brand Identity Strategy document (kept outside this public repository).

Use only the approved logo exports in `assets/img/`. Never redraw or recolour the logo.

## SEO

- `sitemap.xml` lists the public pages (edit it by hand when a page is added); `robots.txt` points to it.
- `googlef394f795304cbe59.html` is the Google Search Console ownership file. Keep it in the root.
- Each public page carries a canonical URL, Open Graph and Twitter tags (absolute `og-image.jpg`); `index.html` also has Person/WebSite JSON-LD.

## Contact

[info@oluwaseyiashiru.com](mailto:info@oluwaseyiashiru.com) · WhatsApp [+234 703 313 4979](https://wa.me/2347033134979)

<p align="center"><sub>© Oluwaseyi Ashiru · Making Knowledge Usable</sub></p>
