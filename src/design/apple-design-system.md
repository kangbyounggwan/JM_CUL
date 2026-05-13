# FACTOR PCB — Design System (Apple-derived)

This is the **single source of truth** for visual design in this project.
Every component (.jsx) and every CSS rule MUST resolve to tokens defined here.

## Principles
- **Photography-first / UI recedes.** No decorative borders, gradients, or shadows on UI chrome.
- **Single accent.** One blue carries every interactive element.
- **Tile rhythm.** Alternating light/parchment/dark surfaces are the section dividers — never lines.
- **Weight ladder is 300 / 400 / 600 / 700.** Weight 500 is deliberately absent.
- **Tight tracking on display.** Negative letter-spacing kicks in at 17px and above.

## Color tokens

```
--color-primary:          #0066cc   /* Action Blue — every CTA, every link  */
--color-primary-focus:    #0071e3   /* Focus ring only                     */
--color-primary-on-dark:  #2997ff   /* In-copy links on dark tiles         */

--color-canvas:           #ffffff
--color-canvas-parchment: #f5f5f7
--color-surface-pearl:    #fafafc
--color-surface-tile-1:   #272729
--color-surface-tile-2:   #2a2a2c
--color-surface-tile-3:   #252527
--color-surface-black:    #000000

--color-ink:              #1d1d1f   /* All text on light surfaces          */
--color-ink-muted-80:     #333333
--color-ink-muted-48:     #7a7a7a
--color-body-on-dark:     #ffffff
--color-body-muted:       #cccccc

--color-hairline:         #e0e0e0
--color-divider-soft:     #f0f0f0
```

## Typography

Family — `SF Pro Display / SF Pro Text` → falls back to Pretendard / system-ui.

| Token            | Size | Weight | Line-h | Tracking  | Use                              |
|------------------|------|--------|--------|-----------|----------------------------------|
| hero-display     | 56   | 600    | 1.07   | -0.28px   | Hero headline                    |
| display-lg       | 40   | 600    | 1.10   | 0         | Tile headlines                   |
| display-md       | 34   | 600    | 1.47   | -0.374px  | Section heads                    |
| lead             | 28   | 400    | 1.14   | 0.196px   | Tile subcopy                     |
| tagline          | 21   | 600    | 1.19   | 0.231px   | Sub-tile / sub-nav category      |
| body-strong      | 17   | 600    | 1.24   | -0.374px  | Inline strong                    |
| body             | 17   | 400    | 1.47   | -0.374px  | Default paragraph                |
| caption          | 14   | 400    | 1.43   | -0.224px  | Captions, button labels          |
| caption-strong   | 14   | 600    | 1.29   | -0.224px  | Emphasized captions              |
| button-utility   | 14   | 400    | 1.29   | -0.224px  | Utility / nav button labels      |
| fine-print       | 12   | 400    | 1.00   | -0.12px   | Footer body, fine-print          |
| micro-legal      | 10   | 400    | 1.30   | -0.08px   | Micro disclaimers                |
| nav-link         | 12   | 400    | 1.00   | -0.12px   | Global nav items                 |

> Body copy runs at **17px**, never 16. Weight 500 is forbidden.

## Spacing scale (8-base)

`xxs 4 · xs 8 · sm 12 · md 17 · lg 24 · xl 32 · xxl 48 · section 80`

## Radius scale

`none 0 · xs 5 · sm 8 · md 11 · lg 18 · pill 9999 · full 50%`

- **pill** — primary blue CTA, sub-nav buy button, search input, configurator chip.
- **lg** — utility cards (store, accessories).
- **sm** — dark utility buttons (Sign In, Bag).
- **none** — full-bleed tiles.

## Elevation

| Level         | Treatment                                          | Use                            |
|---------------|----------------------------------------------------|--------------------------------|
| Flat          | No shadow                                          | Tiles, nav, footer, body       |
| Soft hairline | `1px solid rgba(0,0,0,0.08)`                       | Utility cards, sub-nav line    |
| Backdrop blur | `saturate(180%) blur(20px)` on parchment @ 80%     | Sub-nav, floating sticky bar   |
| Product shadow| `rgba(0,0,0,0.22) 3px 5px 30px 0`                  | **Product imagery only**       |

There is exactly one drop-shadow in the system. UI chrome never carries shadow.

## Components

- `button-primary` — Action Blue, white text, body (17/400), `pill` radius, padding 11×22.
- `button-secondary-pill` — Transparent, Action Blue text + 1px Action Blue border, `pill`.
- `button-dark-utility` — Ink #1d1d1f, white text, caption (14), `sm` radius, padding 8×15.
- `button-pearl-capsule` — Pearl #fafafc, ink text, 3px divider-soft "ring", `md` radius.
- `product-tile-light/parchment/dark` — Full-bleed, vertical padding **section (80px)**.
- `store-utility-card` — White, 1px hairline, `lg` radius, padding **lg (24px)**.
- `global-nav` — black 44px height, nav-link tokens.
- `sub-nav-frosted` — parchment 80% + backdrop-filter blur, 52px height.

### Active state
**Every** button uses `transform: scale(0.95)` as the press state. System-wide.

## Do / Don't (hard rules)

- DO use Action Blue (`--color-primary`) for every interactive element. No second accent.
- DO alternate surface (light ↔ parchment ↔ dark) as section dividers.
- DO use `pill` radius only for "action" elements (primary CTA, search, configurator).
- DO apply the single product-shadow ONLY to product photography.
- DON'T introduce shadows on cards, buttons, or text.
- DON'T use gradients as decorative backgrounds.
- DON'T use weight 500.
- DON'T round full-bleed tiles.
- DON'T tighten body line-height below 1.47.

## Project-specific application

For this PCB quote tool:

- **Step accordion cards** = `store-utility-card` grammar (hairline, `lg` radius, no shadow).
- **Primary CTA** ("견적서 보기", "PDF 저장") = `button-primary` (Action Blue pill).
- **Secondary actions** ("인쇄", "JSON 내보내기") = `button-pearl-capsule`.
- **Topbar** = `global-nav` clone — but white parchment + blur instead of pure black,
  because the page canvas is light and the topbar needs to feel "floating, not edge."
- **Quote sheet** = white tile on parchment canvas — alternating surface, no shadow on the paper.
- **Live total chip** = pill-radius parchment chip with tabular-nums numerals.
