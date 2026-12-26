# TradeSphere: import and export website

A film-led website with a private dashboard. Visitors watch, browse and ask for quotations. Only the owner can change anything.

TradeSphere is a working title. The public site should carry the customer's real company name, which the owner sets in the dashboard.

## See it on your computer

1. Install the LTS version of [Node.js](https://nodejs.org).
2. Double-click `start-website.bat`. On Mac or Linux, run `npm install`, then `npm run dev`.
3. The website opens at `http://localhost:3000`. The dashboard is at `http://localhost:3000/admin`.

No accounts are needed. This is **demo mode**: sample content, no password, and everything you change stays in the `.demo` folder on your computer. Delete that folder to start again.

## What the owner can do

| Page | What it does |
| --- | --- |
| Homepage films | Upload, preview, replace, reorder, hide, publish and delete films. Edit headings, buttons and thumbnails. |
| Products | Add and edit products, photos, specifications and categories |
| Gallery | Add, hide and delete photos and films |
| Pages and company | Edit company details, mission, services, contact details, WhatsApp number and the map |
| Inquiries | Read quotation requests and mark them as replied |

**Preview site with drafts** shows unpublished work before visitors see it.

## Before it goes live

Everything a visitor sees now is a placeholder: the company, products, map, contact details and films. Follow `docs/GO_LIVE.md` to connect real accounts, and use `docs/BUSINESS_BRIEF.md` to collect the customer's facts.

## Files

| Where | What |
| --- | --- |
| `docs/GO_LIVE.md` | Steps from demo to live website |
| `docs/BUSINESS_BRIEF.md` | Questions for the customer |
| `docs/DESIGN.md` | Look, films, motion and wording |
| `docs/PAGES.md` | What each page is for |
| `docs/ARCHITECTURE.md` | How it works and who may do what |
| `src/` | The website |
| `supabase/` | Database setup and its permission tests |
| `public/media/` | Placeholder films and pictures, made for this project |

Never put passwords or keys in these files or in Git. They go in `.env.local`, which Git ignores.
