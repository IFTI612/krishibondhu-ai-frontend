---
name: KrishiBondhu
description: Grow Smarter. Sell Better. Earn More.
colors:
  paddy-green: "#15803d"
  paddy-green-deep: "#166534"
  paddy-green-bright: "#16a34a"
  deep-leaf: "#14532d"
  sprout-tint: "#f0fdf4"
  sprout-wash: "#dcfce7"
  sprout-line: "#bbf7d0"
  mustard-amber: "#f59e0b"
  mustard-amber-deep: "#d97706"
  mustard-tint: "#fffbeb"
  mustard-wash: "#fef3c7"
  mustard-ink: "#92400e"
  ai-violet: "#7c3aed"
  ai-violet-deep: "#6d28d9"
  ai-violet-light: "#8b5cf6"
  rice-paper-cream: "#fbf8f1"
  surface-white: "#ffffff"
  ink: "oklch(20.8% 0.042 265.755)"
  ink-body: "oklch(27.9% 0.041 260.031)"
  ink-strong: "oklch(37.2% 0.044 257.287)"
  ink-muted: "oklch(44.6% 0.043 257.281)"
  ink-quiet: "oklch(55.4% 0.046 257.417)"
  ink-faint: "oklch(70.4% 0.04 256.788)"
  line-strong: "oklch(86.9% 0.022 252.894)"
  line: "oklch(92.9% 0.013 255.508)"
  mist: "oklch(96.8% 0.007 247.896)"
  mist-light: "oklch(98.4% 0.003 247.858)"
  alert-red: "oklch(57.7% 0.245 27.325)"
  alert-red-deep: "oklch(50.5% 0.213 27.518)"
  alert-red-wash: "oklch(93.6% 0.032 17.717)"
  alert-red-tint: "oklch(97.1% 0.013 17.38)"
  info-sky: "oklch(50% 0.134 242.749)"
  info-sky-wash: "oklch(95.1% 0.026 236.824)"
  chat-wallpaper: "#efeae2"
  chat-bubble-mine: "#d9fdd3"
  chat-composer: "#f0f2f5"
  chat-system-note: "#fff5c4"
typography:
  display:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.25
  headline:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.2
  title:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.556
  figure:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.333
  body:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.429
  body-large:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.429
  label:
    fontFamily: "Inter, Noto Sans Bengali, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.333
rounded:
  sm: "4px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "9999px"
spacing:
  1: "4px"
  2: "8px"
  3: "12px"
  4: "16px"
  5: "20px"
  6: "24px"
components:
  button-primary:
    backgroundColor: "{colors.paddy-green}"
    textColor: "{colors.surface-white}"
    typography: "{typography.button}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.paddy-green-deep}"
    textColor: "{colors.surface-white}"
  button-secondary:
    backgroundColor: "{colors.sprout-tint}"
    textColor: "{colors.paddy-green-deep}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
  button-ghost:
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.alert-red}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.xl}"
    padding: "0 16px"
    height: "44px"
  badge-green:
    backgroundColor: "{colors.sprout-wash}"
    textColor: "{colors.paddy-green-deep}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-amber:
    backgroundColor: "{colors.mustard-wash}"
    textColor: "{colors.mustard-ink}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-neutral:
    backgroundColor: "{colors.mist}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-ai:
    backgroundColor: "{colors.ai-violet-deep}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.full}"
    padding: "2px 8px"
  card:
    backgroundColor: "{colors.surface-white}"
    rounded: "{rounded.xl}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body-large}"
    rounded: "{rounded.xl}"
    padding: "0 12px"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.paddy-green-deep}"
    rounded: "{rounded.lg}"
    height: "44px"
  nav-item-active:
    backgroundColor: "{colors.sprout-tint}"
    textColor: "{colors.paddy-green-deep}"
    rounded: "{rounded.xl}"
    height: "44px"
  demo-ribbon:
    backgroundColor: "{colors.mustard-wash}"
    textColor: "{colors.mustard-ink}"
    padding: "8px 16px"
  chat-bubble-mine:
    backgroundColor: "{colors.chat-bubble-mine}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "8px 12px"
  chat-bubble-theirs:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "8px 12px"
---

# Design System: KrishiBondhu

This file records the look the app has **today**. The tokens live in `src/index.css` (`@theme`); colours written as
OKLCH come from Tailwind CSS 4's default palette, which the app uses unchanged for neutrals and status colours.

## Overview

**Creative North Star: "The Field Office"**

KrishiBondhu looks like a practical, friendly workplace for a farm business. White cards with gently rounded corners
sit on a warm cream ground, one green carries every action, and nothing on screen is ornamental. Produce appears as
large emoji on soft green-to-amber tiles, prices and earnings are set big and bold, and reassurance (escrow, price
checks, scam warnings) is part of the furniture rather than an afterthought.

The mood is clean, friendly and trustworthy. Density is moderate: generous padding inside cards, tight 8–12 px gaps
between related items, and 44 px minimum controls everywhere a finger lands. Phone screens stack everything in one
column with a bottom tab bar for farmers; desktop screens add a left sidebar and two-to-five-column grids.

Motion is brief and functional: toasts drop in, sheets pop up, drawers slide, buttons press in slightly, and all of it
collapses to nothing under reduced motion.

**Key Characteristics:**

- One family, Inter with Noto Sans Bengali, for every role from display to label.
- Paddy Green is the single action colour; Deep Leaf sets page titles.
- White cards on Rice-Paper Cream, lifted by one soft small shadow.
- 12 px corners almost everywhere; pills for badges and counts.
- Violet marks AI: the AI badge, the crop scanner, price forecasts and AI tip cards.
- A messaging-app palette inside the chat.
- A Mustard Wash sample-data ribbon at the foot of every screen.

## Colors

A fresh green-and-cream palette with mustard warmth, slate neutrals and a single violet reserved for AI.

### Primary

- **Paddy Green** (#15803d; token `brand-700`): primary buttons, links, active bottom-tab icons, focus outlines, the
  logo tile, step accents. The one colour that means "act here".
- **Paddy Green Deep** (#166534; `brand-800`): hover state of primary buttons, selected tab and active nav text, green
  badge text, the solid earnings card on the farmer home.
- **Paddy Green Bright** (#16a34a; `brand-600`): input focus borders, success icons, the main series in charts.
- **Deep Leaf** (#14532d; `brand-900`): every page title, the logo word, the landing headline.
- **Sprout Tint / Wash / Line** (#f0fdf4, #dcfce7, #bbf7d0; `brand-50/100/200`): active sidebar row and secondary
  button fill; green badge fill and produce tiles; the input focus ring.

### Secondary

- **Mustard Amber** (#f59e0b; `accent-500`): numbered step circles, the "Earn More." line of the hero, highlighted
  count pills, the "check prices" quick-action tile, the second series in charts.
- **Mustard Amber Deep** (#d97706; `accent-600`): hover of amber fills and amber icons.
- **Mustard Tint / Wash** (#fffbeb, #fef3c7; `accent-50/100`): weather advice notes, the closing call-to-action panel,
  the sample-data ribbon, amber badge fills, the warm half of produce tiles.
- **Mustard Ink** (#92400e; `accent-800`): text on Mustard Wash (amber badges, the ribbon).

### Tertiary

- **AI Violet** (#7c3aed; `ai-600`), **AI Violet Deep** (#6d28d9; `ai-700`), **AI Violet Light** (#8b5cf6; `ai-500`):
  the AI badge's left-to-right gradient (Deep to Light), the "scan crop" quick-action tile and the scanner's tint, the
  forecast line and confidence band in the price chart, and AI tip cards (a pale violet fill with a violet border and
  sparkle icon). Three non-AI uses also exist: the admin revenue and bank average-score stat tiles, and the storm
  weather icon.

### Neutral

- **Rice-Paper Cream** (#fbf8f1; `cream`): the page ground behind every screen.
- **Surface White** (#ffffff): cards, top bar, sidebar, inputs, sheets, incoming chat bubbles.
- **Ink** (`slate-900`): headings and primary text inside cards. **Ink Body** (`slate-800`): the default body colour.
- **Ink Strong** (`slate-700`): field labels, outline-button text. **Ink Muted** (`slate-600`): secondary text and
  inactive nav. **Ink Quiet** (`slate-500`): captions, meta lines, inactive tab labels. **Ink Faint** (`slate-400`):
  placeholders and decorative icons.
- **Line Strong** (`slate-300`): input and outline-button borders, the empty-state dashed border.
  **Line** (`slate-200`): card borders (at 80% opacity), dividers, the top bar's bottom edge.
- **Mist / Mist Light** (`slate-100/50`): tab track, neutral badges, ghost-button hover; quiet panels.
- **Status:** Alert Red (`red-600`, deep `red-700`, washes `red-100/50`) for danger buttons, errors, disputes, unread
  counts and scam warnings; Info Sky (`sky-700` on `sky-100`) for in-progress order statuses and info toasts.
- **Chat:** Chat Wallpaper (#efeae2) behind threads, Chat Bubble Mine (#d9fdd3) for sent messages, Chat Composer
  (#f0f2f5) for the message bar, Chat System Note (#fff5c4) for system lines. These four are raw values in the chat
  components, not tokens.

### Named Rules

**The One Green Rule.** Paddy Green is the only colour that asks for an action. Amber warms and counts; it does not
replace the primary button.

**The Violet Means AI Rule.** Violet marks AI output and nothing else, so a farmer can always tell a sample AI result
from data.

**Scan notes (observed, not intended).** The `accent-200`, `accent-300` and `accent-900` steps are used in the chat
(price check, quick replies, composer) and the ribbon's hover, but `@theme` does not define them, so those classes
render no colour. White on Mustard Amber measures 2.15:1, below the 4.5:1 text minimum, where it carries numbers
(step circles, highlighted counts). Line Strong input borders measure about 1.5:1 on white, below the 3:1 minimum for
input borders. Ink Quiet measures 4.49:1 on the cream ground, just under 4.5:1. The AI badge's white 11 px text
measures 4.23:1 at the gradient's light end (AI Violet Light).

## Typography

**Display Font:** Inter (with Noto Sans Bengali, then the system sans)
**Body Font:** Inter (with Noto Sans Bengali, then the system sans)

**Character:** One neutral, highly legible grotesque does every job; hierarchy comes from weight (regular to
extra-bold) and size, not from a second face. Bangla glyphs fall through to Noto Sans Bengali, loaded at 400–700, so
extra-bold Bangla headings render at the heaviest loaded weight.

Fonts load from Google Fonts with `display=swap`: Inter 400/500/600/700/800 and Noto Sans Bengali 400/500/600/700.
The printable order contract (`src/lib/contract.js`) loads the same pair.

### Hierarchy

- **Display** (800, 36 px → 48 px at 640 px → 60 px at 1024 px, line-height 1.25): the landing headline only.
- **Headline** (800, 24 px on phones → 30 px from 640 px, line-height 1.2–1.33): every page title, in Deep Leaf.
- **Title** (700, 18 px, line-height 1.56): section and card headings, in Ink. Modal and drawer titles use 20 px.
- **Figure** (800, 24 px): prices per kg, earnings, KPI values; prices sit in Paddy Green Deep with a 14 px "/kg".
- **Body** (400, 14 px, line-height 1.43): the most common size; descriptions, list rows, meta lines.
- **Body Large** (400, 16 px, line-height 1.5): inputs (so phones do not zoom) and page body text without a size.
  Chat messages use 15 px.
- **Button** (600, 14 px, line-height 1.43): every button label; large buttons use 16 px.
- **Label** (600, 12 px): badges, captions, count pills. The bottom tab bar and the AI badge use 11 px.

### Named Rules

**The Weight-Not-Face Rule.** Hierarchy changes weight and size inside the one family; no second typeface.

**Scan note (observed).** Bangla pages set `line-height: 1.7` on the body, but every sized text utility sets its own
line-height, so Bangla text at 14 px renders at 1.43, and most Bangla body text is 14 px rather than 16 px.

## Layout

- **Ground and container:** content sits in a centred column of at most 72 rem (1,152 px), with 16 px side padding on
  phones and 24 px from 640 px; app pages add 24 px above and below.
- **App frame:** a sticky 64 px top bar (white at 90% with background blur and a hairline bottom edge) holds the logo,
  the user, the role badge, the language switch and log-out. From 1,024 px a sticky 256 px white sidebar sits on the
  left. Below 1,024 px, business, bank and admin users open the sidebar as a 288 px slide-in drawer; farmers get a
  fixed five-column bottom tab bar (56 px plus the safe area) whose "More" tab opens a three-column grid sheet.
- **Immersive chat:** an open conversation fills the phone screen under the top bar, with no tab bar or ribbon.
- **Rhythm:** a 4 px base. Related items sit 8–12 px apart; stacked sections 16–24 px apart; cards pad 20 px.
- **Grids:** one column on phones, two from 640 px, three from 1,024 px for cards; KPI rows reach five columns on
  admin desktops. Breakpoints are Tailwind's: 640, 768, 1,024 and 1,280 px.
- **Landing:** a two-column hero at desktop (copy left, floating scan-result card right), a four-up role picker, a
  three-up feature grid, three numbered steps, a full-width Deep Leaf band for the sourced facts, and a Mustard Wash
  closing panel.

## Elevation & Depth

Lightly lifted. Surfaces rest just above the cream ground with one soft small shadow and a hairline border; deeper
shadows appear only on things that float over the page.

### Shadow Vocabulary

- **Rest** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): every card, primary and
  danger buttons, the selected tab, chat bubbles, offer cards.
- **Hover lift** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`, with a 2 px rise):
  clickable cards and role cards on hover.
- **Toast** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): toasts.
- **Overlay** (`box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`): modals, drawers,
  the mobile sidebar and the "More" sheet, over an Ink scrim at 30–50%.

### Named Rules

**The One Soft Shadow Rule.** At rest, a surface gets the Rest shadow or none; bigger shadows are for overlays only.

## Shapes

Gently curved, friendly corners. 12 px is the default for buttons, cards, inputs, the tab track, icon tiles and
produce tiles. Tabs inside the track use 8 px. Larger floating or conversational surfaces use 16 px: modals (top
corners only when they open as a bottom sheet on phones), role cards, chat bubbles, offer cards and the "More" sheet.
Chat bubbles cut the corner nearest the sender to 4 px, like a speech tail, and the chat's message field rounds to
24 px. Badges, avatars, count pills, step numbers and the voice button are full pills or circles. Empty states use a dashed border; everything else uses solid hairlines.

## Components

### Buttons

Soft and approachable: rounded, semibold, and a slight press-in on tap.

- **Shape:** gently curved (12 px).
- **Sizes:** 44 px tall by default and 48 px for large calls to action, both meeting the touch target; a 36 px small
  size is kept for dense desktop tables. Labels are 14 px semibold (16 px on large), with a 16 px icon 8 px from the
  text.
- **Primary:** Paddy Green fill, white text, Rest shadow; hover deepens to Paddy Green Deep.
- **Secondary:** Sprout Tint fill with Paddy Green Deep text. **Outline:** white with a Line Strong border and Ink Strong
  text. **Ghost:** Ink Muted text with a Mist hover. **Danger:** Alert Red fill, white text. An amber variant exists in
  the component but no screen uses it.
- **States:** colour transitions take 150 ms; pressing scales to 98%; disabled drops to 60% opacity; loading swaps the
  icon for a spinner.

### Chips and Badges

- **Style:** 12 px semibold pills, 10 px side padding, in five tones: neutral (Mist), green (Sprout Wash), amber
  (Mustard Wash with Mustard Ink), red and blue. Order statuses map to tones: requested is amber; accepted, paid and
  shipped are blue; delivered and confirmed are green; disputed and rejected are red.
- **AI badge:** a white 11 px bold pill on the AI Violet Deep → Light gradient, with a sparkle icon. It appears on
  every AI feature and next to the logo.

### Cards / Containers

- **Corner Style:** 12 px.
- **Background:** Surface White on the cream ground.
- **Shadow Strategy:** Rest; clickable cards add the Hover lift.
- **Border:** a Line hairline at 80% opacity.
- **Internal Padding:** 20 px by default.
- **Stat card:** a 44 px tinted icon tile (green, amber, blue or violet), a 14 px Ink Quiet label and a 24 px bold
  value, with an optional trend line.

### Inputs / Fields

- **Style:** 44 px tall, white, a Line Strong border, 12 px corners, 16 px text, Ink Faint placeholders.
- **Focus:** the border turns Paddy Green Bright with a 2 px Sprout Line ring.
- **Error:** the border turns light red and a 14 px Alert Red message appears below, announced to screen readers.
- **Labels and hints:** labels are 14 px medium in Ink Strong above the control; hints are 14 px Ink Quiet below.

### Tabs

A segmented control: a Mist track with 4 px padding and 12 px corners; 44 px tabs with 8 px corners. The selected tab
turns white with Paddy Green Deep text and the Rest shadow. Optional count pills sit in the tab, amber when they need
attention.

### Navigation

- **Top bar:** described in Layout; the language switch is an outline button that reads the other language's name.
- **Sidebar:** 44 px rows with a 20 px icon and 14 px medium labels in Ink Muted; the active row gets a Sprout Tint
  fill with semibold Paddy Green Deep text. AI items carry the AI badge; Messages carries a red unread pill.
- **Bottom tab bar (farmers, phones):** five equal tabs, 24 px icons over 11 px labels, active in Paddy Green and
  inactive in Ink Quiet, with a red unread pill ringed in white on Messages.
- **Focus:** every focusable element shows a 2 px Paddy Green outline, 2 px out.

### Sample-data Ribbon

A full-width Mustard Wash band with 12 px medium Mustard Ink text, a flask icon and an underlined "reset sample data"
button. It sits at the foot of every screen, above the farmer tab bar on phones.

### Chat

A familiar messaging-app look: Chat Wallpaper behind the thread, sent messages in Chat Bubble Mine and received ones
in white, both 16 px-cornered with a 4 px tail corner and the Rest shadow, set at 15 px. Order updates appear as
centred Chat System Note boxes with 12 px corners; day labels are small white tags. The composer bar is Chat Composer
grey, with a white message field rounded to 24 px and a round Paddy Green voice button. Incoming messages get a round
🔊 listen button; risky messages get a red warning box below the bubble.

### Offer Card

A 288 px white card with 16 px corners: a "💰 Price offer" title with a status badge, the crop emoji, the price per kg
as a 24 px extra-bold figure, the quantity and total, and a price-check panel (red, amber or green against the
market price, with the AI badge on the forecast). Open offers end with a full-width Accept button above a Counter /
Decline outline pair.

### Produce Tile

When a listing has no photo, the crop's emoji sits large on a Sprout Wash → Mustard Wash diagonal gradient with 12 px
corners.

### Motion

Toasts drop 8 px and fade in over 250 ms; modals and the "More" sheet rise 8 px from 98% scale over 200 ms; the mobile
sidebar slides in over 200 ms and drawers over 220 ms, all ease-out. The disease scanner sweeps a line for 1.8 s.
Typing dots bounce. Under reduced motion every animation and transition drops to near zero.

## Do's and Don'ts

### Do:

- **Do** use Paddy Green (#15803d) for the one main action on a screen, and Deep Leaf (#14532d) for page titles at
  24 px → 30 px, weight 800.
- **Do** keep every control a finger touches at least 44 px tall; the 36 px small button is for dense desktop tables
  only.
- **Do** put content on white cards with 12 px corners, a Line hairline and the Rest shadow, on the Rice-Paper Cream
  ground.
- **Do** mark every AI result with the AI badge, and keep the sample-data ribbon on every screen.
- **Do** set prices as bold figures with the unit ("/kg") smaller and quieter beside them.

### Don't:

- **Don't** use violet outside AI features (the AI badge, the crop scanner, forecasts and AI tips).
- **Don't** introduce a second typeface; vary weight and size inside Inter and Noto Sans Bengali.
- **Don't** use the `accent-200`, `accent-300` or `accent-900` steps; they are not defined and render no colour.
- **Don't** put white text on Mustard Amber (#f59e0b); it measures 2.15:1.
- **Don't** use shadows larger than the Rest shadow on surfaces that do not float over the page.
