# Local Business Website PRD — Float-In Cafe

> **Status:** Ready for AI builder. All supplied assets inspected and catalogued below.
> **Last updated:** December 2026

---

## 1. Business Brief

| Field | Answer |
| --- | --- |
| **Business name** | Float-In Cafe (फ्लोट-इन कैफे) |
| **Business type** | Café / Dessert shop (pool-themed, quick-service) |
| **City and neighbourhood** | *(Not supplied — owner to fill)* |
| **Full address** | *(Not supplied — owner to fill)* |
| **Phone** | *(Not supplied — owner to fill)* |
| **Opening hours** | *(Not supplied — owner to fill)* |
| **Google Maps listing link** | *(Not supplied — owner to fill)* |
| **Social links** | *(Not supplied — owner to fill)* |
| **Main visitor action** | Visit / Call (walk-in café; no reservations system implied) |
| **Target customers** | Young adults, college students, friend groups, families — casual dining, photo-worthy ambience |
| **Brand personality** | Playful, vibrant, poolside-relaxed, youthful, Instagram-friendly |
| **Colours** | Deep navy blue (primary), bright orange (accent), white (text), red accents from life-ring motif |
| **Services/products with prices** | Full menu extracted from 6 supplied menu board photos — see §4 |
| **Real reviews to show** | *(Not supplied — owner to provide; section hidden until then)* |
| **Assets attached** | Logo (1), interior photos (9), food photos (2), menu board photos (6), storefront photo (1) |
| **Hosting** | Vercel (paid plan required for Blob storage — approx. $240/year; confirm with owner) |

---

## 2. Asset Inventory

### 2.1 Logo
| File | Description |
| --- | --- |
| `original_063.jpg` | Circular logo: cartoon pineapple with sunglasses floating in a red-and-white life ring, on a water background. Orange ring border with "FLOAT-IN CAFE" in white, flanked by white stars. |

### 2.2 Interior & Ambience Photos
| File | Description |
| --- | --- |
| `google_image_030.jpg` | Ceiling detail: orange inflatable float decorations hanging from a rippling blue water-effect ceiling, blue neon strip lighting, tiled walls |
| `original_026.jpg` | Wide interior: water-effect ceiling with yellow float rings, mannequin legs dangling from ceiling as if floating, blue LED cove lighting, grey tiled walls, AC unit, red life-ring wall decor |
| `original_027.jpg` | Interior corner: mannequin legs in shorts protruding from ceiling, water-effect ceiling, blue neon strip, red life-ring on wall, tiled walls |
| `original_013.jpg` | Seating area: orange chairs, blue tables, "POOL VIBES" neon sign on tiled wall, water-effect ceiling, blue ambient lighting |
| `original_008.jpg` | Seating area: orange chairs, blue tables, blue neon lighting, water-effect ceiling with float decorations |
| `original_006.jpg` | Table with food (pizza, garlic bread, dip) in foreground; orange chairs, life-ring wall decor, blue neon lighting, water-effect ceiling in background |
| `original_028.jpg` | Close-up of "POOL VIBES" neon sign (blue and red neon) |
| `google_image_031.jpg` | Board game (Ludo) being played on a blue-and-green board — shows café's game offering |

### 2.3 Food & Drink Photos
| File | Description |
| --- | --- |
| `original_025.jpg` | Overhead table shot: pizza, long garlic bread platter, drink with pink straw, dip bowl — on blue table |
| `original_047.jpg` | Pasta dish in wooden bowl, held up against blue-lit tiled background |

### 2.4 Storefront Photo
| File | Description |
| --- | --- |
| `original_032.jpg` / `original_004.jpg` | Storefront: blue facade with 3D signage "फ्लोट-इन कैफे FLOAT-IN cafe" in white and orange, glass door with marigold garland, blue tiled entrance |

### 2.5 Menu Board Photos (source of price data)
| File | Sections visible |
| --- | --- |
| `original_073.jpg` | Fries, Indian Specialities, Rolls |
| `original_071.jpg` | Sandwiches, Add-ons, Burger, Garlic Bread |
| `original_067.jpg` | Pastas, Pizzas |
| `original_069.jpg` | Premium Float Shakes, Regular Float Shakes |
| `original_062.jpg` | Classic & Fruity Mojitos, Signature Mojitos |
| `original_065.jpg` | Ice Cream Scoop, Coffee, Flavoured Coffee |

---

## 3. Design Direction

**Visual identity (from logo and premises):**
- **Primary colour:** Deep navy blue `#0A1E3F` (from menu boards and walls)
- **Accent colour:** Bright orange `#F97316` (from logo ring, float decorations, chair upholstery)
- **Supporting:** White `#FFFFFF` (text), light blue `#38BDF8` (neon lighting), red `#DC2626` (life rings)
- **Typography:** Bold, rounded, geometric sans-serif for headings (matching menu board style); clean sans-serif for body
- **Motifs:** Water ripple texture, life rings, inflatable floats, swimming pool tiles

**One memorable visual element:** The water-effect ceiling with floating mannequin legs and orange float rings — this is the café's signature "upside-down pool" illusion. Feature this prominently in the hero and about sections. Everything else stays quiet around it.

**Photography:** All supplied photos are real. No stock or AI images.

**Layout:** Mobile-first single-page. Dark theme suits the neon-lit, underwater ambience of the physical space.

---


---

## 3A. Art Direction — Awwwards-Standard Design

> **This site must not look like a template.** It should feel like a digital experience crafted by a top-tier creative studio. The pool theme is inherently visual — lean into it fully.

### Creative Concept: "Dive Into the Deep End"

The entire site should feel like descending into a pool — from the bright, sunlit surface (hero) to the deep, neon-lit underwater world (menu, gallery). The user should feel like they are *swimming* through the page, not scrolling a website.

### Signature Interactions & Motion

| Element | Direction |
| --- | --- |
| **Hero** | Full-viewport immersive image with a slow, subtle water-ripple distortion effect (WebGL shader or CSS animation). Headline text animates in with a "surfacing from water" stagger — letters rise from below with a slight blur-to-sharp focus. A gentle parallax on scroll makes the ceiling floats drift upward. |
| **Scroll experience** | Smooth scroll (Lenis or CSS scroll-behavior with custom easing). Sections transition with wave-like clip-path reveals — content surfaces as if rising from water. |
| **Menu section** | Cards animate in with a "floating" stagger — each card gently bobs (subtle CSS keyframe or Framer Motion loop) as if drifting in water. Hover states cause a gentle "splash" scale + shadow ripple effect. |
| **Typography animation** | Section headings use a text-reveal animation — characters emerge from a blurred, submerged state to sharp clarity, mimicking breaking the water's surface. |
| **Gallery** | Horizontal scroll strip on desktop (drag to scroll), masonry grid on mobile. Images have a subtle water-caustics light overlay that shifts slowly. Full-screen viewer opens with a "zoom from thumbnail" fluid animation. |
| **Buttons** | Primary buttons have a "ripple on click" effect that mimics a droplet hitting water — expanding concentric circles. |
| **Navigation** | On scroll, the nav bar gets a frosted-glass (backdrop-blur) effect with a subtle blue tint, as if viewing the page through water. Active link indicator is a small animated wave underline. |
| **Cursor (desktop)** | Custom cursor: a small ring that leaves a faint trailing ripple. Over interactive elements, the ring expands and fills with a water-drop distortion. |
| **Loading screen** | Branded preloader: the Float-In logo (pineapple in life ring) bobs gently in the center with expanding water rings, then the page "floods in" with a wave wipe transition. |
| **Footer** | Deep navy gradient to near-black, with faint animated bubble particles rising slowly. Social icons float with gentle bobbing on hover. |

### Visual Craft Details

- **Water caustics texture** — A subtle, animated light-pattern overlay on section backgrounds (CSS blend-mode or WebGL), evoking sunlight refracting through pool water.
- **Depth layers** — Use CSS `translateZ` / parallax layering so background elements (tiles, floats) move slower than foreground content, creating a sense of underwater depth.
- **Colour grading** — Photos should be slightly colour-graded toward the brand palette (cooler blues, warmer oranges) via CSS filters to unify the visual language.
- **Micro-interactions** — Every interactive element (cards, buttons, links, gallery items) must have a purposeful, physics-based animation. Nothing should feel static or default.
- **Iconography** — Custom line-icon set in the style of pool lane markers, life rings, inflatable floats, water droplets, and diving boards. No generic icon-library defaults without modification.
- **Noise/grain overlay** — A very subtle film-grain texture over the entire page to prevent the "flat digital" look and add tactile richness.

### Typography Direction

- **Headings:** Bold, geometric, slightly rounded — evoking vintage pool signage and retro swim-culture posters. Consider a display font with character (e.g., "Clash Display", "Cabinet Grotesk", or similar Awwwards-tier typeface from Fontshare / Pangram Pangram).
- **Body:** Clean, highly legible sans-serif (e.g., "General Sans", "Inter", or "Satoshi") with generous line-height for readability on dark backgrounds.
- **Accent:** A handwritten or script font for occasional playful labels (e.g., "chef's pick", "seasonal hit", "top seller") — used sparingly, like graffiti on a pool deck.

### Layout & Composition

- **Asymmetry** — Avoid centered, symmetrical layouts. Use offset grids, overlapping elements, and broken-grid compositions (e.g., a menu card overlapping a large background image, text wrapping around a circular photo).
- **Generous whitespace** — Let the dark navy breathe. Content should feel curated, not crammed.
- **Oversized elements** — Section numbers (01, 02, 03...) displayed at huge scale (200px+) with low opacity as background texture.
- **Mixed media** — Combine photos with graphic shapes: circles (life rings), wavy dividers between sections, dashed lines (pool lane markers) as decorative borders.
- **Sticky/scroll-driven elements** — One or two sections where an image stays pinned while text scrolls past it (scroll-jacking done tastefully).

### Sound (Optional, off by default)

- A subtle "underwater ambience" toggle in the footer — muffled pool sounds, gentle splashes. Off by default, with clear visual indication. Must respect `prefers-reduced-motion` and never autoplay.

### Accessibility Guardrails for Motion

- All animations respect `prefers-reduced-motion: reduce` — disable WebGL effects, parallax, custom cursor, and smooth scroll for users who request it.
- Ensure the site remains fully functional and beautiful with JavaScript animations disabled (progressive enhancement).
- Maintain WCAG AA contrast ratios on all text over animated backgrounds.

### Reference Sites for Inspiration (style, not content)

- **Active Theory** — WebGL immersion and scroll-driven storytelling
- **Locomotive** — Smooth scroll, parallax depth, typography craft
- **Cuberto** — Custom cursor, fluid hover states, tactile micro-interactions
- **Lusion** — Atmospheric 3D and lighting effects
- **Obys Agency** — Awwwards-level typography and layout composition

> **Bottom line:** When a visitor lands on this site, they should immediately feel the poolside vibe and think *"this cafe is cool"* — before they even read a single menu item. The website itself should be as Instagram-worthy as the café's interior.


## 4. Catalogue (Full Menu)

> All prices in INR (₹), transcribed from supplied menu board photos. Items marked ⚠️ have unclear pricing or description in the source image — owner must verify before publishing.

### 4.1 Fries
| Item | Price (₹) |
| --- | --- |
| Poolside Classic Fries | 90 |
| Crinkle Fries | 125 |
| Poolside Popcorn Fries | 150 |
| Pop Corn Fries Peri Peri | 185 |
| Poolside Peri Peri Fries | 150 |
| Cheesy Peri Peri Fries | 175 |
| Pop Corn Cheesy Fries Peri Peri | 205 |

### 4.2 Indian Specialities
| Item | Price (₹) |
| --- | --- |
| Pizza Pocket | 180 |
| Cheesy Samosa Triangles | 150 |
| Float-In Onion Rings | 180 |
| Floaty Veg Cheese Nuggets | 150 |
| Float-In Paneer Pop | 159 |
| Float-In Tandoori Paneer Pop | 179 |
| Chilli Garlic Potato Shot | 180 |

### 4.3 Rolls
| Item | Price (₹) |
| --- | --- |
| Veg Kati Roll (Normal / Schezwan) | 135 |
| Veg Stromboli | 149 |
| Veg Calzone (Appetizer) | 165 |
| Veg Paneer Roll | 180 |

### 4.4 Sandwiches
| Item | Price (₹) |
| --- | --- |
| Veg Sandwich | 95 |
| Veg Sandwich Grill | 130 |
| Veg Sandwich Grill Cheese | 150 |
| Cheese Corn Sandwich | 120 |
| Mumbai Veg Sandwich | 150 |
| Barbeque Paneer Sandwich | 160 |
| Veg Club Sandwich | 199 |
| Veg Jungle Sandwich | 149 |

### 4.5 Add-ons (Dips)
| Item | Price (₹) |
| --- | --- |
| Jalepeno Dip | 50 |
| Schezwan Dip | 40 |
| Cheese Dip | 40 |
| Coriander Dip | 50 |
| Garlic Dip | 40 |
| Peri Peri Dip | 40 |
| Sriracha Dip | 50 |

### 4.6 Burger
| Item | Price (₹) |
| --- | --- |
| Aloo Tikki Burger | 85 |
| Veggie Burger | 125 |
| Mexican Burger | 135 |
| Spicy Paneer Burger | 195 |
| Spicy Tandoori Paneer Burger | 219 |

### 4.7 Garlic Bread
| Item | Price (₹) |
| --- | --- |
| Cheese Wafer Pav | 110 |
| Plain Garlic Bread | 130 |
| Cheese Garlic Bread | 180 |
| Chilli Cheese Toast | 180 |
| Exotica Garlic Bread | 210 |
| Toppings (Jalapeno, Black Olive, Red Paprika, Mushroom, Mozzarella Cheese) | — |

### 4.8 Pastas
| Item | Price (₹) | Notes |
| --- | --- | --- |
| Spaghetti Aglio e Olio (Without Sauce) | 200 | Toppings: Onion, Capsicum, Mushroom, Broccoli, Zucchini. Garnish: Chilli flakes, Oregano, Thyme, Basil, Parmesan Cheese, Garlic |
| Penne Pasta Red Sauce | 220 | |
| Penne Pasta Pink Sauce | 250 | |
| Penne Pasta White Sauce | 250 | |
| Fusilli Pasta Red Sauce | 220 | ⚠️ Description overlaps in source image — verify |
| Fusilli Pasta Pink Sauce | 220 | ⚠️ Verify |
| Fusilli Pasta White Sauce | 250 | ⚠️ Verify |
| White / Red / Pink / Pesto Sauce (base option) | 250 | ⚠️ Verify |

### 4.9 Pizzas
| Item | 6" (₹) | 8" (₹) |
| --- | --- | --- |
| Corn Cheese Pizza | 120 | 150 |
| Paneer Pizza | 150 | 180 |
| Italian Pizza | 199 | 229 |
| Paneer Tikka Pizza | 240 | 270 |
| Peri-Peri Paneer Pizza | 240 | 270 |
| Barbeque Paneer Pizza | 250 | 280 |
| Margherita Pizza | 200 | 230 |
| Veggie Crunch Pizza | 210 | 240 |
| Veggie Lover Pizza | 230 | 260 |
| Farm House Pizza | 250 | 285 |
| Farm House Pizza (10") | 499 | — |
| Farm House Pizza (12") | 599 | — |

### 4.10 Mojitos (All Non-Alcoholic / Mocktails)
**Classic & Fruity Mojitos — from ₹129**
| Item | Price (₹) |
| --- | --- |
| Classic Mint Mojito | 129 |
| Green Apple Mojito | 149 |
| Strawberry Mojito | 149 |
| Spicy Mango Mojito | 159 |
| Pineapple Mint Mojito | 149 |

**Signature Mojitos**
| Item | Price (₹) |
| --- | --- |
| Ocean Blue Mint Mojito | 149 |
| Desi Spice Mint Mojito | 149 |
| Watermelon Ice Mojito | 159 |

### 4.11 Premium Float Shakes
| Item | Price (₹) | Description |
| --- | --- | --- |
| Belgian Chocolate Deep Float | 229 | Belgian chocolate + brownie crumbs |
| Oreo Underwater Shake | 219 | Oreo + vanilla ice cream + choco chips |
| KitKat Poolside Shake | 219 | KitKat chunks + chocolate ice cream |
| Nutella Float Cream | 249 | Nutella + vanilla ice cream (top seller) |
| Dark Choco Truffle Float | 249 | Dark chocolate + truffle sauce |

### 4.12 Regular Float Shakes
| Item | Price (₹) | Description |
| --- | --- | --- |
| Classic Float Vanilla | 149 | Vanilla ice cream + milk |
| Chocolate Drift Shake | 149 | Chocolate ice cream + chocolate syrup |
| Strawberry Wave Shake | 149 | Strawberry ice cream + strawberry crush |
| Mango Splash Float | 149 | Mango ice cream + mango pulp (seasonal hit) |
| Coffee Sink Shake | 149 | Coffee ice cream + cold brew coffee |
| Butterscotch + Coffee Bubble Shake | 149 | Butterscotch ice cream + coffee |

### 4.13 Ice Cream Scoops
| Flavour | Single (₹) | Double (₹) |
| --- | --- | --- |
| Vanilla | 60 | 110 |
| Chocolate | 80 | 119 |
| Choco Chips | 85 | 125 |
| Mango | 70 | 119 |
| Strawberry | 85 | 125 |
| Butterscotch | 80 | 115 |

### 4.14 Coffee
| Item | Price (₹) |
| --- | --- |
| Espresso | 149 |
| Americano | 159 |
| Latte | 169 |
| Cappuccino | 139 |
| Affogato | 149 |

### 4.15 Flavoured Coffee
| Item | Price (₹) |
| --- | --- |
| Vanilla Latte | 179 |
| Hazelnut Coffee | 189 |
| Chocolate Thick Cold Coffee | 199 |
| Cold Coffee (Classic) | 169 |

---

## 5. Website Sections

Default order (owner can reorder/hide from admin):

1. **Navigation** — Logo + links: Home, Menu, About, Gallery, Find Us. Hamburger on mobile. Sticky, semi-transparent navy with blur on scroll.
2. **Hero** — Headline: "Dive Into Flavour" (or owner-preferred line). Supporting line: "Pool-themed café serving pizzas, shakes, mojitos & more." Strong photo: `original_026.jpg` (water ceiling + floating legs) or `original_013.jpg` (POOL VIBES sign). Primary button: "View Menu". Secondary: "Find Us".
3. **Highlights** — 4–6 featured items. Suggested from menu: Nutella Float Cream (top seller), Belgian Chocolate Deep Float, Paneer Tikka Pizza, Ocean Blue Mint Mojito, Cheesy Peri Peri Fries, Farm House Pizza.
4. **Catalogue / Menu** — Category filter tabs: All, Fries, Indian Specialities, Rolls, Sandwiches, Burgers, Garlic Bread, Pastas, Pizzas, Mojitos, Float Shakes, Ice Cream, Coffee. Cards show name, price, description (as supplied). Pizza cards show both 6"/8" prices. Branded placeholder (life-ring icon on navy) where no photo exists.
5. **Feature** — Signature offering: "The Float-In Experience" — pool-themed interior with water ceiling, floats, and board games. Photo: `google_image_031.jpg` (Ludo board).
6. **About** — Short story: "Float-In Cafe brings the poolside to your table..." beside photo `original_008.jpg` or `original_006.jpg`.
7. **Type-specific section (Café)** — "Signature Sips" — showcase Mojito collection photo (`original_062.jpg`) and Float Shakes (`original_069.jpg`) since these are visually distinctive.
8. **Gallery** — Responsive grid using all 9 interior/food photos. Full-screen viewer with keyboard arrows + Escape.
9. **Reviews** — *(Hidden until owner supplies real reviews with name, stars, text, date, source link)*
10. **Find Us** — Address, tap-to-call, hours, directions button, embedded map (only once pin verified). Hide fields not yet supplied.
11. **Footer** — Logo, tagline, quick links, address, social icons, copyright.

**Out of scope:** Online ordering, payments, customer accounts, delivery tracking, table reservations.

---

## 6. Admin Panel (`/admin`)

Password-protected. Non-technical owner can edit everything without code.

| Area | Capabilities |
| --- | --- |
| Sections | Show, hide, reorder, rename nav links |
| Text & images | Edit all headings, copy, buttons; upload/replace logo and photos |
| Catalogue | Add, edit, delete, reorder categories and items; edit prices; mark featured; manage pizza size pricing (6"/8"/10"/12") |
| Gallery & reviews | Add, edit, delete, reorder |
| Design | Change theme colours (navy/orange defaults); pick from preset fonts; restore originals |
| Business details | Name, address, phone, hours, links, map |
| Safety | Live preview, unsaved-changes warning, Save/Discard, download/load backup, restore original |

**Security & storage:**
- Password checked server-side on every save/upload. Stored in environment variable. Min 10 chars in production. Rate-limit wrong attempts.
- Content + uploads in persistent hosted storage (Vercel Blob). Browser storage alone does not count.
- Image uploads: JPG/PNG/WebP only, verify file contents, size cap, auto-resize large photos.
- Admin must work in local dev without cloud accounts.

---

## 7. Technical Requirements

- **Stack:** React, Vite, Tailwind CSS, Framer Motion, Lucide icons, Vercel + Blob storage.
- **Cost disclosure:** Vercel Pro plan required for Blob storage on business sites — approximately **$240/year** (confirm current pricing with owner before building).
- All content in one structured data object with defaults; nothing hardcoded in components.
- Optimised WebP images, lazy loading below fold, minimal layout shift.
- Page title, meta description, social preview image, favicon, local business structured data (only with verified address/phone).
- Deliverables: source code, README (local + deployment steps), example `.env` file.

---

## 8. Testing Checklist

Run in a real browser, not by reading code.

- [ ] Screen widths 320, 390, 768, 1366, 1920px — no overlap, sideways scroll, or blank space.
- [ ] Every admin control: change → preview → save → reload → confirm on public site.
- [ ] Each admin tab opens at top; only editor panel scrolls; hidden file inputs don't stretch page.
- [ ] Links inside live preview don't move the admin page.
- [ ] Number fields clear and retype without leading zero.
- [ ] Empty reviews/photos/links never appear publicly; invalid links show warning.
- [ ] Wrong password and fake image files rejected.
- [ ] Every price matches §4 of this PRD.
- [ ] Installs and runs on Windows, Linux, macOS. No `&` in project folder name.
- [ ] Fresh install works; after adding packages, owner runs `npm install`.

---

## 9. Done When

- [ ] Site looks like Float-In Cafe, not a generic template.
- [ ] Site meets the Awwwards-standard art direction in §3A — immersive, motion-rich, and visually distinctive.
- [ ] All supplied content accurate; nothing invented.
- [ ] Owner can edit, save, and see changes live without a developer.
- [ ] All tests pass, or failures/untested items are listed.
- [ ] Facts-to-confirm and assets-needed list delivered (see below).

---

## 10. Facts for Owner to Confirm

1. **Address, phone, opening hours** — not supplied; required for Find Us section and structured data.
2. **Google Maps pin** — verify exact location before embedding map.
3. **Social links** — Instagram/Facebook page URLs.
4. **Menu items marked ⚠️ in §4.8 (Pastas)** — source image has overlapping text; confirm Fusilli prices and sauce options.
5. **Farm House Pizza pricing** — menu shows both "₹250/₹285" (6"/8") and "₹499 (10") / ₹599 (12")" — confirm whether both apply.
6. **Veggie Lover Pizza** — listed as "Veggie Lover Pizza ₹230/₹260" but description text overlaps; confirm.
7. **Cheese Wafer Pav** — listed under Garlic Bread at ₹110; confirm category placement.
8. **Add-on toppings** — Garlic Bread toppings listed without individual prices; confirm if included or charged extra.
9. **Reviews** — supply 3–5 real reviews with customer names, ratings, dates, and source (Google/Zomato) for the Reviews section.
10. **Hero headline preference** — "Dive Into Flavour" suggested; owner to confirm or supply alternative.
11. **Vercel Pro plan cost** — confirm willingness to pay ~$240/year for hosting with Blob storage.

## 11. Assets Still Needed

- [ ] High-resolution logo file (PNG with transparency preferred; supplied JPG has white background)
- [ ] Individual food item photos (currently only 2 food photos supplied: `original_025.jpg`, `original_047.jpg`)
- [ ] Exterior photo without ladder/construction equipment (`original_032.jpg` shows a ladder)
- [ ] Any staff/team photos if About section should include them
- [ ] Real customer reviews with source links
