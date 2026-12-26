# Design

## The idea: follow the cargo

Every homepage film is a tracking shot: the camera travels with the goods, by sea, through the yard, by air, along the conveyor and down the road. Scrolling moves from one to the next. Visitors understand the business by watching it work.

Films come from the database, so the owner can use one or twenty. The five supplied are illustrated placeholders. Replace them with real footage before launch.

## Colour

Deep navy and metallic gold, as the customer asked: the sea and sky at dusk, and the lights along a quay.

| Token | Hex | Use |
| --- | --- | --- |
| `midnight` | `#050D1F` | Films, header, footer |
| `navy` | `#0A1A33` | Text on light, dark sections |
| `gold` | `#D9A441` | Main buttons, map routes, current film |
| `steel` | `#1D4E79` | Focus ring on light |
| `paper` | `#F3F6FA` | Light sections |
| `slate` | `#4A5A73` | Secondary text on light |
| `mist` | `#A9B8CE` | Secondary text on dark |

Gold is for surfaces, lines and dark backgrounds. As text on white it is too faint to read (about 2.2 to 1), so never use it there. Glass panels appear only over films and photographs.

## Type

- **Display: Archivo**, variable, using its width axis. Set wide and heavy, it recalls the lettering on container doors. Use it for headlines and chapter titles only.
- **Text: Noto Sans.** Readable at small sizes, with matching families for most scripts if the site adds languages.

Host both files with the site rather than loading them from a font service.

| Role | Size | Line height |
| --- | --- | --- |
| Chapter headline | `clamp(2.5rem, 7vw, 6rem)` | 1.0 |
| Page title | `clamp(2rem, 4.5vw, 3.75rem)` | 1.05 |
| Section title | `clamp(1.5rem, 2.5vw, 2.25rem)` | 1.15 |
| Body | `1.0625rem` | 1.6 |
| Small | `0.875rem` | 1.5 |

Sentence case throughout. Body lines stay under 70 characters. Set product specifications in tabular figures so numbers line up.

## Layout

- 12 columns from 1024 px, 4 on phones. Page edge: 20 px on phones, 48 px or more on desktop.
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px.
- Corners are square on films and images, 4 px on inputs and buttons.
- Separate sections with space and tone, not shadows.
- Touch targets are at least 44 px.

## Homepage films

**Screen.** Each chapter fills the screen (`100svh`, so phone toolbars do not cut it off). The headline sits low and left over a gradient strong enough for 4.5:1 contrast on the brightest frame. 

**Scrolling.** Normal page scrolling with gentle `scroll-snap-type: y proximity`. Never capture the wheel or trap the visitor. After the last chapter the page continues to products and the quotation form.

**Always visible:** pause or play, previous, next, and a rail that jumps to any film. "Request a quotation" stays in the header. Each film can have its own button.

**Playback states**

| Situation | What the visitor sees |
| --- | --- |
| Normal | Poster at once, then the muted film fades in |
| Reduced motion | Poster and a Play button; no snapping or fades |
| Data saver | Poster and a Play button |
| Autoplay blocked | Poster and a Play button |
| Film fails | Poster stays; headline and links still work |
| Visitor pressed pause | Every chapter stays paused until they press play |
| No films published | A still hero with the company line and quotation button |

**Budgets**

| | Desktop | Phone |
| --- | --- | --- |
| Length | 8 to 15 s loop | same |
| Film size | under 4 MB | under 1.5 MB |
| Poster size | under 200 KB | under 90 KB |
| Films downloading at once | current one, then the next | current one only |

Films carry no information that is not also in text. Strip the audio track from loops.

## Motion

One moment matters: the change from one chapter to the next. Everything else stays quiet.

- Headline rises 16 px and fades in over 500 ms, `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Hover and press feedback: 150 ms.
- Sections rise gently as they enter. One photograph drifts slightly behind the services panels. Map routes draw themselves.
- No text revealed letter by letter, and nothing that delays reading.
- Under `prefers-reduced-motion`, state changes are instant.

## Voice

Plain, specific, calm. Write as a trader who has done this before.

| Instead of | Write |
| --- | --- |
| Your trusted global partner | What you trade and who buys it |
| World-class quality | How goods are checked, and by whom |
| Get started | Request a quotation |
| Submit | Send inquiry |
| Oops! Something went wrong | We could not send your inquiry. Your answers are still here. Try again, or email us at … |

## Dashboard

The dashboard is a tool, so it stays quiet: `paper` background, white panels, no films playing by themselves. Each film row shows its poster, title, status and position. Reordering works by dragging **and** with Move up and Move down buttons. Every destructive action names the item: "Delete 'Loading at port'?"

## Shot list for a phone

Shoot horizontally in 4K at 30 fps. Hold each shot still for 15 seconds, or move slowly in one direction. Early morning or late afternoon light is best.

1. Raw goods up close, with hands entering the frame
2. A sample being weighed or measured
3. Cartons moving onto a pallet
4. Container doors closing from inside, then the seal going on
5. A truck leaving the yard, camera still
6. Goods being unpacked at the other end

Also keep the subject near the centre so the film can be cropped tall for phones. Get permission from anyone recognisable. Check the port's filming rules. Keep container numbers, seals and paperwork out of focus.

## Quality bar

- [ ] A stranger can say what the company trades within five seconds
- [ ] Remove the films and the page still makes sense
- [ ] Largest Contentful Paint under 2.5 s, Interaction to Next Paint under 200 ms, Cumulative Layout Shift under 0.1 on a mid-range phone
- [ ] Works at 320 px wide and at 200% zoom
- [ ] Meets WCAG 2.2 AA
