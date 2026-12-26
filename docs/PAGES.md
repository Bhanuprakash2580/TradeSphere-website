# Pages

A section appears only when the brief has real content for it. An empty section is removed, not filled with placeholder text.

## Navigation

Products · Import · Export · Where we work · Gallery · About, plus a **Request a quotation** button. A WhatsApp button floats on every page once the owner adds a number. The dashboard is never linked from the public site.

## Public pages

| Page | Address | Its one job | Content |
| --- | --- | --- | --- |
| Home | `/` | Show what the company does | Films, main products, services in brief, quotation prompt |
| Products | `/products` | Help a buyer find a product | Search, filter by category; photo, name, origin, minimum order |
| Product | `/products/[slug]` | Answer a buyer's first questions | Photos, specification table, packaging, HS code, "Ask about this product" |
| Import services | `/services/import` | Explain buying through the company | Steps, who does what, documents needed |
| Export services | `/services/export` | Explain selling through the company | Steps, who does what, documents needed |
| About | `/about` | Show who is behind it | Story, mission, vision, values, licences and certificates |
| Where we work | `/network` | Show real routes | Interactive map and list of ports, bought from and shipped to |
| Gallery | `/gallery` | Show the work | Owned photos and films with captions and groups |
| Contact | `/contact` | Start a conversation | Quotation form, phone, email, address, hours |
| Privacy | `/privacy` | Say what happens to personal details | Written for this site and reviewed by the owner |

Also needed: a helpful 404 page, an error page, a sitemap, page titles and descriptions, share images, and structured data for the organisation and products. Structured data may only repeat facts shown on the page.

## Quotation form

Ask for what is needed to reply, and nothing more. The first question changes the rest.

**1. What do you need?** Buy a product · Sell a product · A service · Something else

**2. The goods** (buy, sell or service)

| Field | Required | Notes |
| --- | --- | --- |
| Product | Yes | Pick from the list or type another. Filled in when coming from a product page. |
| Quantity | No | Free text: "2 containers", "500 kg" |
| Destination port or city | No | |
| Delivery term | No | Incoterms 2020, with "Not sure" as the default |

**3. You**

| Field | Required | Notes |
| --- | --- | --- |
| Name | Yes | |
| Email | Yes | |
| Company | No | |
| Country | No | |
| Phone or WhatsApp | No | Say why: "Only if you would like a call" |
| Message | Only for "Something else" | |
| Agreement to use these details to reply | Yes | Links to the privacy page. Not ticked in advance. |

**Behaviour**

- Labels are always visible. Errors sit beside the field and say how to fix it.
- A failed send keeps every answer.
- Pressing Send twice creates one inquiry.
- After sending: "Inquiry 1042 received. We have your details and will reply to name@example.com." Add a reply time only if the brief gives one.
- Spam is limited by a hidden field and a rate limit. Add a visible challenge only if those fail.

## Dashboard pages

| Page | Address | What the owner does |
| --- | --- | --- |
| Sign in | `/admin/login` | Sign in. There is no sign-up. |
| Overview | `/admin` | See new inquiries and what is live |
| Homepage films | `/admin/films` | Upload, preview, replace, reorder, publish, delete |
| Products | `/admin/products` | Add and edit products and categories |
| Pages and company | `/admin/content` | Edit company details, mission, services, contact details, map and privacy text |
| Gallery | `/admin/gallery` | Add, hide and delete photos and films |
| Inquiries | `/admin/inquiries` | Read, mark as replied, delete |

Dashboard pages are not indexed by search engines.

## First-time empty states

| Where | Text | Button |
| --- | --- | --- |
| Films | No films yet. Your homepage shows a still image until you publish one. | Upload a film |
| Products | No products yet. Products stay hidden from visitors until you publish them. | Add a product |
| Inquiries | No inquiries yet. New ones appear here and arrive by email. | None |
